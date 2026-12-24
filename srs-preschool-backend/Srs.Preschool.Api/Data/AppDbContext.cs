using System.Linq.Expressions;
using System.Text.Json;
using Microsoft.EntityFrameworkCore;
using Srs.Preschool.Api.Models;
using Srs.Preschool.Api.Services;

namespace Srs.Preschool.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options, CurrentUser user) : DbContext(options)
{
    public DbSet<SiteValue> SiteValues => Set<SiteValue>();
    public DbSet<ProgramPage> Programs => Set<ProgramPage>();
    public DbSet<ClassRoom> Classes => Set<ClassRoom>();
    public DbSet<ClassTeacher> ClassTeachers => Set<ClassTeacher>();
    public DbSet<SchoolActivity> Activities => Set<SchoolActivity>();
    public DbSet<SpecialEvent> Events => Set<SpecialEvent>();
    public DbSet<Announcement> Announcements => Set<Announcement>();
    public DbSet<StaffMember> Staff => Set<StaffMember>();
    public DbSet<GalleryCategory> GalleryCategories => Set<GalleryCategory>();
    public DbSet<GalleryItem> GalleryItems => Set<GalleryItem>();
    public DbSet<Testimonial> Testimonials => Set<Testimonial>();
    public DbSet<PageSection> Sections => Set<PageSection>();
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Parent> Parents => Set<Parent>();
    public DbSet<Student> Students => Set<Student>();
    public DbSet<Admission> Admissions => Set<Admission>();
    public DbSet<AdmissionStep> AdmissionSteps => Set<AdmissionStep>();
    public DbSet<AdmissionDocument> AdmissionDocuments => Set<AdmissionDocument>();
    public DbSet<ContactMessage> Messages => Set<ContactMessage>();
    public DbSet<Notification> Notifications => Set<Notification>();
    public DbSet<NotificationRead> NotificationReads => Set<NotificationRead>();
    public DbSet<DailyUpdate> DailyUpdates => Set<DailyUpdate>();
    public DbSet<DailyTask> DailyTasks => Set<DailyTask>();
    public DbSet<TaskProgress> TaskProgress => Set<TaskProgress>();
    public DbSet<CalendarEntry> CalendarEntries => Set<CalendarEntry>();
    public DbSet<WordSet> WordSets => Set<WordSet>();
    public DbSet<PlayActivity> PlayActivities => Set<PlayActivity>();
    public DbSet<AttendanceRecord> Attendance => Set<AttendanceRecord>();
    public DbSet<InvestmentRecord> Investments => Set<InvestmentRecord>();

    private const string Active = "[isActiveStatus] = 1";

    protected override void ConfigureConventions(ModelConfigurationBuilder configuration) => configuration.Properties<DateTime>().HavePrecision(3);

    protected override void OnModelCreating(ModelBuilder model)
    {
        // Rules that hold for every table.
        foreach (var type in model.Model.GetEntityTypes().ToList())
        {
            var entity = model.Entity(type.ClrType);
            entity.Property(nameof(BaseEntity.IsActiveStatus)).HasColumnName("isActiveStatus").HasDefaultValue(true).HasSentinel(true);
            entity.Property(nameof(BaseEntity.CreatedAt)).HasDefaultValueSql("SYSUTCDATETIME()");
            // Text without its own limit gets one, so no column grows without end.
            foreach (var property in type.GetProperties().Where(p => p.ClrType == typeof(string) && p.GetMaxLength() is null)) property.SetMaxLength(400);
            // Switched-off records are invisible to every query unless it asks for them.
            var row = Expression.Parameter(type.ClrType);
            entity.HasQueryFilter(Expression.Lambda(Expression.Property(row, nameof(BaseEntity.IsActiveStatus)), row));
        }
        // Nothing is ever deleted, so the database refuses it as well.
        foreach (var key in model.Model.GetEntityTypes().SelectMany(type => type.GetForeignKeys())) key.DeleteBehavior = DeleteBehavior.Restrict;

        model.Entity<Admission>().HasMany(a => a.Timeline).WithOne().HasForeignKey(step => step.AdmissionId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<Admission>().HasMany(a => a.Documents).WithOne().HasForeignKey(document => document.AdmissionId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<Notification>().HasMany(n => n.Reads).WithOne().HasForeignKey(read => read.NotificationId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<AdmissionDocument>().Ignore(document => document.HasFile);
        model.Entity<StaffMember>().Property(person => person.Avatar).HasMaxLength(200)
            .HasConversion(value => value == null ? null : value.Value.GetRawText(), text => text == null ? null : JsonDocument.Parse(text, default).RootElement);

        // A value only has to be unique among the active records, so a removed email or date can be used again.
        model.Entity<SiteValue>().HasIndex(v => new { v.GroupName, v.Name }).IsUnique().HasFilter(Active);
        model.Entity<ProgramPage>().HasIndex(p => p.Slug).IsUnique().HasFilter(Active);
        model.Entity<ClassTeacher>().HasIndex(t => new { t.ClassId, t.StaffId }).IsUnique().HasFilter(Active);
        model.Entity<SpecialEvent>().HasIndex(e => e.Slug).IsUnique().HasFilter(Active);
        model.Entity<SpecialEvent>().HasIndex(e => e.Date);
        model.Entity<Announcement>().HasIndex(a => a.Date);
        model.Entity<Account>().HasIndex(a => a.Email).IsUnique().HasFilter(Active);
        model.Entity<Parent>().HasIndex(p => p.Email).IsUnique().HasFilter(Active);
        model.Entity<Admission>().HasIndex(a => a.Reference).IsUnique();
        model.Entity<Admission>().HasIndex(a => a.Status);
        model.Entity<NotificationRead>().HasIndex(r => new { r.NotificationId, r.ParentId }).IsUnique().HasFilter(Active);
        model.Entity<DailyUpdate>().HasIndex(u => u.Date);
        model.Entity<DailyTask>().HasIndex(t => t.Date);
        model.Entity<CalendarEntry>().HasIndex(c => c.Date);
        model.Entity<TaskProgress>().HasIndex(p => new { p.TaskId, p.StudentId }).IsUnique().HasFilter(Active);
        model.Entity<AttendanceRecord>().HasIndex(a => new { a.Date, a.StudentId }).IsUnique().HasFilter(Active);
        model.Entity<InvestmentRecord>().HasIndex(i => new { i.Week, i.StudentId }).IsUnique().HasFilter(Active);
    }

    /// <summary>Counting wrong passwords is not a change that a person made.</summary>
    private static readonly string[] LoginCounters = [nameof(Account.FailedLogins), nameof(Account.LockedUntil)];

    /// <summary>Writes who made each change, and when.</summary>
    public override Task<int> SaveChangesAsync(CancellationToken cancellation = default)
    {
        foreach (var entry in ChangeTracker.Entries<BaseEntity>().ToList())
        {
            if (entry.State == EntityState.Deleted) throw new InvalidOperationException("Records are never deleted. Set IsActiveStatus to false.");
            if (entry.State == EntityState.Added) entry.Entity.CreatedBy = user.Name;
            if (entry.State != EntityState.Modified || entry.Properties.Where(p => p.IsModified).All(p => LoginCounters.Contains(p.Metadata.Name))) continue;
            if (!entry.Entity.IsActiveStatus && entry.OriginalValues.GetValue<bool>(nameof(BaseEntity.IsActiveStatus))) (entry.Entity.DeletedBy, entry.Entity.DeletedAt) = (user.Name, DateTime.UtcNow);
            else (entry.Entity.UpdatedBy, entry.Entity.UpdatedAt) = (user.Name, DateTime.UtcNow);
        }
        return base.SaveChangesAsync(cancellation);
    }
}
