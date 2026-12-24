using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;
using Srs.Preschool.Api.Common;

namespace Srs.Preschool.Api.Models;

// ClassId is NULL (0 on the website) when something is for both classes.

public class DailyUpdate : BaseEntity
{
    [Required, MaxLength(200)] public string Title { get; set; } = "";
    public DateOnly Date { get; set; }
    [JsonConverter(typeof(ZeroMeansNoneConverter))] public int? ClassId { get; set; }
    [Required, MaxLength(4000)] public string Body { get; set; } = "";
    [Picture] public string Image { get; set; } = "";
    [JsonIgnore] public ClassRoom? Class { get; set; }
}

public class DailyTask : BaseEntity
{
    [Required, MaxLength(200)] public string Title { get; set; } = "";
    [MaxLength(200)] public string TitleSi { get; set; } = "";
    public DateOnly Date { get; set; }
    [JsonConverter(typeof(ZeroMeansNoneConverter))] public int? ClassId { get; set; }
    /// <summary>What opens when the child taps the task: "word-3", "play-7" or nothing.</summary>
    [RegularExpression(@"((word|play)-\d+)?", ErrorMessage = "Choose something from the list."), MaxLength(30)] public string Link { get; set; } = "";
    public bool Published { get; set; }
    [JsonIgnore] public ClassRoom? Class { get; set; }
}

/// <summary>A child finished a task.</summary>
public class TaskProgress : BaseEntity
{
    public int TaskId { get; set; }
    public int StudentId { get; set; }
    public DailyTask? Task { get; set; }
    public Student? Student { get; set; }
}

public class CalendarEntry : BaseEntity
{
    [Required, MaxLength(200)] public string Title { get; set; } = "";
    public DateOnly Date { get; set; }
    [AllowedValues("Class activity", "Holiday", "Reminder", "Meeting"), MaxLength(30)] public string Type { get; set; } = "Class activity";
    [JsonConverter(typeof(ZeroMeansNoneConverter))] public int? ClassId { get; set; }
    [MaxLength(2000)] public string Note { get; set; } = "";
    public bool Published { get; set; }
    [JsonIgnore] public ClassRoom? Class { get; set; }
}

public class WordSet : BaseEntity
{
    [Required, MaxLength(120)] public string Title { get; set; } = "";
    [MaxLength(120)] public string TitleSi { get; set; } = "";
    [JsonConverter(typeof(ZeroMeansNoneConverter))] public int? ClassId { get; set; }
    [MaxLength(20)] public string Color { get; set; } = "sky";
    /// <summary>One word per line: English | Sinhala | emoji.</summary>
    public List<string> Words { get; set; } = [];
    public int Order { get; set; } = 10;
    public bool Published { get; set; }
    [JsonIgnore] public ClassRoom? Class { get; set; }
}

public class PlayActivity : BaseEntity
{
    [Required, MaxLength(120)] public string Title { get; set; } = "";
    [MaxLength(120)] public string TitleSi { get; set; } = "";
    [AllowedValues("Colouring", "Drawing", "Tracing", "Counting", "Story", "Video"), MaxLength(20)] public string Type { get; set; } = "Colouring";
    [JsonConverter(typeof(ZeroMeansNoneConverter))] public int? ClassId { get; set; }
    [MaxLength(20)] public string Color { get; set; } = "sky";
    public int Order { get; set; } = 10;
    public List<string> Items { get; set; } = [];
    [Picture] public string Image { get; set; } = "";
    [WebAddress, MaxLength(500)] public string VideoUrl { get; set; } = "";
    public bool Published { get; set; }
    [JsonIgnore] public ClassRoom? Class { get; set; }
}

public class AttendanceRecord : BaseEntity
{
    public static readonly string[] Statuses = ["Present", "Late", "Absent"];
    public DateOnly Date { get; set; }
    public int ClassId { get; set; }
    public int StudentId { get; set; }
    [MaxLength(20)] public string Status { get; set; } = "";
    [MaxLength(120)] public string Note { get; set; } = "";
    [JsonIgnore] public ClassRoom? Class { get; set; }
    [JsonIgnore] public Student? Student { get; set; }
}

/// <summary>Money a child brought in one week. Week is the Monday. Entered by hand; there is no online payment.</summary>
public class InvestmentRecord : BaseEntity
{
    public DateOnly Week { get; set; }
    public int ClassId { get; set; }
    public int StudentId { get; set; }
    [Column(TypeName = "decimal(10,2)")] public decimal Amount { get; set; }
    [MaxLength(120)] public string Note { get; set; } = "";
    [JsonIgnore] public ClassRoom? Class { get; set; }
    [JsonIgnore] public Student? Student { get; set; }
}
