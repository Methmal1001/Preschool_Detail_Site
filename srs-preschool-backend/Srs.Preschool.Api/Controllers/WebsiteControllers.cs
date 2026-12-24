using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

[Route("api/programs")]
public class ProgramsController(AppDbContext db, FileStore files) : CrudController<ProgramPage>(db, files)
{
    protected override string[] SearchIn => ["Title", "AgeGroup", "Description"];
    protected override IEnumerable<(IQueryable<BaseEntity>, string)> UsedBy(int id) =>
        [(Db.Classes.Where(c => c.ProgramId == id), "classes"), (Db.Admissions.Where(a => a.ProgramId == id), "applications")];
    protected override async Task BeforeSave(ProgramPage page, JsonObject body, bool isNew)
    {
        // The address of a page never changes, so links to it keep working.
        if (!isNew) return;
        var slug = Slug.From(page.Title);
        page.Slug = await Db.Programs.AnyAsync(p => p.Slug == slug) ? $"{slug}-{Guid.NewGuid().ToString("N")[..6]}" : slug;
    }
}

[Route("api/classes")]
public class ClassesController(AppDbContext db, FileStore files) : CrudController<ClassRoom>(db, files)
{
    protected override string[] Writers => [Roles.Teacher, Roles.Admissions, Roles.Editor];
    protected override string[] SearchIn => ["Name", "Room"];
    protected override IQueryable<ClassRoom> Rows => Db.Classes.Include(c => c.Teachers.OrderBy(t => t.Id));
    protected override IEnumerable<(IQueryable<BaseEntity>, string)> UsedBy(int id) => [(Db.Students.Where(s => s.ClassId == id), "students")];
    protected override IEnumerable<IQueryable<BaseEntity>> BelongingTo(int id) => [Db.ClassTeachers.Where(t => t.ClassId == id)];
    protected override async Task BeforeSave(ClassRoom room, JsonObject body, bool isNew)
    {
        var ids = room.TeacherIds;
        if (await Db.Staff.CountAsync(s => ids.Contains(s.Id)) != ids.Count)
            throw new ApiException("One of these teachers is no longer available.", 400, new() { ["teacherIds"] = "One of these teachers is no longer available." });
    }
}

[Route("api/activities")]
public class ActivitiesController(AppDbContext db, FileStore files) : CrudController<SchoolActivity>(db, files)
{
    protected override string[] SearchIn => ["Title", "Summary", "Category"];
}

[Route("api/events")]
public class EventsController(AppDbContext db, FileStore files) : CrudController<SpecialEvent>(db, files)
{
    protected override string[] SearchIn => ["Title", "Location", "Category"];
    protected override async Task BeforeSave(SpecialEvent item, JsonObject body, bool isNew)
    {
        if (item.EndTime.Length > 0 && string.CompareOrdinal(item.EndTime, item.StartTime) <= 0)
            throw new ApiException("The end must be after the start.", 400, new() { ["endTime"] = "The end must be after the start." });
        if (!isNew) return;
        var slug = $"{Slug.From(item.Title)}-{item.Date:yyyy-MM-dd}";
        item.Slug = await Db.Events.AnyAsync(e => e.Slug == slug) ? $"{slug}-{Guid.NewGuid().ToString("N")[..6]}" : slug;
    }
}

[Route("api/announcements")]
public class AnnouncementsController(AppDbContext db, FileStore files) : CrudController<Announcement>(db, files)
{
    protected override string[] SearchIn => ["Title", "Body"];
}

[Route("api/staff")]
public class StaffController(AppDbContext db, FileStore files) : CrudController<StaffMember>(db, files)
{
    protected override string[] SearchIn => ["Name", "Designation", "Qualification"];
    protected override IEnumerable<(IQueryable<BaseEntity>, string)> UsedBy(int id) => [(Db.Classes.Where(c => c.Teachers.Any(t => t.StaffId == id)), "classes")];
}

[Route("api/gallery-categories")]
public class GalleryCategoriesController(AppDbContext db, FileStore files) : CrudController<GalleryCategory>(db, files)
{
    protected override string[] SearchIn => ["Name"];
    protected override IEnumerable<(IQueryable<BaseEntity>, string)> UsedBy(int id) =>
        [(Db.GalleryItems.Where(g => g.CategoryId == id), "gallery items"), (Db.Sections.Where(s => s.CategoryId == id), "sections")];
}

[Route("api/gallery")]
public class GalleryController(AppDbContext db, FileStore files) : CrudController<GalleryItem>(db, files)
{
    protected override string[] SearchIn => ["Title"];
    protected override Task BeforeSave(GalleryItem item, JsonObject body, bool isNew)
    {
        if (item is { Published: true, ConsentConfirmed: false })
            throw new ApiException("Confirm parental consent before publishing this item.", 400, new() { ["consentConfirmed"] = "Confirm parental consent before publishing this item." });
        if (item is { Type: "video", VideoUrl: "" }) throw new ApiException("Add the video link.", 400, new() { ["videoUrl"] = "Add the video link." });
        return Task.CompletedTask;
    }
}

[Route("api/testimonials")]
public class TestimonialsController(AppDbContext db, FileStore files) : CrudController<Testimonial>(db, files)
{
    protected override string[] SearchIn => ["ParentName", "Review"];
}

[Route("api/sections")]
public class SectionsController(AppDbContext db, FileStore files) : CrudController<PageSection>(db, files)
{
    private const string ReadyMade = "Ready-made";
    protected override string[] SearchIn => ["Title", "Text"];

    protected override async Task BeforeSave(PageSection section, JsonObject body, bool isNew)
    {
        if (section.Builtin.Length > 0) { section.Kind = ReadyMade; section.ShowOn = PageSection.Site; }
        else if (section.Kind == ReadyMade) throw new ApiException("Choose what is in this section.", 400, new() { ["kind"] = "Choose one from the list." });
        if (isNew) section.Order = (await Db.Sections.MaxAsync(s => (int?)s.Order) ?? 0) + 1;
    }

    protected override Task BeforeDelete(PageSection section) =>
        section.Builtin.Length > 0 ? throw new ApiException("This section is part of the website. Hide it instead.", 409) : Task.CompletedTask;

    public record Move(int Step);

    /// <summary>Moves a section one step up (-1) or down (1) among the sections that appear in the same place.</summary>
    [HttpPost("{id:int}/move")]
    public async Task<IActionResult> MoveOne(int id, Move move)
    {
        User.Require(Writers);
        if (move.Step is not (1 or -1)) throw new ApiException("Move a section one step at a time.");
        var all = await Db.Sections.OrderBy(s => s.Order).ThenBy(s => s.Id).ToListAsync();
        var from = all.FindIndex(s => s.Id == id);
        if (from < 0) throw ApiException.NotFound();
        var section = all[from];
        bool Together(PageSection other) => other.ShowOn == section.ShowOn || other.ShowOn == PageSection.Both || section.ShowOn == PageSection.Both;
        var to = from + move.Step;
        while (to >= 0 && to < all.Count && !Together(all[to])) to += move.Step;
        if (to < 0 || to >= all.Count) return NoContent();
        all.RemoveAt(from);
        all.Insert(to, section);
        for (var i = 0; i < all.Count; i++) all[i].Order = i + 1;
        await Db.SaveChangesAsync();
        return NoContent();
    }
}
