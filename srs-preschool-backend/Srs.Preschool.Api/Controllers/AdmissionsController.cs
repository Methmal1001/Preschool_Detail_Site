using System.Security.Cryptography;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

[Route("api/admissions")]
public class AdmissionsController(AppDbContext db, FileStore files, SiteValues site) : CrudController<Admission>(db, files)
{
    private readonly FileStore store = files;
    protected override string[] Readers => [Roles.Teacher, Roles.Admissions];
    protected override string[] Writers => [Roles.Teacher, Roles.Admissions];
    protected override string[] SearchIn => ["ChildName", "GuardianName", "Reference", "Email"];
    protected override IQueryable<Admission> Rows => Db.Admissions.Include(a => a.Timeline.OrderBy(step => step.Id)).Include(a => a.Documents).AsSplitQuery();
    protected override IEnumerable<IQueryable<BaseEntity>> BelongingTo(int id) => [Db.AdmissionSteps.Where(s => s.AdmissionId == id), Db.AdmissionDocuments.Where(d => d.AdmissionId == id)];

    /// <summary>Applications are only made with the form, so that every rule of the form is checked.</summary>
    public override Task<Admission> Create(JsonObject body) => throw new ApiException("Use the application form to add an application.", 405);

    /// <summary>
    /// The application form. Open to everyone. A parent's application is linked to their login,
    /// and one that staff fill in is linked to the parent with the same email.
    /// </summary>
    [HttpPost("apply"), AllowAnonymous, EnableRateLimiting("apply"), RequestSizeLimit(28 * 1024 * 1024)]
    public async Task<object> Apply([FromForm] string data, [FromForm] List<IFormFile>? documents)
    {
        if (!await site.Flag("admissionsOpen")) throw new ApiException("Applications are closed at the moment.", 409);
        JsonObject? form;
        try { form = JsonNode.Parse(data) as JsonObject; } catch (JsonException) { form = null; }
        if (form is null) throw new ApiException("Please check the form.");
        foreach (var consent in new[] { "consentAccurate", "consentTerms" })
            if (form[consent] is not JsonValue value || !value.TryGetValue<bool>(out var given) || !given) throw new ApiException("Please confirm this.", 400, new() { [consent] = "Please confirm this." });

        var (admission, sent) = Forms.Fill(new Admission(), form, isNew: true);
        admission.ToldAt = null;
        await Forms.Check(admission, sent, Db);
        var today = SchoolClock.Today;
        if (admission.DateOfBirth > today.AddYears(-2) || admission.DateOfBirth <= today.AddYears(-6).AddDays(-1)) throw new ApiException("We welcome children aged 2 to 6. Check the date of birth.", 400, new() { ["dateOfBirth"] = "We welcome children aged 2 to 6. Check the date of birth." });
        if (admission.StartDate < today) throw new ApiException("Choose a date in the future.", 400, new() { ["startDate"] = "Choose a date in the future." });
        if (!await Db.Programs.AnyAsync(p => p.Id == admission.ProgramId && p.Published && p.Admission != "Closed")) throw new ApiException("This class does not take applications now.", 400, new() { ["programId"] = "Choose another class." });

        documents ??= [];
        if (documents.Count > 5) throw new ApiException("You can add up to 5 files.");
        if (documents.FirstOrDefault(file => file.Length > 5 * 1024 * 1024) is { } large) throw new ApiException($"{large.FileName} was not added. Files can be up to 5 MB.");
        foreach (var file in documents)
        {
            var (storedName, contentType) = await store.KeepDocument(file);
            var name = Path.GetFileName(file.FileName);
            admission.Documents.Add(new() { Name = name.Length > 200 ? name[^200..] : name, Size = file.Length, ContentType = contentType, StoredName = storedName });
        }

        admission.ParentId = User.ParentId() ?? (User.IsStaff() ? await Db.Parents.Where(p => p.Email == admission.Email).Select(p => (int?)p.Id).FirstOrDefaultAsync() : null);
        admission.Timeline.Add(new() { Status = "Pending", Note = "Application received" });
        do admission.Reference = $"SRS-{today.Year}-{RandomNumberGenerator.GetInt32(100_000, 1_000_000)}";
        while (await Db.Admissions.IgnoreQueryFilters().AnyAsync(a => a.Reference == admission.Reference));
        Db.Add(admission);
        await Db.SaveChangesAsync();
        return new { admission.Reference };
    }

    public record TrackForm(string? Reference, string? Email);

    /// <summary>Needs both the reference and the email of the guardian, and returns no medical or contact details.</summary>
    [HttpPost("track"), AllowAnonymous, EnableRateLimiting("track")]
    public async Task<object> Track(TrackForm form)
    {
        var (reference, email) = (form.Reference?.Trim() ?? "", form.Email?.Trim() ?? "");
        var row = await Rows.AsNoTracking().FirstOrDefaultAsync(a => a.Reference == reference && a.Email == email)
            ?? throw new ApiException("We could not find an application with that reference number and email. Check both and try again.", 404);
        return new { row.Reference, childFirstName = row.ChildName.Split(' ')[0], row.ProgramId, row.Status, timeline = row.Timeline.Select(step => new { step.Status, step.Note, step.At }), row.CreatedAt };
    }

    public record StatusForm(string? Status, string? Note);

    [HttpPost("{id:int}/status")]
    public async Task<Admission> ChangeStatus(int id, StatusForm form)
    {
        User.Require(Writers);
        if (!Admission.Statuses.Contains(form.Status)) throw new ApiException("Choose a status.", 400, new() { ["status"] = "Choose one from the list." });
        var note = form.Note?.Trim() ?? "";
        if (note.Length > 1000) throw new ApiException("Use at most 1,000 characters.", 400, new() { ["note"] = "Use at most 1,000 characters." });
        var admission = await Find(id);
        admission.Status = form.Status!;
        admission.ToldAt = null;
        admission.Timeline.Add(new() { Status = form.Status!, Note = note });
        if (admission.ParentId is not null)
            Db.Add(new Notification { Title = $"Application {form.Status!.ToLowerInvariant()}", Body = note.Length > 0 ? note : $"The status of application {admission.Reference} is now “{form.Status}”.", Type = "Admission", ParentId = admission.ParentId });
        await Db.SaveChangesAsync();
        return admission;
    }

    public record EnrolForm(int ClassId);

    /// <summary>Turns an approved application into a student who is linked to a parent.</summary>
    [HttpPost("{id:int}/enrol")]
    public async Task<Admission> Enrol(int id, EnrolForm form)
    {
        User.Require(Writers);
        var admission = await Find(id);
        if (admission.Status != "Approved") throw new ApiException("Approve the application before enrolling the child.", 409);
        if (admission.StudentId is not null) throw new ApiException("This child is already enrolled.", 409);
        if (!await Db.Classes.AnyAsync(c => c.Id == form.ClassId)) throw new ApiException("Choose a class.");
        var notes = string.Join(". ", new[] { admission.Allergies.Length > 0 ? $"Allergies: {admission.Allergies}" : "", admission.MedicalNotes }.Where(text => text.Length > 0));
        admission.Parent = await Db.Parents.FirstOrDefaultAsync(p => p.Email == admission.Email)
            ?? new Parent { Name = admission.GuardianName, Email = admission.Email, Phone = admission.Phone, Address = admission.Address, Relationship = admission.Relationship, PhotoConsent = admission.PhotoConsent };
        admission.Student = new Student
        {
            Name = admission.ChildName, DateOfBirth = admission.DateOfBirth, Gender = admission.Gender, ClassId = form.ClassId, Parent = admission.Parent,
            EnrolledOn = SchoolClock.Today, EmergencyContact = admission.EmergencyPhone, MedicalNotes = notes.Length > 2000 ? notes[..2000] : notes
        };
        await Db.SaveChangesAsync();
        return admission;
    }

    public record PurgeForm(int Months);

    /// <summary>Data retention: switches off rejected applications that are older than the given number of months.</summary>
    [HttpPost("purge-rejected")]
    public async Task<object> PurgeRejected(PurgeForm form)
    {
        User.Require();
        if (form.Months is < 1 or > 600) throw new ApiException("Enter 1 or more months.");
        var limit = DateTime.UtcNow.AddMonths(-form.Months);
        var old = await Rows.Where(a => a.Status == "Rejected" && a.CreatedAt < limit).ToListAsync();
        foreach (var admission in old)
        {
            admission.IsActiveStatus = false;
            admission.Timeline.ForEach(step => step.IsActiveStatus = false);
            admission.Documents.ForEach(document => document.IsActiveStatus = false);
        }
        await Db.SaveChangesAsync();
        return new { count = old.Count };
    }

    [HttpGet("{id:int}/documents/{documentId:int}")]
    public async Task<IActionResult> Document(int id, int documentId)
    {
        User.Require(Readers);
        var document = await Db.AdmissionDocuments.AsNoTracking().FirstOrDefaultAsync(d => d.Id == documentId && d.AdmissionId == id);
        if (document is null || store.DocumentPath(document.StoredName) is not { } path) throw new ApiException("This file is not available.", 404);
        Response.Headers.CacheControl = "no-store";
        return PhysicalFile(path, document.ContentType, document.Name);
    }
}
