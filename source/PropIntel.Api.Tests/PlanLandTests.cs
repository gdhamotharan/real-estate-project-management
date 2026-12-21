using PropIntel.Api.Services.Plan;
using Xunit;

namespace PropIntel.Api.Tests;

// One copy of a parcel: the plan writes "45/2A", the register keeps number and subdivision apart (as landLink.js).
public class PlanLandTests
{
    [Fact]
    public void SurveyNumbersSplitAtTheFirstSlash()
    {
        Assert.Equal(("45", "2A"), PlanLand.Split("45/2A"));
        Assert.Equal(("45", "2A/1"), PlanLand.Split(" 45 / 2A/1 "));
        Assert.Equal(("120", ""), PlanLand.Split("120"));
    }
}
