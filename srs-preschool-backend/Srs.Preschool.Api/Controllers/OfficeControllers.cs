using System.Globalization;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

/// <summary>Is the API running, and does it reach the database?</summary>
[ApiController, Route("api/health")]
public class HealthController(AppDbContext db) : ControllerBase
{
    [HttpGet] public async Task<IActionResult> Check() => await db.Database.CanConnectAsync() ? Ok(new { status = "ok" }) : StatusCode(503, new { message = "The database cannot be reached." });
}

[ApiController, Authorize, Route("api")]
public class SiteController(SiteValues site) : ControllerBase
{
    [HttpPut("settings")]
    public Task<JsonObject> SaveSettings(JsonObject changes)
    {
        User.Require();
        return site.Write(SiteValue.Settings, changes, (name, value) => name switch
        {
            "schoolName" or "phone" or "email" or "address" or "intake" when value.Length == 0 => "Please fill this in.",
            "email" when !Forms.Email().IsMatch(value) => "Enter an email like name@example.com.",
            "facebook" or "instagram" or "youtube" when value.Length > 0 && !(Uri.TryCreate(value, UriKind.Absolute, out var link) && link.Scheme is "http" or "https") => "Enter a full link that starts with https://.",
            "barText" when value.Length > 200 => "Use at most 200 characters.",
            "barLabel" when value.Length > 40 => "Use at most 40 characters.",
            "barPage" when value != "none" && !(value.StartsWith('/') && value.All(c => char.IsAsciiLetterLower(c) || c is '/' or '-') && !value.StartsWith("//")) => "Choose a page from the list.",
            "retentionMonths" when int.Parse(value) < 1 => "Enter 1 or more.",
            _ => null
        });
    }

    [HttpPut("content")]
    public Task<JsonObject> SaveContent(JsonObject changes)
    {
        User.Require(Roles.Teacher, Roles.Editor);
        return site.Write(SiteValue.Content, changes, (_, _) => null);
    }
}

[ApiController, Authorize, Route("api/dashboard")]
public class DashboardController(AppDbContext db) : ControllerBase
{
    [HttpGet]
    public async Task<object> Overview()
    {
        if (!User.IsStaff()) throw ApiException.Forbidden();
        // Names of families are only for the roles that work with them.
        var families = User.Can(Roles.Teacher, Roles.Admissions);
        var today = SchoolClock.Today;
        var first = new DateOnly(today.Year, today.Month, 1).AddMonths(-5);
        var byStatus = await db.Admissions.GroupBy(a => a.Status).Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.Count);
        var since = first.ToDateTime(TimeOnly.MinValue).AddDays(-1);
        var received = (await db.Admissions.Where(a => a.CreatedAt >= since).Select(a => a.CreatedAt).ToListAsync()).Select(SchoolClock.DayOf).ToList();
        var upcoming = db.Events.AsNoTracking().Where(e => e.Published && e.Date >= today);
        return new
        {
            totals = new
            {
                applications = byStatus.Values.Sum(), pending = byStatus.GetValueOrDefault("Pending"), approved = byStatus.GetValueOrDefault("Approved"),
                parents = await db.Parents.CountAsync(), programs = await db.Programs.CountAsync(p => p.Published), events = await upcoming.CountAsync()
            },
            byMonth = Enumerable.Range(0, 6).Select(first.AddMonths).Select(month => new { label = month.ToString("MMM", CultureInfo.InvariantCulture), value = received.Count(day => day.Year == month.Year && day.Month == month.Month) }),
            byStatus = new[] { "Pending", "Under Review", "Approved", "Waitlisted", "Rejected" }.Select(label => new { label, value = byStatus.GetValueOrDefault(label) }),
            recentApplications = !families ? [] : await db.Admissions.OrderByDescending(a => a.CreatedAt).ThenByDescending(a => a.Id).Take(6).Select(a => new { a.Id, a.ChildName, a.Reference, a.Status, a.CreatedAt }).ToListAsync(),
            recentMessages = !families ? [] : await db.Messages.OrderByDescending(m => m.CreatedAt).ThenByDescending(m => m.Id).Take(5).Select(m => new { m.Id, m.Subject, m.Name, m.Status, m.CreatedAt }).ToListAsync(),
            upcomingEvents = await upcoming.OrderBy(e => e.Date).ThenBy(e => e.Id).Take(4).ToListAsync(),
            unread = families ? await db.Messages.CountAsync(m => m.Status == "New") : 0
        };
    }
}
