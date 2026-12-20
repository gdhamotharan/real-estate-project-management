using System.Text.Json;
using System.Text.Json.Nodes;
using PropIntel.Api.Services.Plan;
using Xunit;

namespace PropIntel.Api.Tests;

// The plan engine without a database: the same cases as portal-react/test/plan.test.js, so both backends agree.
public class PlanEngineTests
{
    private const double Ac = PlanLists.Acre;
    private static Activity A(string id, int days, bool milestone = false) => new() { Id = id, Duration = days, Milestone = milestone, Name = id };

    [Fact]
    public void CriticalPathGivesDatesFloatsAndTheChain()
    {
        var acts = new List<Activity> { A("a", 5), A("b", 3), A("c", 2), A("m", 0, true) };
        var links = new List<Link> { new() { From = "a", To = "c" }, new() { From = "b", To = "c" }, new() { From = "c", To = "m" } };
        var s = Cpm.Schedule(acts, links, "2027-01-04", "2027-01-04", [], []);
        Assert.Equal("2027-01-04", s.Rows["a"].Start);
        Assert.Equal("2027-01-08", s.Rows["a"].Finish);
        // Sunday the 10th is off: c starts on Saturday the 9th.
        Assert.Equal("2027-01-09", s.Rows["c"].Start);
        Assert.Equal(2, s.Rows["b"].TotalFloat);
        Assert.Equal(["a", "c", "m"], s.Critical);
        Assert.Equal(s.Rows["c"].Finish, s.Rows["m"].Finish);
    }

    [Fact]
    public void LoopsAreFound()
    {
        Assert.NotNull(Cpm.FindLoop(["a", "b", "c"], [("a", "b"), ("b", "c"), ("c", "a")]));
        Assert.Null(Cpm.FindLoop(["a", "b", "c"], [("a", "b"), ("b", "c")]));
        Assert.Equal("The links between activities form a loop", Cpm.Schedule([A("a", 1), A("b", 1)], [new() { From = "a", To = "b" }, new() { From = "b", To = "a" }], "", "2027-01-04", [], []).Error);
    }

    [Fact]
    public void BoundaryAreaAndOverlap()
    {
        var square = new List<double[]> { new[] { 13.2786, 77.7117 }, new[] { 13.2786, 77.71262 }, new[] { 13.27950, 77.71262 }, new[] { 13.27950, 77.7117 } };
        Assert.InRange(PlanExtra.Area(square), 107639 * 0.98, 107639 * 1.02);
        Assert.True(PlanExtra.Overlap(square, square.Select(p => new[] { p[0] + 0.0004, p[1] + 0.0004 }).ToList()));
        Assert.False(PlanExtra.Overlap(square, square.Select(p => new[] { p[0] + 0.01, p[1] }).ToList()));
        Assert.Null(PlanExtra.ReadBoundary("13.27, 77.71\n13.28, 77.71").Points);
    }

    [Fact]
    public void ApprovalRoutesGoStepByStepWithDelegationAndNeverTheAuthor()
    {
        var plan = new PlanDoc
        {
            Routes = new() { ["changes"] = [new() { Name = "Legal", Role = "Advocate" }, new() { Name = "Sponsor", Person = "Fin" }] },
            Delegations = [new() { From = "Fin", To = "Sur" }],
        };
        var roles = new Dictionary<string, List<string>> { ["Lex"] = ["Advocate"], ["Fin"] = ["Other worker"], ["Sur"] = ["Surveyor"] };
        Assert.False(PlanExtra.Decider(plan, "changes", 0, "Pia", [], false, true, "Pia", "2027-01-04", roles).Ok);
        Assert.False(PlanExtra.Decider(plan, "changes", 0, "Sur", ["Surveyor"], false, false, "Pia", "2027-01-04", roles).Ok);
        var first = PlanExtra.Decider(plan, "changes", 0, "Lex", ["Advocate"], false, false, "Pia", "2027-01-04", roles);
        Assert.True(first.Ok); Assert.False(first.Last);
        var second = PlanExtra.Decider(plan, "changes", 1, "Sur", ["Surveyor"], false, false, "Pia", "2027-01-04", roles);
        Assert.True(second.Ok); Assert.True(second.Last); Assert.Contains("for Fin", second.Label);
        // With no route, only the project manager decides.
        Assert.True(PlanExtra.Decider(new PlanDoc(), "changes", 0, "Pia", [], false, true, "Lex", "2027-01-04", roles).Ok);
        Assert.False(PlanExtra.Decider(new PlanDoc(), "changes", 0, "Lex", ["Advocate"], false, false, "Pia", "2027-01-04", roles).Ok);
    }

    [Fact]
    public void EachStateOfTheLandIsCountedOnItsOwnFact()
    {
        var plan = new PlanDoc { Charter = new Charter { TargetExtent = 100 * Ac } };
        plan.Parcels.Add(new Parcel
        {
            Id = "P1", Name = "A", Claimed = 30 * Ac, Technical = "Feasible",
            Surveys = [new Survey { Number = "45", Extent = 18 * Ac, Legal = "Cleared" }, new Survey { Number = "46", Extent = 12 * Ac, Legal = "In review" }],
            Owners = [new Owner { Name = "O", Extent = 30 * Ac, Commercial = "Agreed", AgreementOn = "2026-12-01", Agreement = 1, RegisteredOn = "2026-12-10" }],
        });
        var t = PlanMeasures.Land(plan);
        Assert.Equal(30 * Ac, t.Contracted); Assert.Equal(30 * Ac, t.Registered); Assert.Equal(18 * Ac, t.Cleared);
        // Registered, but one survey number is not cleared: not ready for development.
        Assert.Equal(0, t.Ready);
        Assert.Equal(70 * Ac, t.Remaining);
    }

    [Fact]
    public void LeaveLowersCapacity()
    {
        var plan = new PlanDoc();
        plan.List("allocations").Add(new JsonObject { ["person"] = "Sur", ["percent"] = 80, ["from"] = "2027-01-01", ["to"] = "2027-03-01" });
        plan.List("leave").Add(new JsonObject { ["person"] = "Sur", ["from"] = "2027-01-04", ["to"] = "2027-01-09" });
        var load = PlanMeasures.Workload([("P", "Project", plan)], "2027-01-04", 2);
        var row = load.Rows.Single();
        Assert.Equal(0, row.Weeks[0].Capacity);
        Assert.Equal(1, row.Over);
    }

    [Fact]
    public void RegisterItemsAreChecked()
    {
        var known = new PlanLists.Known(["Lex"], [], [], [], "2027-01-04");
        var bad = JsonDocument.Parse("""{"title":"x","category":"Litigation","owner":"Nobody","probability":3,"impact":3}""").RootElement;
        Assert.Contains("choose a person", PlanLists.ReadItem("risks", bad, known, true).Error);
        var good = JsonDocument.Parse("""{"title":"x","category":"Litigation","owner":"Lex","probability":4,"impact":5}""").RootElement;
        var (item, error) = PlanLists.ReadItem("risks", good, known, true);
        Assert.Equal("", error);
        Assert.Equal(20, PlanMeasures.ScoreOf(item!));
        Assert.Equal("High", PlanMeasures.BandOf(PlanMeasures.ScoreOf(item!)));
    }
}
