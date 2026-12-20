using System.Globalization;

namespace PropIntel.Api.Services;

/// <summary>The dates of a step that has a number of working days. The mock API has the same rules in server/schedule.js.</summary>
public static class WorkDays
{
    public const int Most = 250, Soon = 2;
    /// <summary>Off every year, by month and day. Sundays are off too. An organization adds its other holidays.</summary>
    public static readonly (string Day, string Name)[] National = [("01-26", "Republic Day"), ("08-15", "Independence Day"), ("10-02", "Gandhi Jayanti")];

    /// <summary>Why a step is worth a reminder, the most pressing first. A person gets one reminder for a step.</summary>
    public static readonly string[] Notices = ["Waiting for your approval", "Overdue", "The office is late", "Returned to you", "The person no longer holds what is needed", "Due soon", "Nobody is assigned", "No due date: the person has other work then", "Ready to start"];

    private static string Text(DateOnly day) => day.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
    private static DateOnly Date(string day) => DateOnly.ParseExact(day, "yyyy-MM-dd", CultureInfo.InvariantCulture);
    public static bool IsOff(DateOnly day, ICollection<string> holidays) =>
        day.DayOfWeek == DayOfWeek.Sunday || National.Any(h => Text(day).EndsWith(h.Day, StringComparison.Ordinal)) || holidays.Contains(Text(day));

    /// <summary>Work of `days` working days from `day` on. The first working day counts as one.</summary>
    public static (string StartOn, string DueOn) Dates(string day, int days, ICollection<string> holidays)
    {
        var at = Date(day);
        while (IsOff(at, holidays)) at = at.AddDays(1);
        var start = at;
        for (var left = days - 1; left > 0;)
        {
            at = at.AddDays(1);
            if (!IsOff(at, holidays)) left--;
        }
        return (Text(start), Text(at));
    }

    public static bool IsSoon(string dueOn, string day) => dueOn.Length > 0 && string.CompareOrdinal(dueOn, day) >= 0 && string.CompareOrdinal(dueOn, Text(Date(day).AddDays(Soon))) <= 0;
}
