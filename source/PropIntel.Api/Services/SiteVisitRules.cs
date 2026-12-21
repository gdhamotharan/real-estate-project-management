using System.Globalization;
using System.Text.Json;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>
/// Site visits of a land, as the land team keeps them in the tracker's visit sheets: a team member is sent to see a
/// land, the visit is marked visited or not visited, and a land can be flagged critical. A visit belongs to a land (it
/// needs no project). Nothing is deleted; every change is kept in the visit's history. Same rules as
/// portal-react/server/siteVisits.js.
/// </summary>
public static class SiteVisitRules
{
    public static readonly string[] States = ["Planned", "Visited", "Not visited", "Cancelled"];
    private static readonly JsonSerializerOptions Web = new(JsonSerializerDefaults.Web);
    public sealed record Event(string At, string By, string Text);
    private static string T(string? v, int max) { var s = (v ?? "").Trim(); return s.Length > max ? s[..max] : s; }
    private static bool RealDay(string d) => DateOnly.TryParseExact(d, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);
    public static List<Event> HistoryOf(SiteVisit v) => JsonSerializer.Deserialize<List<Event>>(string.IsNullOrWhiteSpace(v.History) ? "[]" : v.History, Web) ?? [];
    public static void Add(SiteVisit v, string by, IEnumerable<string> texts) =>
        v.History = JsonSerializer.Serialize(HistoryOf(v).Concat(texts.Select(t => new Event(DateTime.UtcNow.ToString("o"), by, t))).ToList(), Web);

    public sealed record Input(string? Assignee, string? PlannedOn, string? Note, bool? Critical, string? CriticalNote, string? PricingRequestId,
        string? Status, string? VisitedOn, string? Comments, string? Reason, string? As);

    /// <summary>A new visit. Returns an error, or "" with the visit filled in.</summary>
    public static string Assign(SiteVisit v, Input b, string today)
    {
        var (assignee, plannedOn) = (T(b.Assignee, 100), T(b.PlannedOn, 10));
        if (assignee.Length == 0) return "Name the team member who visits";
        if (plannedOn.Length > 0 && !RealDay(plannedOn)) return "Enter the date as year-month-day";
        if (plannedOn.Length > 0 && string.CompareOrdinal(plannedOn, today) < 0) return "A visit cannot be planned in the past; record a visit made earlier as visited";
        (v.Assignee, v.PlannedOn, v.Note, v.Status, v.Critical, v.CriticalNote, v.PricingRequestId) = (assignee, plannedOn, T(b.Note, 1000), "Planned", b.Critical == true, T(b.CriticalNote, 500), T(b.PricingRequestId, 20));
        return "";
    }

    /// <summary>A change: outcome, assignee, date or the critical flag. A visit made or cancelled is not reopened.
    /// Returns an error, or "" with what changed (empty when nothing did).</summary>
    public static string Change(SiteVisit v, Input b, string today, List<string> changed)
    {
        var was = v.Status;
        if (b.Status is not null && b.Status != v.Status)
        {
            var status = T(b.Status, 20);
            if (!States.Contains(status) || status == "Planned") return "Choose visited, not visited or cancelled";
            if (v.Status is "Visited" or "Cancelled") return $"This visit is already {v.Status.ToLowerInvariant()}; plan a new one";
            if (status == "Visited")
            {
                var on = T(b.VisitedOn, 10) is { Length: > 0 } d ? d : today;
                if (!RealDay(on)) return "Enter the date as year-month-day";
                if (string.CompareOrdinal(on, today) > 0) return "A visit cannot be recorded for a later date";
                var comments = T(b.Comments, 2000);
                if (comments.Length == 0) return "Write what was seen on the site";
                (v.VisitedOn, v.Comments) = (on, comments);
            }
            else
            {
                var reason = T(b.Reason, 1000);
                if (reason.Length == 0) return status == "Cancelled" ? "Say why the visit is cancelled" : "Say why the site was not visited";
                v.Reason = reason;
            }
            v.Status = status; changed.Add($"Status: {was} → {status}");
        }
        if (b.Assignee is not null && T(b.Assignee, 100) != v.Assignee)
        {
            if (was is "Visited" or "Cancelled") return "A visit that was made or cancelled keeps its team member";
            if (T(b.Assignee, 100).Length == 0) return "Name the team member who visits";
            v.Assignee = T(b.Assignee, 100); changed.Add($"Assigned to {v.Assignee}");
        }
        if (b.PlannedOn is not null && T(b.PlannedOn, 10) != v.PlannedOn)
        {
            var on = T(b.PlannedOn, 10);
            if (on.Length > 0 && !RealDay(on)) return "Enter the date as year-month-day";
            if (on.Length > 0 && string.CompareOrdinal(on, today) < 0 && v.Status == "Planned") return "A visit cannot be planned in the past";
            v.PlannedOn = on; changed.Add($"Planned for {(on.Length > 0 ? on : "no date")}");
        }
        if (b.Critical is { } critical && critical != v.Critical)
        {
            v.Critical = critical; v.CriticalNote = T(b.CriticalNote, 500);
            if (critical && v.CriticalNote.Length == 0) return "Say why the land is critical";
            changed.Add(critical ? $"Marked critical: {v.CriticalNote}" : "No longer critical");
        }
        return "";
    }

    /// <summary>The visit sheets' rows matched to lands: by land name, and by extent when several lands share it.</summary>
    public static LandOpportunity? Match(string? land, string? extent, IReadOnlyList<LandOpportunity> lands)
    {
        static string Norm(string? s) => System.Text.RegularExpressions.Regex.Replace((s ?? "").ToLowerInvariant(), "[^a-z0-9]+", " ").Trim();
        var same = lands.Where(o => Norm(o.Name) == Norm(land)).ToList();
        if (same.Count <= 1) return same.FirstOrDefault();
        var byExtent = double.TryParse(extent, NumberStyles.Float, CultureInfo.InvariantCulture, out var e) ? same.Where(o => o.ExtentAcres is { } x && Math.Abs(x - e) < 0.01).ToList() : [];
        return byExtent.Count == 1 ? byExtent[0] : null;
    }
}
