using PropIntel.Api.Services.Plan;
using Xunit;

namespace PropIntel.Api.Tests;

// One workflow: the project's steps in the plan, as in portal-react/test/plan.test.js.
public class PlanStepsTests
{
    private static PlanSteps.Step S(string key, string title, int stage, string status = "Not started", string property = "", string who = "") => new(key, title, property, stage, who, 5, "", status, []);

    [Fact]
    public void StepsBecomeActivitiesThatFollowThem()
    {
        var plan = new PlanDoc { ProjectId = "P" };
        plan.Parcels.Add(new Parcel { Id = "PCL-1", Name = "A", PropertyId = "PROP-1" });
        var steps = new List<PlanSteps.Step> { S("s1", "Collect documents", 1), S("s2", "Legal check", 2, property: "PROP-1"), S("s3", "Survey", 2) };
        Assert.True(PlanSteps.Sync(plan, steps, [], _ => "Plot 1"));
        Assert.Contains(plan.Activities, a => a.Tkey == "steps-root");
        Assert.Contains(plan.Activities, a => a.Tkey == "steps-property" && a.Name == "Property: Plot 1" && a.ParcelIds.SequenceEqual(["PCL-1"]));
        var s1 = plan.Activities.Single(a => a.StepKey == "s1"); var s2 = plan.Activities.Single(a => a.StepKey == "s2");
        Assert.Contains(plan.Links, l => l.From == s1.Id && l.To == s2.Id && l.FromSteps);
        Assert.False(PlanSteps.Sync(plan, steps, [], _ => "Plot 1"));

        // Started and approved on the project page: the activity follows, keeping its id.
        steps[0] = S("s1", "Collect documents", 1, "Approved", who: "Ravi");
        Assert.True(PlanSteps.Sync(plan, steps, [new("s1", "Started", "2026-12-01"), new("s1", "Approved", "2026-12-05")], _ => "Plot 1"));
        var again = plan.Activities.Single(a => a.StepKey == "s1");
        Assert.Equal(s1.Id, again.Id);
        Assert.Equal(("Ravi", "2026-12-01", "2026-12-05", 100), (again.Owner, again.ActualStart, again.ActualFinish, again.Progress));

        // A step removed from the project leaves the plan, with its links.
        steps.RemoveAt(1);
        PlanSteps.Sync(plan, steps, [], _ => "Plot 1");
        Assert.DoesNotContain(plan.Activities, a => a.StepKey == "s2");
        Assert.DoesNotContain(plan.Links, l => l.To == s2.Id);
        Assert.True(PlanSteps.FromStep(again));
    }
}
