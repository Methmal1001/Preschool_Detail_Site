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
}
