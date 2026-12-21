using PropIntel.Api.Data;
using PropIntel.Api.Services;
using Xunit;

namespace PropIntel.Api.Tests;

// Pricing queries as a history, the same cases as portal-react/test/landpage.test.js.
public class LandPageRulesTests
{
    [Fact]
    public void QueriesAreRaisedAndAnsweredAsTheTrackerRecordsThem()
    {
        var r = new PricingRequest { Id = "PRQ-1", Land = "L", ReceivedOn = "2026-11-02" };
        Assert.Equal("Write the question", PricingRules.RaiseQuery(r, "", "A", "2026-11-03"));
        Assert.NotEqual("", PricingRules.RaiseQuery(r, "Q", "A", "2026-11-01"));
        Assert.Equal("", PricingRules.RaiseQuery(r, "Which survey numbers?", "Analyst", "2026-11-04"));
        Assert.Equal(("QUERY", "2026-11-04"), (r.Recommendation, r.RevertOn));
        Assert.Equal("Query", PricingRules.OutcomeOf(r.Recommendation, PricingRules.DefaultMap()));
        Assert.NotEqual("", PricingRules.RaiseQuery(r, "Another", "A", "2026-11-05"));
        Assert.NotEqual("", PricingRules.AnswerQuery(r, "45/2", "Head", "2026-11-03"));
        Assert.Equal("", PricingRules.AnswerQuery(r, "45/2 and 46", "Head", "2026-11-06"));
        Assert.Equal(("", "2026-11-06"), (r.Recommendation, r.QueryReplyOn));
        Assert.Equal("In progress", PricingRules.OutcomeOf(r.Recommendation, PricingRules.DefaultMap()));
        // Pricing shared later: turnaround counts from the answer, as the tracker's formula does.
        r.Recommendation = "PRICING SHARED"; r.RevertOn = "2026-11-10";
        var start = PricingRules.StartOf(r.ReceivedOn, r.QueryReplyOn, r.RevertOn);
        Assert.Equal("2026-11-06", start);
        Assert.Equal(3, PricingRules.TatDays(start, r.RevertOn, new HashSet<string>()));
        Assert.NotEqual("", PricingRules.AnswerQuery(r, "x", "H", "2026-11-11"));
        Assert.Equal("", PricingRules.RaiseQuery(r, "Road width?", "Analyst", "2026-11-11"));
        Assert.Equal([1, 2], PricingRules.QueriesOf(r).Select(q => q.N));
    }
}
