using System.ComponentModel.DataAnnotations;
using System.Reflection;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Data;
using Srs.Preschool.Api.Models;

namespace Srs.Preschool.Api.Common;

/// <summary>Reads what the website sent into a record, and checks it.</summary>
public static partial class Forms
{
    [GeneratedRegex(@"^(https?://|/)\S+$")] private static partial Regex Address();
    [GeneratedRegex(@"^[^\s@]+@[^\s@]+\.[^\s@]{2,}$")] public static partial Regex Email();

    /// <summary>
    /// Returns a copy of the record with the sent values filled in, and which properties were sent.
    /// Values that only the server sets are left out.
    /// </summary>
    public static (T Copy, List<PropertyInfo> Sent) Fill<T>(T current, JsonObject body, bool isNew) where T : BaseEntity
    {
        var json = JsonSerializer.SerializeToNode(current, Json.Options)!.AsObject();
        var sent = new List<PropertyInfo>();
        foreach (var property in typeof(T).GetProperties())
        {
            var key = Json.Camel(property.Name);
            if (!property.CanWrite || !body.ContainsKey(key) || property.IsDefined(typeof(JsonIgnoreAttribute)) || property.IsDefined(typeof(ServerSetAttribute)) || (!isNew && property.IsDefined(typeof(CreateOnlyAttribute)))) continue;
            var value = body[key]?.DeepClone();
            if (property.PropertyType == typeof(string)) value = value is null ? "" : value is JsonValue v && v.TryGetValue<string>(out var text) ? text.Trim() : value;
            else if (property.PropertyType == typeof(List<string>)) value ??= new JsonArray();
            json[key] = value;
            sent.Add(property);
        }
        try { return (json.Deserialize<T>(Json.Options)!, sent); }
        catch (JsonException error)
        {
            var field = error.Path?.Split('.', '[').ElementAtOrDefault(1) ?? "";
            throw new ApiException("Please check the form.", 400, new() { [field] = "Please check this." });
        }
    }

    /// <summary>Checks every rule of the record. Throws one problem that names each wrong field.</summary>
    public static async Task Check<T>(T record, IReadOnlyCollection<PropertyInfo> sent, AppDbContext db) where T : BaseEntity
    {
        var problems = new Dictionary<string, string>();
        var table = db.Model.FindEntityType(typeof(T))!;
        foreach (var property in typeof(T).GetProperties().Where(p => !p.IsDefined(typeof(JsonIgnoreAttribute)) && !p.IsDefined(typeof(ServerSetAttribute))))
        {
            var problem = Problem(property, property.GetValue(record), table.FindProperty(property.Name)?.GetMaxLength());
            if (problem is not null) problems[Json.Camel(property.Name)] = problem;
        }
        foreach (var key in table.GetForeignKeys().Where(key => key.Properties.Count == 1))
        {
            var property = key.Properties[0].PropertyInfo!;
            var name = Json.Camel(property.Name);
            if (sent.Contains(property) && !problems.ContainsKey(name) && property.GetValue(record) is { } id && await db.FindAsync(key.PrincipalEntityType.ClrType, id) is null)
                problems[name] = "This is no longer available. Choose another one.";
        }
        if (problems.Count > 0) throw new ApiException(problems.Count == 1 ? problems.Values.First() : "Please check the marked fields.", 400, problems);
    }

    private static string? Problem(PropertyInfo property, object? value, int? longest)
    {
        foreach (var rule in property.GetCustomAttributes<ValidationAttribute>().Where(rule => rule is not MaxLengthAttribute))
        {
            // An optional email or web address may be empty.
            if (rule is EmailAddressAttribute ? Email().IsMatch(value as string ?? "") : rule.IsValid(value)) continue;
            return rule.ErrorMessage ?? (rule is RequiredAttribute ? "Please fill this in." : "Choose one from the list.");
        }
        return value switch
        {
            string text when property.IsDefined(typeof(PictureAttribute)) => null,
            string text when longest is > 0 && text.Length > longest => $"Use at most {longest} characters.",
            string { Length: > 0 } text when property.IsDefined(typeof(WebAddressAttribute)) && !Address().IsMatch(text) => "Enter a full link that starts with https://.",
            DateOnly day when day.Year is < 1950 or > 2100 => "Choose a date.",
            List<string> lines when lines.Count > 200 || lines.Any(line => line is null || line.Length > 1000) => "Use at most 200 lines of 1,000 characters.",
            _ => null
        };
    }
}
