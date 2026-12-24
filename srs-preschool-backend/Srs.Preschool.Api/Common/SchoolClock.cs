namespace Srs.Preschool.Api.Common;

/// <summary>Dates in Sri Lankan time (UTC+5:30), whatever the clock of the server says.</summary>
public static class SchoolClock
{
    private static readonly TimeSpan Offset = TimeSpan.FromMinutes(330);
    public static DateOnly Today => DayOf(DateTime.UtcNow);
    public static DateOnly DayOf(DateTime utc) => DateOnly.FromDateTime(utc + Offset);
    public static bool IsWeekend(DateOnly day) => day.DayOfWeek is DayOfWeek.Saturday or DayOfWeek.Sunday;
    /// <summary>Monday of the week that contains the day.</summary>
    public static DateOnly WeekStart(DateOnly day) => day.AddDays(-(((int)day.DayOfWeek + 6) % 7));
}
