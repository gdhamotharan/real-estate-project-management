using PropIntel.Api.Services;
using Xunit;
using static PropIntel.Api.Services.LandRegisterRules;

namespace PropIntel.Api.Tests;

// The land register, the same cases as portal-react/test/landRegister.test.js.
public class LandRegisterRulesTests
{
    private const double Ac = 43560;

    [Fact]
    public void AssemblyCountsEachAcreOnceAndDuplicatesAreFound()
    {
        var parcels = new List<Reg>
        {
            new() { Id = "A", Name = "A", Claimed = 10 * Ac, Status = "Registered", Adjoins = ["B"], Surveys = [new() { Number = "45", Subdivision = "1", Extent = 10 * Ac, Owners = [new("", "Owner 1", "", "", "", 6 * Ac), new("", "Owner 2", "", "", "", 4 * Ac)] }] },
            new() { Id = "B", Name = "B", Claimed = 20 * Ac, Status = "Term sheet", Surveys = [new() { Number = "46", Extent = 20 * Ac, Owners = [new("", "Owner 1", "", "", "", 20 * Ac)] }] },
            new() { Id = "C", Name = "C", Claimed = 5 * Ac, Status = "On hold", Owners = [new("", "Owner 3", "", "", "", 5 * Ac)] },
            new() { Id = "D", Name = "D", Claimed = 7 * Ac, Status = "Dropped" },
        };
        var a = Assembly(parcels);
        Assert.Equal((35 * Ac, 10 * Ac, 5 * Ac, 20 * Ac), ((double)a["total"]!, (double)a["acquired"]!, (double)a["onHold"]!, (double)a["pending"]!));
        Assert.Equal(3, a["ownerCount"]);
        Assert.Equal(30 * Ac, (double)a["largestContiguous"]!);
        var all = new List<Reg> { new() { Id = "X", Name = "X", Village = "V", Coordinates = "13.0,77.0", Surveys = [new() { Number = "45", Subdivision = "1" }] } };
        Assert.Single(Duplicates(new Reg { Id = "N", Village = "V" }, new Svy { Number = "45", Subdivision = "1", Village = "V" }, all, new()));
        Assert.Empty(Duplicates(new Reg { Id = "N", Village = "V" }, new Svy { Number = "45", Subdivision = "2", Village = "V" }, all, new()));
        Assert.Single(Duplicates(new Reg { Id = "N", Coordinates = "13.0005,77.0" }, null, all, new()));
        Assert.Empty(Duplicates(new Reg { Id = "N", Coordinates = "13.0005,77.0" }, null, all, new(WithinMetres: 10)));
    }
}
