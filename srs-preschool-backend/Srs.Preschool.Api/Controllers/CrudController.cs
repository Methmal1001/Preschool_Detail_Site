using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Controllers;

/// <summary>
/// List, open, add, change and switch off the records of one table.
/// There is no DELETE: "POST {id}/delete" sets isActiveStatus to 0 and the row stays in the database.
/// </summary>
[ApiController, Authorize]
public abstract class CrudController<T>(AppDbContext db, FileStore files) : ControllerBase where T : BaseEntity, new()
{
    protected AppDbContext Db => db;

    /// <summary>Roles that may read, next to the Super Admin.</summary>
    protected virtual string[] Readers => Roles.Staff;
    /// <summary>Roles that may add, change and switch off, next to the Super Admin.</summary>
    protected virtual string[] Writers => [Roles.Teacher, Roles.Editor];
    protected abstract string[] SearchIn { get; }
    protected virtual IQueryable<T> Rows => db.Set<T>();

    /// <summary>Extra rules and values for one table. Runs after the normal checks and before saving.</summary>
    protected virtual Task BeforeSave(T record, JsonObject body, bool isNew) => Task.CompletedTask;
    /// <summary>Other records that still need this one. While there are any, it cannot be switched off.</summary>
    protected virtual IEnumerable<(IQueryable<BaseEntity> Rows, string Name)> UsedBy(int id) => [];
    /// <summary>Records that belong to this one and are switched off with it.</summary>
    protected virtual IEnumerable<IQueryable<BaseEntity>> BelongingTo(int id) => [];
    protected virtual Task BeforeDelete(T record) => Task.CompletedTask;

    protected async Task<T> Find(int id) => await Rows.FirstOrDefaultAsync(row => row.Id == id) ?? throw ApiException.NotFound();

    [HttpGet]
    public Task<object> List(int page = 1, int pageSize = 10, string? search = null, string sort = "-createdAt")
    {
        User.Require(Readers);
        var rows = Rows.AsNoTracking();
        foreach (var (name, values) in Request.Query)
        {
            if (name is "page" or "pageSize" or "search" or "sort") continue;
            var wanted = values.Where(value => !string.IsNullOrEmpty(value)).Select(value => value!).ToList();
            if (wanted.Count > 0) rows = rows.Filter(name, wanted);
        }
        return rows.Search(search, SearchIn).Sort(sort).Page(page, pageSize);
    }

    [HttpGet("{id:int}")]
    public async Task<T> Get(int id)
    {
        User.Require(Readers);
        return await Find(id);
    }

    /// <summary>Who added this record and who changed it last.</summary>
    [HttpGet("{id:int}/changes")]
    public async Task<object> Changes(int id)
    {
        User.Require(Readers);
        var record = await Find(id);
        return new { record.CreatedBy, record.CreatedAt, record.UpdatedBy, record.UpdatedAt };
    }

    [HttpPost]
    public virtual async Task<T> Create(JsonObject body)
    {
        User.Require(Writers);
        var record = new T();
        await Save(record, body, isNew: true);
        return record;
    }

    /// <summary>Changes only the values that are sent.</summary>
    [HttpPut("{id:int}")]
    public async Task<T> Update(int id, JsonObject body)
    {
        User.Require(Writers);
        var record = await Find(id);
        await Save(record, body, isNew: false);
        return record;
    }

    /// <summary>Switches a record off: isActiveStatus becomes 0.</summary>
    [HttpPost("{id:int}/delete")]
    public async Task<IActionResult> SwitchOff(int id)
    {
        User.Require(Writers);
        var record = await Find(id);
        await BeforeDelete(record);
        foreach (var (rows, name) in UsedBy(id))
        {
            var count = await rows.CountAsync();
            if (count > 0) throw new ApiException($"This cannot be deleted because {count} {name} still use it. Move or remove them first.", 409);
        }
        record.IsActiveStatus = false;
        foreach (var rows in BelongingTo(id)) foreach (var row in await rows.ToListAsync()) row.IsActiveStatus = false;
        await db.SaveChangesAsync();
        return NoContent();
    }

    private async Task Save(T record, JsonObject body, bool isNew)
    {
        var (copy, sent) = Forms.Fill(record, body, isNew);
        await Forms.Check(copy, sent, db);
        foreach (var property in sent)
        {
            var value = property.GetValue(copy);
            if (property.IsDefined(typeof(PictureAttribute), false)) value = await files.KeepPicture((string)value!, Json.Camel(property.Name));
            property.SetValue(record, value);
        }
        if (isNew) db.Add(record);
        // Saving counts as a change of this record, also when only a linked row (such as the teachers of a class) changed.
        else db.Entry(record).Property(row => row.UpdatedAt).IsModified = true;
        await BeforeSave(record, body, isNew);
        await db.SaveChangesAsync();
    }
}
