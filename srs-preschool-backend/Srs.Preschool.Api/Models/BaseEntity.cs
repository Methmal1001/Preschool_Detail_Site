using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Srs.Preschool.Api.Common;

namespace Srs.Preschool.Api.Models;

/// <summary>Every table has these columns. Records are never deleted: isActiveStatus becomes 0 instead.</summary>
public abstract class BaseEntity
{
    [ServerSet] public int Id { get; set; }
    [JsonIgnore] public bool IsActiveStatus { get; set; } = true;
    [ServerSet] public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    [ServerSet] public DateTime? UpdatedAt { get; set; }

    // Names of the people who made each change. Filled in by AppDbContext, and never part of a normal answer,
    // so visitors cannot see them. Staff read them at "GET {id}/changes".
    [JsonIgnore, MaxLength(120)] public string? CreatedBy { get; set; }
    [JsonIgnore, MaxLength(120)] public string? UpdatedBy { get; set; }
    [JsonIgnore, MaxLength(120)] public string? DeletedBy { get; set; }
    [JsonIgnore] public DateTime? DeletedAt { get; set; }
}
