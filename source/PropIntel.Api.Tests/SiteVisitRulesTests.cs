using PropIntel.Api.Data;
using PropIntel.Api.Services;
using Xunit;

namespace PropIntel.Api.Tests;

// Site visits, the same cases as portal-react/test/sitevisits.test.js.
public class SiteVisitRulesTests
{
    private static SiteVisitRules.Input In(string? assignee = null, string? plannedOn = null, string? status = null, string? visitedOn = null, string? comments = null, string? reason = null, bool? critical = null, string? criticalNote = null) =>
        new(assignee, plannedOn, null, critical, criticalNote, null, status, visitedOn, comments, reason, null);
    private const string Today = "2026-12-21";

    [Fact]
    public void AVisitIsAssignedThenVisitedAndNotReopened()
    {
        var v = new SiteVisit();
        Assert.Equal("Name the team member who visits", SiteVisitRules.Assign(v, In(), Today));
        Assert.NotEqual("", SiteVisitRules.Assign(new SiteVisit(), In("Naresh", "2026-12-01"), Today));
        Assert.Equal("", SiteVisitRules.Assign(v, In("Naresh", "2026-12-23"), Today));
        Assert.Equal("Planned", v.Status);
        Assert.Equal("Write what was seen on the site", SiteVisitRules.Change(v, In(status: "Visited"), Today, []));
        Assert.Equal("Say why the site was not visited", SiteVisitRules.Change(v, In(status: "Not visited"), Today, []));
        Assert.Equal("", SiteVisitRules.Change(v, In(status: "Not visited", reason: "Owner not available"), Today, []));
        var changed = new List<string>();
        Assert.Equal("", SiteVisitRules.Change(v, In(status: "Visited", comments: "30 ft road, open land"), Today, changed));
        Assert.Equal(Today, v.VisitedOn);
        Assert.Equal(["Status: Not visited → Visited"], changed);
        Assert.NotEqual("", SiteVisitRules.Change(v, In(status: "Not visited", reason: "x"), Today, []));
        Assert.Equal("Say why the land is critical", SiteVisitRules.Change(v, In(critical: true), Today, []));
    }

    [Fact]
    public void TrackerRowsMatchLandsByNameThenExtent()
    {
        var lands = new List<LandOpportunity> { new() { Id = "A", Name = "Kogilu", ExtentAcres = 5 }, new() { Id = "B", Name = "Bagalur", ExtentAcres = 11 }, new() { Id = "C", Name = "Bagalur", ExtentAcres = 4 } };
        Assert.Equal("A", SiteVisitRules.Match("kogilu ", null, lands)?.Id);
        Assert.Equal("C", SiteVisitRules.Match("Bagalur", "4", lands)?.Id);
        Assert.Null(SiteVisitRules.Match("Bagalur", "7", lands));
        Assert.Null(SiteVisitRules.Match("Nowhere", null, lands));
    }
}
