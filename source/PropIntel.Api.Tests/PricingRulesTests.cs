using PropIntel.Api.Services;
using Xunit;

namespace PropIntel.Api.Tests;

// The pricing desk's rules, the same cases as portal-react/test/pricing.test.js.
public class PricingRulesTests
{
    private static readonly HashSet<string> None = [];

    [Fact]
    public void TurnaroundIsWorkingDaysMinusOneWithoutSundaysAndHolidays()
    {
        Assert.Equal(4, PricingRules.TatDays("2026-11-02", "2026-11-06", None));
        Assert.Equal(2, PricingRules.TatDays("2026-11-06", "2026-11-09", None));
        Assert.Equal(1, PricingRules.TatDays("2026-11-06", "2026-11-09", new HashSet<string> { "2026-11-07" }));
        Assert.Equal(0, PricingRules.TatDays("2026-11-06", "2026-11-06", None));
        Assert.Equal(-1, PricingRules.TatDays("2026-11-09", "2026-11-06", None));
        Assert.Null(PricingRules.TatDays("", "2026-11-06", None));
    }

    [Fact]
    public void OutcomeStartAndBucketFollowTheTracker()
    {
        var map = PricingRules.DefaultMap();
        Assert.Equal("Pricing shared", PricingRules.OutcomeOf("Pricfing shared", map));
        Assert.Equal("Pricing shared", PricingRules.OutcomeOf("PRICING VERBALLY SHARED", map));
        Assert.Equal("Query", PricingRules.OutcomeOf("QUERY ", map));
        Assert.Equal("Hold/Delete", PricingRules.OutcomeOf("HOLD/DELETE", map));
        Assert.Equal("In progress", PricingRules.OutcomeOf("", map));
        Assert.Equal("Others", PricingRules.OutcomeOf("OPINION SHARED", map));
        // The organization's mapping decides over the rule.
        Assert.Equal("Pricing shared", PricingRules.OutcomeOf("Opinion shared", new Dictionary<string, string> { ["OPINION SHARED"] = "Pricing shared" }));
        Assert.Equal("2026-11-05", PricingRules.StartOf("2026-11-02", "2026-11-05", "2026-11-10"));
        Assert.Equal("2026-11-02", PricingRules.StartOf("2026-11-02", "2026-11-12", "2026-11-10"));
        Assert.Equal("5 to 7 days", PricingRules.BucketOf("2026-11-02", "2026-11-10", 7));
        Assert.Equal("No request date", PricingRules.BucketOf("", "2026-11-10", null));
        Assert.Equal("", PricingRules.BucketOf("2026-11-02", "", null));
    }
}
