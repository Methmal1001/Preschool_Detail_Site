using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

/// <summary>What visitors see without a login. Only published or approved records, and only the fields a visitor may see.</summary>
[ApiController, Route("api/public")]
public class PublicController(AppDbContext db, SiteValues site, SchoolPages pages) : ControllerBase
{
    [HttpGet("settings")] public Task<JsonObject> Settings() => site.Read(SiteValue.Settings);
    [HttpGet("content")] public Task<JsonObject> Content() => site.Read(SiteValue.Content);
    [HttpGet("sections")] public Task<List<object>> Sections() => pages.Sections(PageSection.Site);
    [HttpGet("calendar")] public Task<List<SchoolPages.CalendarItem>> Calendar(DateOnly from, DateOnly to) => pages.OpenCalendar(from, to);

    [HttpGet("programs")] public async Task<object> Programs() => await db.Programs.AsNoTracking().Where(p => p.Published).OrderBy(p => p.Order).ThenBy(p => p.Id).ToListAsync();
    [HttpGet("programs/{slug}")] public async Task<ProgramPage> Program(string slug) => await db.Programs.AsNoTracking().FirstOrDefaultAsync(p => p.Slug == slug && p.Published) ?? throw ApiException.NotFound();
    [HttpGet("classes")] public async Task<object> Classes() => await db.Classes.Where(c => c.Published).OrderBy(c => c.Id).Select(c => new { c.Id, c.Name, c.ProgramId, c.Capacity, c.Schedule }).ToListAsync();
    [HttpGet("activities")] public async Task<object> Activities() => await db.Activities.AsNoTracking().Where(a => a.Published).OrderBy(a => a.Id).ToListAsync();
    [HttpGet("staff")] public async Task<object> Staff() => await db.Staff.AsNoTracking().Where(s => s.Published).OrderBy(s => s.Id).ToListAsync();

    [HttpGet("events")]
    public Task<object> Events(bool past = false, int page = 1, int pageSize = 50)
    {
        var today = SchoolClock.Today;
        var rows = db.Events.AsNoTracking().Where(e => e.Published && (past ? e.Date < today : e.Date >= today));
        return (past ? rows.OrderByDescending(e => e.Date).ThenByDescending(e => e.Id) : rows.OrderBy(e => e.Date).ThenBy(e => e.Id)).Page(page, Math.Min(pageSize, 200));
    }

    [HttpGet("events/{slug}")] public async Task<SpecialEvent> Event(string slug) => await db.Events.AsNoTracking().FirstOrDefaultAsync(e => e.Slug == slug && e.Published) ?? throw ApiException.NotFound();

    [HttpGet("announcements")]
    public async Task<object> Announcements(int pageSize = 20) =>
        (await db.Announcements.AsNoTracking().Where(a => a.Published).OrderByDescending(a => a.Date).ThenByDescending(a => a.Id).Take(Math.Clamp(pageSize, 1, 200)).ToListAsync()).OrderByDescending(a => a.Pinned);

    [HttpGet("gallery")]
    public async Task<object> Gallery() => new
    {
        categories = await db.GalleryCategories.OrderBy(c => c.Id).Select(c => new { c.Id, c.Name }).ToListAsync(),
        items = await db.GalleryItems.Where(g => g.Published && g.ConsentConfirmed).OrderByDescending(g => g.CreatedAt).ThenByDescending(g => g.Id).Take(500)
            .Select(g => new { g.Id, g.Title, g.CategoryId, category = g.Category!.Name, g.Type, g.VideoUrl, g.Image, g.CreatedAt }).ToListAsync()
    };

    [HttpGet("testimonials")]
    public async Task<object> Testimonials() => await db.Testimonials.Where(t => t.Status == "Approved").OrderByDescending(t => t.CreatedAt).ThenByDescending(t => t.Id).Take(50)
        .Select(t => new { t.Id, t.ParentName, childClass = t.ClassConsent ? t.ChildClass : "", t.Rating, t.Review, t.Photo }).ToListAsync();

    /// <summary>A small taste of the workbench for the main page: names and pictures, not the activities themselves.</summary>
    [HttpGet("bench")]
    public async Task<object> Bench() => new
    {
        words = (await db.WordSets.AsNoTracking().Where(w => w.Published).OrderBy(w => w.Order).ThenBy(w => w.Id).Take(4).ToListAsync()).Select(w => new { w.Id, w.Title, w.TitleSi, w.Color, words = w.Words.Take(1) }),
        play = await db.PlayActivities.Where(p => p.Published).OrderBy(p => p.Order).ThenBy(p => p.Id).Select(p => new { p.Id, p.Title, p.Type }).ToListAsync()
    };
}
