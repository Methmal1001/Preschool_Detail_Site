using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;

namespace Srs.Preschool.Api.Services;

/// <summary>Lists that the main website and the parents' home both show.</summary>
public class SchoolPages(AppDbContext db)
{
    public record CalendarItem(string Key, DateOnly Date, string Title, string Type, string Note, int ClassId = 0, string? To = null, string? Image = null);

    /// <summary>
    /// Published sections for one place, in order, with the photos or activities they show.
    /// For parents, only the sections for the classes of their children.
    /// </summary>
    public async Task<List<object>> Sections(string place, List<int>? classIds = null)
    {
        var sections = await db.Sections.AsNoTracking().Where(s => s.Published && (s.ShowOn == place || s.ShowOn == PageSection.Both) && (classIds == null || s.ClassId == null || classIds.Contains(s.ClassId.Value))).OrderBy(s => s.Order).ThenBy(s => s.Id).ToListAsync();
        var result = new List<object>();
        foreach (var section in sections)
        {
            var node = System.Text.Json.JsonSerializer.SerializeToNode(section, Json.Options)!.AsObject();
            if (section.Kind == "Photos")
                node["photos"] = System.Text.Json.JsonSerializer.SerializeToNode(await db.GalleryItems.AsNoTracking().Where(g => g.Published && g.ConsentConfirmed && g.Type == "image" && (section.CategoryId == null || g.CategoryId == section.CategoryId)).OrderByDescending(g => g.CreatedAt).ThenByDescending(g => g.Id).Take(8).Select(g => new { g.Id, g.Title, g.Image, g.Type, g.CategoryId, g.CreatedAt }).ToListAsync(), Json.Options);
            if (section.Kind == "Play activities")
                node["play"] = System.Text.Json.JsonSerializer.SerializeToNode(await db.PlayActivities.AsNoTracking().Where(p => p.Published && (section.PlayType == "All types" || p.Type == section.PlayType) && (classIds == null || p.ClassId == null || classIds.Contains(p.ClassId.Value))).OrderBy(p => p.Order).ThenBy(p => p.Id).Take(8).Select(p => new { p.Id, p.Title, p.TitleSi, p.Type, p.Color, p.Image, p.Items, classId = p.ClassId ?? 0 }).ToListAsync(), Json.Options);
            result.Add(node);
        }
        return result;
    }

    private static void CheckRange(DateOnly from, DateOnly to)
    {
        if (to < from || to.DayNumber - from.DayNumber > 400) throw new ApiException("Choose a shorter period.");
    }

    /// <summary>Events, holidays and announcements between two days. Everyone may see these.</summary>
    public async Task<List<CalendarItem>> OpenCalendar(DateOnly from, DateOnly to)
    {
        CheckRange(from, to);
        var events = await db.Events.AsNoTracking().Where(e => e.Published && e.Date >= from && e.Date <= to).ToListAsync();
        var notices = await db.Announcements.AsNoTracking().Where(a => a.Published && a.Date >= from && a.Date <= to).ToListAsync();
        return events.Select(e => new CalendarItem($"event-{e.Id}", e.Date, e.Title, "Special event", $"{e.StartTime}{(e.EndTime.Length > 0 ? $" – {e.EndTime}" : "")}, {e.Location}", To: $"/events/{e.Slug}"))
            .Concat(notices.Select(a => new CalendarItem($"notice-{a.Id}", a.Date, a.Title, a.Category == "Holiday" ? "Holiday" : "Announcement", a.Body)))
            .OrderBy(item => item.Date).ToList();
    }

    /// <summary>The open calendar together with class dates. Leave classIds out to see every class.</summary>
    public async Task<List<CalendarItem>> MemberCalendar(DateOnly from, DateOnly to, List<int>? classIds = null)
    {
        var open = await OpenCalendar(from, to);
        var entries = await db.CalendarEntries.AsNoTracking().Where(c => c.Published && c.Date >= from && c.Date <= to && (classIds == null || c.ClassId == null || classIds.Contains(c.ClassId.Value))).ToListAsync();
        return open.Concat(entries.Select(c => new CalendarItem($"entry-{c.Id}", c.Date, c.Title, c.Type, c.Note, c.ClassId ?? 0))).OrderBy(item => item.Date).ToList();
    }
}
