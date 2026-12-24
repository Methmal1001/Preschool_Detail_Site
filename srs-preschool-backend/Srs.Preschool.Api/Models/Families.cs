using System.ComponentModel.DataAnnotations;
using System.Text.Json.Serialization;
using Srs.Preschool.Api.Common;

namespace Srs.Preschool.Api.Models;

/// <summary>A login. Parents and staff share this table; Role decides what they can do.</summary>
public class Account : BaseEntity
{
    [Required, MaxLength(120)] public string Name { get; set; } = "";
    [Required, EmailAddress(ErrorMessage = "Enter an email like name@example.com."), CreateOnly, MaxLength(160)] public string Email { get; set; } = "";
    [MaxLength(30)] public string Role { get; set; } = Roles.Teacher;
    [AllowedValues("Active", "Inactive"), MaxLength(20)] public string Status { get; set; } = "Active";
    [ServerSet] public int? ParentId { get; set; }
    [JsonIgnore, MaxLength(200)] public string PasswordHash { get; set; } = "";
    /// <summary>Changes with the password, role or status, which signs out every device.</summary>
    [JsonIgnore, MaxLength(40)] public string SecurityStamp { get; set; } = Guid.NewGuid().ToString("N");
    [JsonIgnore] public int FailedLogins { get; set; }
    [JsonIgnore] public DateTime? LockedUntil { get; set; }
    [JsonIgnore] public Parent? Parent { get; set; }
}

public class Parent : BaseEntity
{
    [Required, MaxLength(120)] public string Name { get; set; } = "";
    [Required, EmailAddress(ErrorMessage = "Enter an email like name@example.com."), CreateOnly, MaxLength(160)] public string Email { get; set; } = "";
    [Required, RegularExpression(@"\+?[\d\s()\-]{9,25}", ErrorMessage = "Enter a phone number with 9 to 15 digits."), MaxLength(30)] public string Phone { get; set; } = "";
    public string Address { get; set; } = "";
    [MaxLength(30)] public string Relationship { get; set; } = "Mother";
    public bool PhotoConsent { get; set; }
    [AllowedValues("Active", "Inactive"), MaxLength(20)] public string Status { get; set; } = "Active";
}

public class Student : BaseEntity
{
    [Required, MaxLength(120)] public string Name { get; set; } = "";
    public DateOnly DateOfBirth { get; set; }
    [Required, MaxLength(30)] public string Gender { get; set; } = "";
    [Range(1, int.MaxValue, ErrorMessage = "Choose a class.")] public int ClassId { get; set; }
    [Range(1, int.MaxValue, ErrorMessage = "Choose a parent.")] public int ParentId { get; set; }
    public DateOnly EnrolledOn { get; set; }
    [Required, RegularExpression(@"\+?[\d\s()\-]{9,25}", ErrorMessage = "Enter a phone number with 9 to 15 digits."), MaxLength(30)] public string EmergencyContact { get; set; } = "";
    [AllowedValues("Active", "Withdrawn"), MaxLength(20)] public string Status { get; set; } = "Active";
    [MaxLength(2000)] public string MedicalNotes { get; set; } = "";
    [JsonIgnore] public ClassRoom? Class { get; set; }
    [JsonIgnore] public Parent? Parent { get; set; }
}

public class Admission : BaseEntity
{
    public static readonly string[] Statuses = ["Pending", "Under Review", "Approved", "Rejected", "Waitlisted"];
    [ServerSet, MaxLength(20)] public string Reference { get; set; } = "";
    [Required, MaxLength(120)] public string ChildName { get; set; } = "";
    public DateOnly DateOfBirth { get; set; }
    [Required, MaxLength(30)] public string Gender { get; set; } = "";
    [Range(1, int.MaxValue, ErrorMessage = "Choose a class.")] public int ProgramId { get; set; }
    public DateOnly StartDate { get; set; }
    [MaxLength(200)] public string PreviousSchool { get; set; } = "";
    [Required, MaxLength(120)] public string GuardianName { get; set; } = "";
    [Required, MaxLength(30)] public string Relationship { get; set; } = "";
    [Required, EmailAddress(ErrorMessage = "Enter an email like name@example.com."), MaxLength(160)] public string Email { get; set; } = "";
    [Required, RegularExpression(@"\+?[\d\s()\-]{9,25}", ErrorMessage = "Enter a phone number with 9 to 15 digits."), MaxLength(30)] public string Phone { get; set; } = "";
    [Required] public string Address { get; set; } = "";
    [Required, MaxLength(120)] public string EmergencyName { get; set; } = "";
    [Required, RegularExpression(@"\+?[\d\s()\-]{9,25}", ErrorMessage = "Enter a phone number with 9 to 15 digits."), MaxLength(30)] public string EmergencyPhone { get; set; } = "";
    [Required, MaxLength(80)] public string EmergencyRelationship { get; set; } = "";
    [MaxLength(1000)] public string Allergies { get; set; } = "";
    [MaxLength(2000)] public string MedicalNotes { get; set; } = "";
    public bool PhotoConsent { get; set; }
    [ServerSet, MaxLength(20)] public string Status { get; set; } = "Pending";
    [ServerSet] public int? ParentId { get; set; }
    [ServerSet] public int? StudentId { get; set; }
    /// <summary>When the family was told about the current status.</summary>
    public DateTime? ToldAt { get; set; }
    [ServerSet] public List<AdmissionStep> Timeline { get; set; } = [];
    [ServerSet] public List<AdmissionDocument> Documents { get; set; } = [];
    [JsonIgnore] public ProgramPage? Program { get; set; }
    [JsonIgnore] public Parent? Parent { get; set; }
    [JsonIgnore] public Student? Student { get; set; }
}

/// <summary>One step in the history of an application.</summary>
public class AdmissionStep : BaseEntity
{
    [JsonIgnore] public int AdmissionId { get; set; }
    [MaxLength(20)] public string Status { get; set; } = "";
    [MaxLength(1000)] public string Note { get; set; } = "";
    public DateTime At { get; set; } = DateTime.UtcNow;
}

/// <summary>A file sent with an application. Files are private: only staff who review applications can open them.</summary>
public class AdmissionDocument : BaseEntity
{
    [JsonIgnore] public int AdmissionId { get; set; }
    [MaxLength(200)] public string Name { get; set; } = "";
    public long Size { get; set; }
    [MaxLength(60)] public string ContentType { get; set; } = "";
    /// <summary>Name on disk. Empty for sample records that have no real file.</summary>
    [JsonIgnore, MaxLength(80)] public string StoredName { get; set; } = "";
    public bool HasFile => StoredName.Length > 0;
}

public class ContactMessage : BaseEntity
{
    [CreateOnly, Required, MaxLength(120)] public string Name { get; set; } = "";
    [CreateOnly, Required, EmailAddress(ErrorMessage = "Enter an email like name@example.com."), MaxLength(160)] public string Email { get; set; } = "";
    [CreateOnly, MaxLength(30)] public string Phone { get; set; } = "";
    [CreateOnly, Required, MaxLength(200)] public string Subject { get; set; } = "";
    [CreateOnly, Required, MaxLength(4000)] public string Message { get; set; } = "";
    [AllowedValues("New", "Read", "Replied"), MaxLength(20)] public string Status { get; set; } = "New";
    [MaxLength(4000)] public string Reply { get; set; } = "";
    [ServerSet] public int? ParentId { get; set; }
    [JsonIgnore] public Parent? Parent { get; set; }
}

/// <summary>A message in the parents' notification list. Without a parent it goes to everyone.</summary>
public class Notification : BaseEntity
{
    [Required, MaxLength(200)] public string Title { get; set; } = "";
    [Required, MaxLength(2000)] public string Body { get; set; } = "";
    [AllowedValues("General", "Admission", "Event", "Gallery"), MaxLength(20)] public string Type { get; set; } = "General";
    public int? ParentId { get; set; }
    [JsonIgnore] public Parent? Parent { get; set; }
    [JsonIgnore] public List<NotificationRead> Reads { get; set; } = [];
}

public class NotificationRead : BaseEntity
{
    public int NotificationId { get; set; }
    public int ParentId { get; set; }
    public Parent? Parent { get; set; }
}
