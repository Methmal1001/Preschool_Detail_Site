using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

/// <summary>The children's workbench. Everyone with a login can use it.</summary>
[ApiController, Authorize, Route("api/workbench")]
public class WorkbenchController(AppDbContext db, SchoolPages pages) : ControllerBase
{
    /// <summary>Classes of this parent's children. Null for staff, who see every class.</summary>
    private async Task<List<int>?> MyClasses() => User.ParentId() is { } parentId ? await db.Students.Where(s => s.ParentId == parentId).Select(s => s.ClassId).Distinct().ToListAsync() : null;

    [HttpGet]
    public async Task<object> Everything()
    {
        var today = SchoolClock.Today;
        return new
        {
            words = await db.WordSets.AsNoTracking().Where(w => w.Published).OrderBy(w => w.Order).ThenBy(w => w.Id).ToListAsync(),
            play = await db.PlayActivities.AsNoTracking().Where(p => p.Published).OrderBy(p => p.Order).ThenBy(p => p.Id).ToListAsync(),
            tasks = await db.DailyTasks.AsNoTracking().Where(t => t.Published && t.Date == today).OrderBy(t => t.Id).ToListAsync(),
            classes = await db.Classes.Where(c => c.Published).OrderBy(c => c.Id).Select(c => new { c.Id, c.Name, c.ProgramId, c.Capacity, c.Schedule }).ToListAsync()
        };
    }

    [HttpGet("words/{id:int}")] public async Task<WordSet> Words(int id) => await db.WordSets.AsNoTracking().FirstOrDefaultAsync(w => w.Id == id && w.Published) ?? throw ApiException.NotFound();
    [HttpGet("play/{id:int}")] public async Task<PlayActivity> Play(int id) => await db.PlayActivities.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id && p.Published) ?? throw ApiException.NotFound();
    [HttpGet("calendar")] public async Task<object> Calendar(DateOnly from, DateOnly to) => await pages.MemberCalendar(from, to, await MyClasses());

    /// <summary>Parents can only open their own children. Teachers can open every child.</summary>
    private async Task RequireChild(int id)
    {
        if (User.ParentId() is { } parentId) { if (!await db.Students.AnyAsync(s => s.Id == id && s.ParentId == parentId)) throw ApiException.Forbidden("You cannot open this record."); }
        else
        {
            User.Require(Roles.Teacher);
            if (!await db.Students.AnyAsync(s => s.Id == id)) throw ApiException.NotFound();
        }
    }

    [HttpGet("progress/{studentId:int}")]
    public async Task<List<int>> Progress(int studentId)
    {
        await RequireChild(studentId);
        return await db.TaskProgress.Where(p => p.StudentId == studentId).OrderBy(p => p.Id).Select(p => p.TaskId).ToListAsync();
    }

    public record Mark(int TaskId, bool Done);

    [HttpPost("progress/{studentId:int}")]
    public async Task<IActionResult> SaveProgress(int studentId, Mark mark)
    {
        await RequireChild(studentId);
        if (!await db.DailyTasks.AnyAsync(t => t.Id == mark.TaskId && t.Published)) throw ApiException.NotFound();
        var saved = await db.TaskProgress.FirstOrDefaultAsync(p => p.TaskId == mark.TaskId && p.StudentId == studentId);
        if (mark.Done && saved is null) db.Add(new TaskProgress { TaskId = mark.TaskId, StudentId = studentId });
        if (!mark.Done && saved is not null) saved.IsActiveStatus = false;
        await db.SaveChangesAsync();
        return NoContent();
    }
}

/// <summary>The parents' pages. Every answer is limited to the signed-in parent and their own children.</summary>
[ApiController, Authorize, Route("api/portal")]
public class PortalController(AppDbContext db, SchoolPages pages) : ControllerBase
{
    private int Me => User.ParentId() ?? throw ApiException.Forbidden("This page is for parents.");
    private Task<Parent> MyProfile(int me) => db.Parents.FirstAsync(p => p.Id == me);
    private Task<List<int>> MyClasses(int me) => db.Students.Where(s => s.ParentId == me).Select(s => s.ClassId).Distinct().ToListAsync();
    private IQueryable<Notification> MyNotifications(int me) => db.Notifications.Where(n => n.ParentId == null || n.ParentId == me);
    private IQueryable<DailyUpdate> UpdatesFor(List<int> classes) => db.DailyUpdates.AsNoTracking().Where(u => u.ClassId == null || classes.Contains(u.ClassId.Value));

    [HttpGet("profile")] public Task<Parent> Profile() => MyProfile(Me);

    public record ProfileForm(string? Name, string? Phone, string? Address, bool PhotoConsent);

    [HttpPut("profile")]
    public async Task<Parent> SaveProfile(ProfileForm form)
    {
        var me = Me;
        var parent = await MyProfile(me);
        (parent.Name, parent.Phone, parent.Address, parent.PhotoConsent) = (form.Name?.Trim() ?? "", form.Phone?.Trim() ?? "", form.Address?.Trim() ?? "", form.PhotoConsent);
        await Forms.Check(parent, [], db);
        (await db.Accounts.FirstAsync(a => a.Id == User.AccountId())).Name = parent.Name;
        await db.SaveChangesAsync();
        return parent;
    }

    /// <summary>The children that staff linked to this parent. Parents can read these details but never change them.</summary>
    [HttpGet("children")]
    public async Task<object> Children()
    {
        var me = Me;
        return await db.Students.Where(s => s.ParentId == me).OrderByDescending(s => s.CreatedAt).ThenByDescending(s => s.Id).Select(s => new
        {
            s.Id, s.Name, s.DateOfBirth, s.Gender, s.ClassId, s.ParentId, s.EnrolledOn, s.EmergencyContact, s.Status, s.MedicalNotes, s.CreatedAt,
            className = s.Class!.Name, s.Class.Schedule, s.Class.Room, teachers = s.Class.Teachers.OrderBy(t => t.Id).Select(t => t.Staff!.Name)
        }).ToListAsync();
    }

    [HttpGet("sections")] public async Task<List<object>> Sections() => await pages.Sections(PageSection.Parents, await MyClasses(Me));

    [HttpGet("calendar")]
    public async Task<object> Calendar(DateOnly from, DateOnly to)
    {
        var classes = await MyClasses(Me);
        var items = await pages.MemberCalendar(from, to, classes);
        var updates = await UpdatesFor(classes).Where(u => u.Date >= from && u.Date <= to).ToListAsync();
        return items.Concat(updates.Select(u => new SchoolPages.CalendarItem($"update-{u.Id}", u.Date, u.Title, "Daily update", u.Body, u.ClassId ?? 0, Image: u.Image)));
    }

    [HttpGet("updates")] public async Task<object> Updates() => await UpdatesFor(await MyClasses(Me)).OrderByDescending(u => u.Date).ThenByDescending(u => u.Id).Take(100).ToListAsync();

    [HttpGet("applications")]
    public async Task<object> Applications()
    {
        var me = Me;
        return await db.Admissions.Where(a => a.ParentId == me).OrderByDescending(a => a.CreatedAt).ThenByDescending(a => a.Id).Select(a => new
        {
            a.Id, a.Reference, a.ChildName, a.ProgramId, program = a.Program!.Title, a.StartDate, a.Status, a.CreatedAt,
            timeline = a.Timeline.OrderBy(step => step.Id).Select(step => new { step.Status, step.Note, step.At }), documents = a.Documents.Select(d => new { d.Name, d.Size })
        }).AsSplitQuery().ToListAsync();
    }

    [HttpGet("notifications")]
    public async Task<object> Notifications()
    {
        var me = Me;
        return await MyNotifications(me).OrderByDescending(n => n.CreatedAt).ThenByDescending(n => n.Id).Take(100)
            .Select(n => new { n.Id, n.Title, n.Body, n.Type, n.ParentId, n.CreatedAt, read = n.Reads.Any(r => r.ParentId == me) }).ToListAsync();
    }

    [HttpPost("notifications/{id:int}/read")]
    public async Task<IActionResult> MarkRead(int id)
    {
        var me = Me;
        if (!await MyNotifications(me).AnyAsync(n => n.Id == id)) throw ApiException.Forbidden("You cannot open this notification.");
        if (!await db.NotificationReads.AnyAsync(r => r.NotificationId == id && r.ParentId == me))
        {
            db.Add(new NotificationRead { NotificationId = id, ParentId = me });
            await db.SaveChangesAsync();
        }
        return NoContent();
    }

    private async Task RequireOwnChild(int id)
    {
        var me = Me;
        if (!await db.Students.AnyAsync(s => s.Id == id && s.ParentId == me)) throw ApiException.Forbidden("You cannot open this record.");
    }

    [HttpGet("children/{id:int}/attendance")]
    public async Task<object> Attendance(int id)
    {
        await RequireOwnChild(id);
        return await db.Attendance.AsNoTracking().Where(a => a.StudentId == id).OrderByDescending(a => a.Date).Take(1000).ToListAsync();
    }

    [HttpGet("children/{id:int}/investments")]
    public async Task<object> Investments(int id)
    {
        await RequireOwnChild(id);
        return await db.Investments.AsNoTracking().Where(i => i.StudentId == id).OrderByDescending(i => i.Week).Take(1000).ToListAsync();
    }

    [HttpGet("messages")]
    public async Task<object> Messages()
    {
        var me = Me;
        return await db.Messages.AsNoTracking().Where(m => m.ParentId == me).OrderByDescending(m => m.CreatedAt).ThenByDescending(m => m.Id).Take(50).ToListAsync();
    }

    public record MessageForm(string? Subject, string? Message);

    [HttpPost("messages"), EnableRateLimiting("write")]
    public async Task<ContactMessage> Send(MessageForm form)
    {
        var me = await MyProfile(Me);
        var message = new ContactMessage { Name = me.Name, Email = me.Email, Phone = me.Phone, Subject = form.Subject?.Trim() ?? "", Message = form.Message?.Trim() ?? "", ParentId = me.Id };
        await Forms.Check(message, [], db);
        db.Add(message);
        await db.SaveChangesAsync();
        return message;
    }
}

/// <summary>Forms on the website that need a login: the contact form and the testimonial form.</summary>
[ApiController, Authorize, Route("api/submissions"), EnableRateLimiting("write")]
public class SubmissionsController(AppDbContext db) : ControllerBase
{
    public record ContactForm(string? Name, string? Email, string? Phone, string? Subject, string? Message);
    public record TestimonialForm(string? ParentName, string? ChildClass, bool ClassConsent, int Rating, string? Review);

    private async Task<IActionResult> Keep<T>(T record) where T : BaseEntity
    {
        await Forms.Check(record, [], db);
        db.Add(record);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("message")]
    public Task<IActionResult> Message(ContactForm form) =>
        Keep(new ContactMessage { Name = form.Name?.Trim() ?? "", Email = form.Email?.Trim() ?? "", Phone = form.Phone?.Trim() ?? "", Subject = form.Subject?.Trim() ?? "", Message = form.Message?.Trim() ?? "", ParentId = User.ParentId() });

    /// <summary>Staff approve a testimonial before anyone sees it.</summary>
    [HttpPost("testimonial")]
    public Task<IActionResult> Testimonial(TestimonialForm form) =>
        Keep(new Testimonial { ParentName = form.ParentName?.Trim() ?? "", ChildClass = form.ClassConsent ? form.ChildClass?.Trim() ?? "" : "", ClassConsent = form.ClassConsent, Rating = form.Rating, Review = form.Review?.Trim() ?? "" });
}
