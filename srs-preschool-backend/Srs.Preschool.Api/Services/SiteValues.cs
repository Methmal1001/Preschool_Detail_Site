using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Common;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;

namespace Srs.Preschool.Api.Services;

/// <summary>School settings and website text. Both are lists of names with a value.</summary>
public class SiteValues(AppDbContext db)
{
    public async Task<JsonObject> Read(string group)
    {
        var rows = await db.SiteValues.AsNoTracking().Where(v => v.GroupName == group).OrderBy(v => v.Id).ToListAsync();
        return new(rows.Select(row => KeyValuePair.Create(row.Name, JsonNode.Parse(row.Value))));
    }

    public async Task<bool> Flag(string name) => await db.SiteValues.AnyAsync(v => v.GroupName == SiteValue.Settings && v.Name == name && v.Value == "true");

    /// <summary>Changes the sent values. A value keeps its kind: text stays text, a list stays a list.</summary>
    public async Task<JsonObject> Write(string group, JsonObject changes, Func<string, string, string?> problemWith)
    {
        var problems = new Dictionary<string, string>();
        foreach (var row in await db.SiteValues.Where(v => v.GroupName == group).ToListAsync())
        {
            if (!changes.TryGetPropertyValue(row.Name, out var sent)) continue;
            var kind = JsonDocument.Parse(row.Value).RootElement.ValueKind;
            if (kind == JsonValueKind.String) sent = JsonValue.Create((sent as JsonValue)?.TryGetValue<string>(out var text) == true ? text.Trim() : "");
            else if (kind == JsonValueKind.Number && int.TryParse(sent?.ToString(), out var number)) sent = JsonValue.Create(number);
            var same = sent?.GetValueKind() == kind || (kind is JsonValueKind.True or JsonValueKind.False && sent?.GetValueKind() is JsonValueKind.True or JsonValueKind.False);
            if (same && sent is JsonArray lines) same = lines.All(line => line?.GetValueKind() == JsonValueKind.String);
            var value = sent?.ToJsonString(Json.Options) ?? "null";
            var problem = !same ? "Please check this." : value.Length > 20_000 ? "This text is too long." : problemWith(row.Name, sent is JsonValue ? sent.ToString() : "");
            if (problem is null) { if (row.Value != value) row.Value = value; }
            else problems[row.Name] = problem;
        }
        if (problems.Count > 0) throw new ApiException("Please check the marked fields.", 400, problems);
        await db.SaveChangesAsync();
        return await Read(group);
    }
}
