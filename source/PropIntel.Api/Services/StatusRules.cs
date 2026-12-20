using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>
/// What a property's work says about it. Nobody types a status: it follows from the steps of its projects.
/// The mock API has the same rules in server/status.js.
/// </summary>
public static class StatusRules
{
    public static readonly string[] PropertyStates = ["Not in a project", "Not started", "In progress", "On hold", "Delayed", "Completed"];
    public static readonly string[] StepStates = ["Not started", "In progress", "Waiting outside", "Submitted", "Returned", "On hold", "Approved"];

    /// <summary>Whether an open step is due today or within the next seven days.</summary>
    public static bool DueSoon(string dueOn) => dueOn.Length > 0 && string.CompareOrdinal(dueOn, Clock.Day) >= 0
        && string.CompareOrdinal(dueOn, Clock.Today.AddDays(7).ToString("yyyy-MM-dd")) <= 0;

    /// <summary>Work waiting for an outside office is not late on the person; the office is late instead (StepRules).</summary>
    public static bool Overdue(ProjectStep s, string day) => s.DueOn.Length > 0 && string.CompareOrdinal(s.DueOn, day) < 0 && s.Status is not ("Approved" or "Waiting outside");

    /// <summary>The steps of a project that concern a property: its own, or those of the whole project when it has none of its own.</summary>
    public static List<ProjectStep> StepsFor(Project p, string propertyId)
    {
        var steps = p.Steps.OrderBy(s => s.Stage).ThenBy(s => s.Key, StringComparer.Ordinal).ToList();
        var own = steps.Where(s => s.PropertyId == propertyId).ToList();
        return own.Count > 0 ? own : steps.Where(s => s.PropertyId.Length == 0).ToList();
    }

    /// <summary>`lists` are the steps that concern the property, one list for each project it is in.</summary>
    public static (string Status, string Stage) Of(IEnumerable<List<ProjectStep>> lists, string day)
    {
        var some = lists.Where(l => l.Count > 0).ToList();
        var open = some.Where(l => l.Any(s => s.Status != "Approved")).ToList();
        var steps = open.SelectMany(l => l).ToList();
        var status = some.Count == 0 ? "Not in a project" : open.Count == 0 ? "Completed"
            : steps.Any(s => s.Status == "On hold") ? "On hold" : steps.Any(s => Overdue(s, day)) ? "Delayed"
            : steps.Any(s => s.Status != "Not started") ? "In progress" : "Not started";
        // Where it stands: the open steps of the lowest stage.
        var now = open.SelectMany(l =>
        {
            var left = l.Where(s => s.Status != "Approved").ToList();
            return left.Where(s => s.Stage == left.Min(x => x.Stage)).Select(s => s.Title);
        });
        return (status, string.Join(" / ", now.Distinct()));
    }

    /// <summary>The worst thing that is open. Never "no risk": only what was recorded is known.</summary>
    public static string Risk(IReadOnlyCollection<Observation> observations, bool openFindings, bool recorded) =>
        openFindings || observations.Any(o => o.Severity == "High") ? "High" : observations.Any(o => o.Severity != "Low") ? "Medium" : recorded ? "Nothing open" : "Not assessed";
}
