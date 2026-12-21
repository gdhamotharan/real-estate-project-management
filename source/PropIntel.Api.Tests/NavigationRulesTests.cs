using PropIntel.Api.Services;
using Xunit;

namespace PropIntel.Api.Tests;

// Search and My Work rules, the same cases as portal-react/test/navigation.test.js.
public class NavigationRulesTests
{
    [Fact]
    public void SearchMatchesEveryWordAndSurveyNumbersAsWritten()
    {
        Assert.True(SearchRules.Matches("Hoskote East land", "east hoskote"));
        Assert.False(SearchRules.Matches("Hoskote East land", "hoskote west"));
        Assert.True(SearchRules.Matches("45/2 sy Hoskote", "45 / 2"));
        Assert.False(SearchRules.Matches("anything", " "));
        Assert.False(SearchRules.Searchable("a"));
        Assert.Equal("45/2", SearchRules.SurveyLabel("45", "2"));
        Assert.Equal("45", SearchRules.SurveyLabel("45", ""));
    }

    [Fact]
    public void ResultsAreGroupedEightOfEach()
    {
        var hits = Enumerable.Range(1, 10).Select(i => new SearchRules.Hit("Land parcel", $"LP-{i}", "P", "", "/land/x/land")).Append(new("Land opportunity", "OPP-1", "O", "", "/land/OPP-1"));
        var json = System.Text.Json.JsonSerializer.SerializeToElement(SearchRules.Grouped("p", hits), new System.Text.Json.JsonSerializerOptions(System.Text.Json.JsonSerializerDefaults.Web));
        Assert.Equal(11, json.GetProperty("total").GetInt32());
        var groups = json.GetProperty("groups");
        Assert.Equal("Land opportunity", groups[0].GetProperty("type").GetString());
        Assert.Equal(10, groups[1].GetProperty("total").GetInt32());
        Assert.Equal(8, groups[1].GetProperty("items").GetArrayLength());
    }

    [Fact]
    public void PricingRequestsWaitForTheEvaluatorOrTheLandHead()
    {
        Assert.Equal("Record the pricing", PricingRules.WorkStep("In progress", "Priya", "Head", " priya "));
        Assert.Equal("", PricingRules.WorkStep("Query", "Priya", "Head", "Priya"));
        Assert.Equal("Answer the query", PricingRules.WorkStep("Query", "Priya", "Head", "head"));
        Assert.Equal("", PricingRules.WorkStep("Pricing shared", "Priya", "Head", "Priya"));
        Assert.Equal("", PricingRules.WorkStep("In progress", "", "", ""));
    }
}
