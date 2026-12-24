using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;
using System.Text.Json.Serialization;
using Srs.Preschool.Api.Common;

namespace Srs.Preschool.Api.Models;

/// <summary>One school setting or one piece of website text. Value is JSON.</summary>
public class SiteValue : BaseEntity
{
    public const string Settings = "settings", Content = "content";
    [MaxLength(20)] public string GroupName { get; set; } = "";
    [MaxLength(60)] public string Name { get; set; } = "";
    [MaxLength(int.MaxValue)] public string Value { get; set; } = "null";
}

/// <summary>A class page on the website, such as "Baby Class".</summary>
public class ProgramPage : BaseEntity
{
    [ServerSet, MaxLength(160)] public string Slug { get; set; } = "";
    [Required, MaxLength(120)] public string Title { get; set; } = "";
    [Required, MaxLength(60)] public string AgeGroup { get; set; } = "";
    [AllowedValues("Open", "Limited", "Waitlist", "Closed"), MaxLength(20)] public string Admission { get; set; } = "Open";
    [MaxLength(20)] public string Color { get; set; } = "sky";
    public int Order { get; set; } = 10;
    [Required] public string ClassInfo { get; set; } = "";
    [Required, MaxLength(4000)] public string Description { get; set; } = "";
    public List<string> Objectives { get; set; } = [];
    public List<string> Activities { get; set; } = [];
    public List<string> Facilities { get; set; } = [];
    [Required, Picture] public string Image { get; set; } = "";
    public bool Published { get; set; }
}

/// <summary>A real class with children in it.</summary>
public class ClassRoom : BaseEntity
{
    [Required, MaxLength(120)] public string Name { get; set; } = "";
    [Required, Range(1, int.MaxValue, ErrorMessage = "Choose a class page.")] public int ProgramId { get; set; }
    /// <summary>The teachers of this class. Taking one away switches that link off; the row stays.</summary>
    [NotMapped, MinLength(1, ErrorMessage = "Choose at least one teacher.")]
    public List<int> TeacherIds
    {
        get => Teachers.Where(link => link.IsActiveStatus).Select(link => link.StaffId).ToList();
        set
        {
            var wanted = (value ?? []).Distinct().ToList();
            foreach (var link in Teachers.Where(link => link.IsActiveStatus && !wanted.Contains(link.StaffId))) link.IsActiveStatus = false;
            foreach (var id in wanted.Except(TeacherIds).ToList()) Teachers.Add(new() { StaffId = id });
        }
    }
    [Range(1, 500, ErrorMessage = "Enter a number above 0.")] public int Capacity { get; set; } = 15;
    [Required, MaxLength(80)] public string Room { get; set; } = "";
    [Required, MaxLength(80)] public string Schedule { get; set; } = "";
    public bool Published { get; set; }
    [JsonIgnore] public ProgramPage? Program { get; set; }
    [JsonIgnore] public List<ClassTeacher> Teachers { get; set; } = [];
}

/// <summary>One teacher of one class.</summary>
public class ClassTeacher : BaseEntity
{
    public int ClassId { get; set; }
    public int StaffId { get; set; }
    public ClassRoom? Class { get; set; }
    public StaffMember? Staff { get; set; }
}

public class SchoolActivity : BaseEntity
{
    [Required, MaxLength(120)] public string Title { get; set; } = "";
    [Required, MaxLength(40)] public string Category { get; set; } = "";
    [Required, MaxLength(60)] public string AgeGroup { get; set; } = "";
    [Required, MaxLength(60)] public string Frequency { get; set; } = "";
    [MaxLength(20)] public string Color { get; set; } = "sky";
    [Required] public string Summary { get; set; } = "";
    [Required, MaxLength(4000)] public string Description { get; set; } = "";
    [Required, Picture] public string Image { get; set; } = "";
    public bool Published { get; set; }
}

public class SpecialEvent : BaseEntity
{
    [ServerSet, MaxLength(160)] public string Slug { get; set; } = "";
    [Required, MaxLength(160)] public string Title { get; set; } = "";
    public DateOnly Date { get; set; }
    [Required, MaxLength(40)] public string Category { get; set; } = "";
    [Required, RegularExpression(@"\d{2}:\d{2}", ErrorMessage = "Choose a time."), MaxLength(5)] public string StartTime { get; set; } = "";
    [RegularExpression(@"\d{2}:\d{2}", ErrorMessage = "Choose a time."), MaxLength(5)] public string EndTime { get; set; } = "";
    [Required, MaxLength(160)] public string Location { get; set; } = "";
    [Required, MaxLength(4000)] public string Description { get; set; } = "";
    [Required, Picture] public string Image { get; set; } = "";
    public bool Published { get; set; }
}

public class Announcement : BaseEntity
{
    [Required, MaxLength(200)] public string Title { get; set; } = "";
    [AllowedValues("Important", "Holiday", "General"), MaxLength(20)] public string Category { get; set; } = "General";
    public DateOnly Date { get; set; }
    [Required, MaxLength(4000)] public string Body { get; set; } = "";
    public bool Pinned { get; set; }
    public bool Published { get; set; }
}

public class StaffMember : BaseEntity
{
    [Required, MaxLength(120)] public string Name { get; set; } = "";
    [Required, MaxLength(120)] public string Designation { get; set; } = "";
    [Required, MaxLength(200)] public string Qualification { get; set; } = "";
    [Range(0, 80, ErrorMessage = "Enter 0 or more.")] public int Experience { get; set; }
    [AllowedValues("Teaching", "Support"), MaxLength(20)] public string Department { get; set; } = "Teaching";
    [Required, MaxLength(2000)] public string Bio { get; set; } = "";
    [Picture] public string Photo { get; set; } = "";
    /// <summary>How to draw the portrait when there is no photograph.</summary>
    [ServerSet] public JsonElement? Avatar { get; set; }
    public bool Published { get; set; }
}

public class GalleryCategory : BaseEntity
{
    [Required, MaxLength(80)] public string Name { get; set; } = "";
}

public class GalleryItem : BaseEntity
{
    [Required, MaxLength(160)] public string Title { get; set; } = "";
    [Required, Range(1, int.MaxValue, ErrorMessage = "Choose a category.")] public int CategoryId { get; set; }
    [AllowedValues("image", "video"), MaxLength(10)] public string Type { get; set; } = "image";
    [WebAddress, MaxLength(500)] public string VideoUrl { get; set; } = "";
    [Required, Picture] public string Image { get; set; } = "";
    public bool ConsentConfirmed { get; set; }
    public bool Published { get; set; }
    [JsonIgnore] public GalleryCategory? Category { get; set; }
}

public class Testimonial : BaseEntity
{
    [Required, MaxLength(120)] public string ParentName { get; set; } = "";
    [MaxLength(80)] public string ChildClass { get; set; } = "";
    public bool ClassConsent { get; set; }
    [Range(1, 5, ErrorMessage = "Choose 1 to 5 stars.")] public int Rating { get; set; } = 5;
    [Required, MaxLength(2000)] public string Review { get; set; } = "";
    [Picture] public string Photo { get; set; } = "";
    [AllowedValues("Pending", "Approved", "Rejected"), MaxLength(20)] public string Status { get; set; } = "Pending";
}

/// <summary>A section of the main home page, the parents' home, or both.</summary>
public class PageSection : BaseEntity
{
    public const string Site = "Main home page", Parents = "Parents’ home", Both = "Both";
    /// <summary>Set for the ready-made sections of the website, which can be hidden but not deleted.</summary>
    [ServerSet, MaxLength(20)] public string Builtin { get; set; } = "";
    [Required, MaxLength(160)] public string Title { get; set; } = "";
    [AllowedValues("Cards", "Picture and text", "Photos", "Video", "Play activities", "Notice", "Ready-made"), MaxLength(30)] public string Kind { get; set; } = "Cards";
    [AllowedValues(Site, Parents, Both), MaxLength(30)] public string ShowOn { get; set; } = Site;
    [JsonConverter(typeof(ZeroMeansNoneConverter))] public int? ClassId { get; set; }
    [MaxLength(4000)] public string Text { get; set; } = "";
    public List<string> Items { get; set; } = [];
    [Picture] public string Image { get; set; } = "";
    [JsonConverter(typeof(ZeroMeansNoneConverter))] public int? CategoryId { get; set; }
    [MaxLength(30)] public string PlayType { get; set; } = "All types";
    [WebAddress, MaxLength(500)] public string VideoUrl { get; set; } = "";
    [MaxLength(20)] public string Color { get; set; } = "sky";
    [MaxLength(60)] public string ButtonPage { get; set; } = "none";
    [MaxLength(80)] public string ButtonLabel { get; set; } = "";
    [WebAddress, MaxLength(500)] public string ButtonUrl { get; set; } = "";
    [ServerSet] public int Order { get; set; }
    public bool Published { get; set; }
    [JsonIgnore] public ClassRoom? Class { get; set; }
    [JsonIgnore] public GalleryCategory? Category { get; set; }
}
