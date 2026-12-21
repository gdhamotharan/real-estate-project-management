using System.Text.Json;

namespace PropIntel.Api.Services.Plan;

/// <summary>
/// One workflow: the steps of a project (per property and for the whole project, done and approved on the project page)
/// appear in its plan as activities under "Property verification steps". The step stays the one place where the work is
/// done: its activity cannot be changed in the plan, and follows the step each time the plan is read: owner, dates,
/// started, approved. The mock API has the same rules in server/plan/steps.js.
/// </summary>
public static class PlanSteps
{
    public record Step(string Key, string Title, string PropertyId, int Stage, string Assignee, int Days, string StartOn, string Status, List<string> Checks);
    public record Event(string Step, string Action, string Day);

    private static readonly Dictionary<string, int> Percent = new() { ["Not started"] = 0, ["In progress"] = 30, ["Returned"] = 30, ["On hold"] = 30, ["Waiting outside"] = 50, ["Submitted"] = 80, ["Approved"] = 100 };

    /// <summary>An activity that comes from a step is changed on the project page, not in the plan.</summary>
    public static bool FromStep(Activity? a) => a is not null && a.Tkey is "step" or "steps-root" or "steps-property";

    // A step waits for earlier steps of its own property and of the whole project; a whole-project step waits for all.
    private static bool Related(Step a, Step b) => a.PropertyId.Length == 0 || b.PropertyId.Length == 0 || a.PropertyId == b.PropertyId;

    /// <summary>Brings the plan's step activities in line with the project's steps. Says whether anything changed.</summary>
    public static bool Sync(PlanDoc plan, List<Step> projectSteps, List<Event> log, Func<string, string?> nameOf)
    {
        var steps = projectSteps.OrderBy(s => s.Stage).ToList();
        var before = JsonSerializer.Serialize(new object[] { plan.Activities, plan.Links }, PlanDoc.Json);
        if (steps.Count == 0)
        {
            var none = plan.Activities.Where(FromStep).Select(a => a.Id).ToHashSet();
            if (none.Count == 0) return false;
            plan.Activities.RemoveAll(a => none.Contains(a.Id));
            plan.Links.RemoveAll(l => none.Contains(l.From) || none.Contains(l.To));
            return true;
        }
        Activity Make(Action<Activity> set)
        {
            var a = new Activity { Id = plan.NextId("ACT"), Order = plan.NextOrder(), Workstream = "Property verification" };
            set(a); plan.Activities.Add(a); return a;
        }
        List<string> ParcelsOf(string propertyId) => propertyId.Length == 0 ? [] : [.. plan.Parcels.Where(p => p.PropertyId == propertyId).Select(p => p.Id)];

        var root = plan.Activities.FirstOrDefault(a => a.Tkey == "steps-root")
            ?? Make(a => { a.Name = "Property verification steps"; a.Tkey = "steps-root"; a.Workstream = ""; a.Description = "Done and approved on the project page. Kept here so the schedule includes them."; });

        // A heading for each property, and one for the whole project.
        var headings = new Dictionary<string, Activity>();
        foreach (var g in steps.Select(s => s.PropertyId).Distinct())
        {
            var h = plan.Activities.FirstOrDefault(a => a.Tkey == "steps-property" && a.StepGroup == g) ?? Make(a => { a.Tkey = "steps-property"; a.StepGroup = g; a.Workstream = ""; });
            (h.Parent, h.Name, h.ParcelIds) = (root.Id, g.Length > 0 ? $"Property: {nameOf(g) ?? g}" : "Whole project", ParcelsOf(g));
            headings[g] = h;
        }

        // Each step, as it stands now.
        var keep = new HashSet<string> { root.Id }; foreach (var h in headings.Values) keep.Add(h.Id);
        var byKey = new Dictionary<string, Activity>();
        foreach (var s in steps)
        {
            var own = log.Where(e => e.Step == s.Key).ToList();
            var a = plan.Activities.FirstOrDefault(x => x.Tkey == "step" && x.StepKey == s.Key) ?? Make(x => { x.Tkey = "step"; x.StepKey = s.Key; });
            var started = own.FirstOrDefault(e => e.Action == "Started")?.Day ?? (s.Status != "Not started" ? own.LastOrDefault()?.Day ?? "" : "");
            var approved = s.Status == "Approved" ? own.LastOrDefault(e => e.Action == "Approved")?.Day ?? own.LastOrDefault()?.Day ?? "" : "";
            (a.Parent, a.Name, a.Owner, a.Duration, a.Start, a.ParcelIds) = (headings[s.PropertyId].Id, s.Title, s.Assignee, Math.Max(1, s.Days), s.StartOn, ParcelsOf(s.PropertyId));
            (a.ActualStart, a.ActualFinish, a.Progress) = (started.Length > 0 ? started : approved, approved, Percent.GetValueOrDefault(s.Status));
            (a.StepStatus, a.StepStage, a.PropertyId, a.StepChecks) = (s.Status, s.Stage, s.PropertyId, s.Checks);
            keep.Add(a.Id); byKey[s.Key] = a;
        }
        // Steps that were removed from the project.
        var gone = plan.Activities.Where(a => FromStep(a) && !keep.Contains(a.Id)).Select(a => a.Id).ToHashSet();
        plan.Activities.RemoveAll(a => gone.Contains(a.Id));

        // The order of the steps, as links: each step follows the related steps of the nearest earlier stage.
        var wanted = new List<(string From, string To)>();
        foreach (var s in steps)
        {
            var earlier = steps.Where(x => x.Stage < s.Stage && Related(x, s)).ToList();
            if (earlier.Count == 0) continue;
            var last = earlier.Max(x => x.Stage);
            foreach (var x in earlier.Where(e => e.Stage == last)) wanted.Add((byKey[x.Key].Id, byKey[s.Key].Id));
        }
        plan.Links.RemoveAll(l => (l.FromSteps && !wanted.Contains((l.From, l.To))) || gone.Contains(l.From) || gone.Contains(l.To));
        foreach (var (from, to) in wanted)
            if (!plan.Links.Any(l => l.From == from && l.To == to)) plan.Links.Add(new Link { Id = plan.NextId("LNK"), From = from, To = to, Type = "FS", FromSteps = true });
        return JsonSerializer.Serialize(new object[] { plan.Activities, plan.Links }, PlanDoc.Json) != before;
    }
}
