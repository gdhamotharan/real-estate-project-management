using System.Globalization;

namespace PropIntel.Api.Services;

/// <summary>
/// The day, the time and the year as they are in India, wherever the server is. Moments are still stored in UTC.
/// The mock API has the same in server/clock.js.
/// </summary>
public static class Clock
{
    private static readonly TimeZoneInfo Zone = TimeZoneInfo.FindSystemTimeZoneById("Asia/Kolkata");

    public static DateTime At(DateTime utc) => TimeZoneInfo.ConvertTimeFromUtc(utc, Zone);
    public static DateTime Now => At(DateTime.UtcNow);
    public static DateOnly Today => DateOnly.FromDateTime(Now);
    /// <summary>Today as it is kept in the records: 2026-12-16.</summary>
    public static string Day => Now.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
}
