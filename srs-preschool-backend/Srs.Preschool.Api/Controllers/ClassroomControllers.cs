using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

[Route("api/updates")]
public class UpdatesController(AppDbContext db, FileStore files) : CrudController<DailyUpdate>(db, files)
{
    protected override string[] SearchIn => ["Title", "Body"];
}

[Route("api/tasks")]
public class TasksController(AppDbContext db, FileStore files) : CrudController<DailyTask>(db, files)
{
    protected override string[] SearchIn => ["Title", "TitleSi"];
    protected override IEnumerable<IQueryable<BaseEntity>> BelongingTo(int id) => [Db.TaskProgress.Where(p => p.TaskId == id)];
}

[Route("api/calendar")]
public class CalendarController(AppDbContext db, FileStore files) : CrudController<CalendarEntry>(db, files)
{
    protected override string[] SearchIn => ["Title", "Note"];
}

[Route("api/word-sets")]
public class WordSetsController(AppDbContext db, FileStore files) : CrudController<WordSet>(db, files)
{
    protected override string[] SearchIn => ["Title", "TitleSi"];
}

[Route("api/play-activities")]
public class PlayActivitiesController(AppDbContext db, FileStore files) : CrudController<PlayActivity>(db, files)
{
    protected override string[] SearchIn => ["Title", "TitleSi", "Type"];
    protected override Task BeforeSave(PlayActivity item, JsonObject body, bool isNew)
    {
        if (item is { Type: "Video", VideoUrl: "" }) throw new ApiException("Add the video link.", 400, new() { ["videoUrl"] = "Add the video link." });
        return Task.CompletedTask;
    }
}

/// <summary>Attendance, weekly investment and the teacher's day at a glance.</summary>
[ApiController, Authorize, Route("api/classroom")]
public class ClassroomController(AppDbContext db) : ControllerBase
{
    public record AttendanceRow(int StudentId, string? Status, string? Note);
    public record AttendanceSheet(DateOnly Date, int ClassId, List<AttendanceRow> Rows);
    public record InvestmentRow(int StudentId, string? Name, decimal? Amount, string? Note);
    public record InvestmentSheet(DateOnly Week, int ClassId, List<InvestmentRow> Rows);

    private Task<List<Student>> ChildrenOf(int classId) => db.Students.AsNoTracking().Where(s => s.ClassId == classId && s.Status == "Active").OrderBy(s => s.Name).ThenBy(s => s.Id).ToListAsync();

    /// <summary>Only children of this class can be on its sheet.</summary>
    private async Task RequireChildren(int classId, IEnumerable<int> ids)
    {
        var wanted = ids.ToList();
        if (wanted.Distinct().Count() != wanted.Count || await db.Students.CountAsync(s => s.ClassId == classId && wanted.Contains(s.Id)) != wanted.Count)
            throw new ApiException("The children in this class have changed. Reload the page and try again.", 409);
    }

    private static string Note(string? note) => (note ?? "").Trim() is { Length: <= 120 } text ? text : throw new ApiException("Use at most 120 characters for a note.");

    [HttpGet("attendance")]
    public async Task<object> Attendance(DateOnly date, int classId)
    {
        User.Require(Roles.Teacher);
        var saved = await db.Attendance.AsNoTracking().Where(a => a.Date == date).ToDictionaryAsync(a => a.StudentId);
        return (await ChildrenOf(classId)).Select(child => new { studentId = child.Id, name = child.Name, status = saved.GetValueOrDefault(child.Id)?.Status ?? "", note = saved.GetValueOrDefault(child.Id)?.Note ?? "" });
    }

    [HttpPost("attendance")]
    public async Task<object> SaveAttendance(AttendanceSheet sheet)
    {
        User.Require(Roles.Teacher);
        if (sheet.Date > SchoolClock.Today) throw new ApiException("Attendance cannot be marked for a future day.");
        if (SchoolClock.IsWeekend(sheet.Date)) throw new ApiException("There is no school on this day.");
        var marked = sheet.Rows.Where(row => !string.IsNullOrEmpty(row.Status)).ToList();
        if (marked.Any(row => !AttendanceRecord.Statuses.Contains(row.Status))) throw new ApiException("Choose Present, Late or Absent.");
        await RequireChildren(sheet.ClassId, marked.Select(row => row.StudentId));
        var saved = await db.Attendance.Where(a => a.Date == sheet.Date).ToDictionaryAsync(a => a.StudentId);
        foreach (var row in marked)
        {
            if (!saved.TryGetValue(row.StudentId, out var record)) db.Add(record = new() { Date = sheet.Date, StudentId = row.StudentId });
            (record.ClassId, record.Status, record.Note) = (sheet.ClassId, row.Status!, Note(row.Note));
        }
        await db.SaveChangesAsync();
        return new { count = marked.Count };
    }

    [HttpGet("investments")]
    public async Task<object> Investments(DateOnly week, int classId)
    {
        User.Require(Roles.Teacher);
        week = SchoolClock.WeekStart(week);
        var children = await ChildrenOf(classId);
        var ids = children.Select(child => child.Id).ToList();
        var saved = await db.Investments.AsNoTracking().Where(i => i.Week == week && ids.Contains(i.StudentId)).ToDictionaryAsync(i => i.StudentId);
        var before = await db.Investments.Where(i => i.Week != week && ids.Contains(i.StudentId)).GroupBy(i => i.StudentId).Select(g => new { g.Key, Sum = g.Sum(i => i.Amount) }).ToDictionaryAsync(g => g.Key, g => g.Sum);
        return children.Select(child => new { studentId = child.Id, name = child.Name, amount = saved.GetValueOrDefault(child.Id)?.Amount, note = saved.GetValueOrDefault(child.Id)?.Note ?? "", before = before.GetValueOrDefault(child.Id) });
    }

    [HttpPost("investments")]
    public async Task<object> SaveInvestments(InvestmentSheet sheet)
    {
        User.Require(Roles.Teacher);
        var week = SchoolClock.WeekStart(sheet.Week);
        if (week > SchoolClock.Today) throw new ApiException("This week has not started yet.");
        if (sheet.Rows.FirstOrDefault(row => row.Amount is < 0 or > 100_000) is { } bad) throw new ApiException($"Check the amount for {bad.Name}. Use a number from 0 to 100,000.");
        await RequireChildren(sheet.ClassId, sheet.Rows.Select(row => row.StudentId));
        var saved = await db.Investments.Where(i => i.Week == week).ToDictionaryAsync(i => i.StudentId);
        foreach (var row in sheet.Rows)
        {
            var known = saved.TryGetValue(row.StudentId, out var record);
            if (row.Amount is null) { if (known) record!.IsActiveStatus = false; continue; }
            if (!known) db.Add(record = new() { Week = week, StudentId = row.StudentId });
            (record!.ClassId, record.Amount, record.Note) = (sheet.ClassId, Math.Round(row.Amount.Value, 2), Note(row.Note));
        }
        await db.SaveChangesAsync();
        return new { count = sheet.Rows.Count(row => row.Amount is not null) };
    }

    [HttpGet("today")]
    public async Task<object> Today()
    {
        User.Require(Roles.Teacher);
        var date = SchoolClock.Today;
        var week = SchoolClock.WeekStart(date);
        var firstDay = date.AddDays(-8);
        var classes = await db.Classes.AsNoTracking().OrderBy(c => c.Id).Select(c => new { c.Id, c.Name }).ToListAsync();
        var children = await db.Students.Where(s => s.Status == "Active").GroupBy(s => s.ClassId).Select(g => new { g.Key, Count = g.Count() }).ToDictionaryAsync(g => g.Key, g => g.Count);
        var attendance = await db.Attendance.Where(a => a.Date >= firstDay && a.Date <= date).GroupBy(a => new { a.Date, a.ClassId })
            .Select(g => new { g.Key.Date, g.Key.ClassId, Marked = g.Count(), Present = g.Count(a => a.Status != "Absent") }).ToListAsync();
        var investments = await db.Investments.Where(i => i.Week == week).GroupBy(i => i.ClassId).Select(g => new { g.Key, Count = g.Count(), Sum = g.Sum(i => i.Amount) }).ToListAsync();
        var tasks = await db.DailyTasks.AsNoTracking().Where(t => t.Date == date).OrderBy(t => t.Id).Select(t => new { t.Id, t.Title, t.TitleSi, t.ClassId, t.Published, Done = db.TaskProgress.Count(p => p.TaskId == t.Id) }).ToListAsync();
        var waiting = db.Admissions.Where(a => a.Status == "Pending");
        return new
        {
            classes = classes.Select(c =>
            {
                var today = attendance.FirstOrDefault(a => a.Date == date && a.ClassId == c.Id);
                return new { c.Id, c.Name, children = children.GetValueOrDefault(c.Id), marked = today?.Marked ?? 0, present = today?.Present ?? 0, invested = investments.FirstOrDefault(i => i.Key == c.Id)?.Count ?? 0 };
            }),
            applications = new
            {
                total = await waiting.CountAsync(),
                newest = await waiting.OrderByDescending(a => a.CreatedAt).ThenByDescending(a => a.Id).Take(3).Select(a => new { a.Id, a.ChildName, a.GuardianName, a.CreatedAt }).ToListAsync()
            },
            withoutChild = await db.Parents.Where(p => p.Status == "Active" && !db.Students.Any(s => s.ParentId == p.Id)).OrderBy(p => p.Name).Select(p => new { p.Id, p.Name }).ToListAsync(),
            investedTotal = investments.Sum(i => i.Sum),
            tasks = tasks.Select(t => new { t.Id, t.Title, t.TitleSi, classId = t.ClassId ?? 0, t.Published, t.Done, of = t.ClassId is { } id ? children.GetValueOrDefault(id) : children.Values.Sum() }),
            updates = await db.DailyUpdates.CountAsync(u => u.Date == date),
            attendanceDays = attendance.Where(a => !SchoolClock.IsWeekend(a.Date)).GroupBy(a => a.Date).OrderBy(g => g.Key).TakeLast(5).Select(g => new { label = g.Key.ToString("ddd", System.Globalization.CultureInfo.InvariantCulture), value = g.Sum(a => a.Present) })
        };
    }
}
