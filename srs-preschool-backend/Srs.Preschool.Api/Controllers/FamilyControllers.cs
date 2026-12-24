using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

/// <summary>Parents and their logins. The login always follows the name and status of the parent.</summary>
[Route("api/parents")]
public class ParentsController(AppDbContext db, FileStore files) : CrudController<Parent>(db, files)
{
    protected override string[] Readers => [Roles.Teacher, Roles.Admissions];
    protected override string[] Writers => [Roles.Teacher, Roles.Admissions];
    protected override string[] SearchIn => ["Name", "Email", "Phone"];
    protected override IEnumerable<(IQueryable<BaseEntity>, string)> UsedBy(int id) =>
        [(Db.Students.Where(s => s.ParentId == id), "children"), (Db.Admissions.Where(a => a.ParentId == id), "applications")];
    protected override IEnumerable<IQueryable<BaseEntity>> BelongingTo(int id) => [Db.Accounts.Where(a => a.ParentId == id)];

    protected override async Task BeforeSave(Parent parent, JsonObject body, bool isNew)
    {
        var password = body.Text("password");
        var account = isNew ? null : await Db.Accounts.FirstOrDefaultAsync(a => a.ParentId == parent.Id);
        if (account is null)
        {
            if (password.Length == 0 && !isNew) return;
            await Logins.RequireFreeEmail(Db, parent.Email);
            if (isNew && await Db.Parents.AnyAsync(p => p.Email == parent.Email)) throw new ApiException("There is already a parent with this email.", 409, new() { ["email"] = "Already in use" });
            account = new Account { Email = parent.Email, Role = Roles.Parent, Parent = parent };
            Db.Add(account);
            Logins.SetPassword(account, password);
        }
        else if (password.Length > 0) Logins.SetPassword(account, password);
        else if (account.Status != parent.Status) Logins.SignOutEverywhere(account);
        (account.Name, account.Status) = (parent.Name, parent.Status);
    }

    [HttpGet("{id:int}/login")]
    public async Task<object> HasLogin(int id)
    {
        User.Require(Readers);
        return new { hasLogin = await Db.Accounts.AnyAsync(a => a.ParentId == id) };
    }
}

[Route("api/students")]
public class StudentsController(AppDbContext db, FileStore files) : CrudController<Student>(db, files)
{
    protected override string[] Readers => [Roles.Teacher, Roles.Admissions];
    protected override string[] Writers => [Roles.Teacher, Roles.Admissions];
    protected override string[] SearchIn => ["Name"];
    protected override IEnumerable<IQueryable<BaseEntity>> BelongingTo(int id) =>
        [Db.Attendance.Where(a => a.StudentId == id), Db.Investments.Where(i => i.StudentId == id), Db.TaskProgress.Where(p => p.StudentId == id)];
}

/// <summary>Messages that parents sent. Staff read and answer them; they are written through "submissions" and the portal.</summary>
[Route("api/messages")]
public class MessagesController(AppDbContext db, FileStore files) : CrudController<ContactMessage>(db, files)
{
    protected override string[] Readers => [Roles.Teacher, Roles.Admissions];
    protected override string[] Writers => [Roles.Teacher, Roles.Admissions];
    protected override string[] SearchIn => ["Name", "Email", "Subject", "Message"];
}

[Route("api/notifications")]
public class NotificationsController(AppDbContext db, FileStore files) : CrudController<Notification>(db, files)
{
    protected override string[] Readers => [Roles.Teacher, Roles.Admissions];
    protected override string[] Writers => [Roles.Teacher, Roles.Admissions];
    protected override string[] SearchIn => ["Title", "Body"];
    protected override IEnumerable<IQueryable<BaseEntity>> BelongingTo(int id) => [Db.NotificationReads.Where(r => r.NotificationId == id)];
}

/// <summary>Logins of teachers and other staff. Only the Super Admin can open this.</summary>
[Route("api/accounts")]
public class AccountsController(AppDbContext db, FileStore files) : CrudController<Account>(db, files)
{
    protected override string[] Readers => [];
    protected override string[] Writers => [];
    protected override string[] SearchIn => ["Name", "Email"];
    protected override IQueryable<Account> Rows => Db.Accounts.Where(a => a.Role != Roles.Parent);

    protected override async Task BeforeSave(Account account, JsonObject body, bool isNew)
    {
        if (!Roles.Staff.Contains(account.Role)) throw new ApiException("Choose a role.", 400, new() { ["role"] = "Choose one from the list." });
        if (!isNew && account.Id == User.AccountId() && (account.Role != User.Role() || account.Status != "Active")) throw new ApiException("You cannot change your own role or deactivate yourself.", 409);
        if (isNew) await Logins.RequireFreeEmail(Db, account.Email);
        var before = Db.Entry(account).OriginalValues;
        var password = body.Text("password");
        if (isNew || password.Length > 0)
        {
            Logins.SetPassword(account, password);
            // Changing your own password here must not end the session you are working in.
            if (!isNew && account.Id == User.AccountId()) HttpContext.RequestServices.GetRequiredService<Logins>().SignIn(HttpContext, account);
        }
        else if (before.GetValue<string>(nameof(Account.Role)) != account.Role || before.GetValue<string>(nameof(Account.Status)) != account.Status) Logins.SignOutEverywhere(account);
    }

    protected override Task BeforeDelete(Account account) =>
        account.Id == User.AccountId() ? throw new ApiException("You cannot delete the account you are signed in with.", 409) : Task.CompletedTask;
}
