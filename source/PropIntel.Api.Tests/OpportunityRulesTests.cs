using System.Text.Json;
using PropIntel.Api.Data;
using PropIntel.Api.Services;
using Xunit;

namespace PropIntel.Api.Tests;

// Land opportunities, the same cases as portal-react/test/opportunities.test.js.
public class OpportunityRulesTests
{
    private static JsonElement J(object o) => JsonSerializer.SerializeToElement(o);

    [Fact]
    public void FieldsAreCheckedAndDuplicatesFound()
    {
        Assert.Equal("Name the land", OpportunityRules.Read(J(new { name = "" }), new LandOpportunity()));
        Assert.NotEqual("", OpportunityRules.Read(J(new { name = "X", pinCode = "5601" }), new LandOpportunity()));
        Assert.NotEqual("", OpportunityRules.Read(J(new { name = "X", status = "Bought" }), new LandOpportunity()));
        var o = new LandOpportunity { Id = "A" };
        Assert.Equal("", OpportunityRules.Read(J(new { name = "Sample Land", village = "Hoskote", coordinates = "13.07, 77.79", dealType = "or / jv" }), o));
        Assert.Equal(("13.07,77.79", "OR/JV", "Lead"), (o.Coordinates, o.DealType, o.Status));
        var d = OpportunityRules.Duplicates(o, [new LandOpportunity { Id = "B", Name = "sample-land", Village = "HOSKOTE" }, new LandOpportunity { Id = "C", Name = "Other", Coordinates = "13.0705,77.7905" }, new LandOpportunity { Id = "D", Name = "Far", Coordinates = "13.2,77.9" }]);
        Assert.Equal(["B", "C"], d.Select(x => x.Id));
    }

    [Fact]
    public void DashboardCountsEachLandOnceAtItsStage()
    {
        var d = System.Text.Json.JsonSerializer.SerializeToElement(OpportunityRules.LandByStage([("Lead", 10), ("Lead", 2.5), ("Pricing", null), ("Acquired", 30)]));
        var lead = d.GetProperty("stages").EnumerateArray().First(x => x.GetProperty("status").GetString() == "Lead");
        Assert.Equal(2, lead.GetProperty("lands").GetInt32());
        Assert.Equal(12.5, lead.GetProperty("acres").GetDouble());
        Assert.Equal(4, d.GetProperty("lands").GetInt32());
        Assert.Equal(42.5, d.GetProperty("acres").GetDouble());
        Assert.Equal(1, d.GetProperty("withoutExtent").GetInt32());
    }
}
