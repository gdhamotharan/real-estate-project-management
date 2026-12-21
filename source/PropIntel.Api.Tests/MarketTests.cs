using System.Text.Json;
using PropIntel.Api.Services;
using Xunit;

namespace PropIntel.Api.Tests;

// The market rules without a database: the same cases as portal-react/test/market.test.js, so both backends agree.
public class MarketTests
{
    private static JsonElement J(object o) => JsonSerializer.SerializeToElement(o);

    [Fact]
    public void SurveyFiguresAreWorkedOut()
    {
        var c = new Market.Competitor { LandAcres = 10, TotalUnits = 200, StartOn = "2026-01-01" };
        var s = new Market.Survey { On = "2026-11-01", LaunchedUnits = 100, SoldUnits = 40, EnquiredSize = 1000, QuotedPrice = 8000, NegotiatedPrice = 7600, VariableCharges = 100000, FixedCharges = 50000, Parking = 300000, GstPercent = 5 };
        var m = Market.Measure(c, s);
        Assert.Equal(40, m.SoldPercent);
        Assert.Equal(20, m.Density);
        Assert.Equal(7600000, m.BaseCost);
        Assert.Equal((long)Math.Round(0.05 * (7600000 + 100000 + 300000)), m.Gst);
        Assert.Equal(7600000 + 100000 + 50000 + 300000 + m.Gst, m.AllIn);
        Assert.Equal(5, m.Discount);
        Assert.InRange(m.MonthlySales!.Value, 3.9, 4.1);
    }

    [Fact]
    public void SurveysAreChecked()
    {
        foreach (var bad in new object[] { new { soldUnits = 10, launchedUnits = 5 }, new { quotedPrice = 7000, negotiatedPrice = 7500 }, new { note = "nothing" }, new { quotedPrice = 7000, gstPercent = 40 }, new { quotedPrice = 7000, on = "2999-01-01" }, new { quotedPrice = "lots" } })
            Assert.Null(Market.ReadSurvey(J(bad), "Sur").Survey);
        var (s, _) = Market.ReadSurvey(J(new { quotedPrice = "9000", soldUnits = 3, source = "Phone call" }), "Sur");
        Assert.Equal(9000, s!.QuotedPrice);
        Assert.Equal("Phone call", s.Source);
    }

    [Fact]
    public void CompetitorsAreCheckedAndKeepTheirPlace()
    {
        Assert.Null(Market.ReadCompetitor(J(new { name = "" }), null).Competitor);
        Assert.Null(Market.ReadCompetitor(J(new { name = "X", location = "north" }), null).Competitor);
        Assert.Null(Market.ReadCompetitor(J(new { name = "X", type = "Castle" }), null).Competitor);
        var (c, _) = Market.ReadCompetitor(J(new { name = "Lake View", microMarket = "Hoskote", location = " 13.07 , 77.79 ", totalUnits = "120" }), null);
        Assert.Equal("13.07,77.79", c!.Location);
        Assert.Equal(120, c.TotalUnits);
        // A field visit gives a location only to a project that has none.
        Assert.Equal("13.07,77.79", Market.ReadCompetitor(J(new { location = "12.0,77.0", onlyIfMissing = true }), c).Competitor!.Location);
        Assert.Equal("12.0,77.0", Market.ReadCompetitor(J(new { location = "12.0,77.0" }), c).Competitor!.Location);
        var shown = Market.View(c, [13.08, 77.80]);
        Assert.InRange(shown.DistanceKm!.Value, 0.5, 2);
    }

    [Fact]
    public void CompetitionReportIsAnExcelFileInTheWorkbookLayout()
    {
        var c = new Market.Competitor { Name = "Lake & View <Villas>", Developer = "Acme", MicroMarket = "Hoskote", Type = "Villa", TotalUnits = 120, LandAcres = 15, StartOn = "2025-06-01" };
        c.Surveys.Add(new Market.Survey { On = "2026-12-01", LaunchedUnits = 60, SoldUnits = 30, EnquiredSize = 2400, QuotedPrice = 9000, NegotiatedPrice = 8600, GstPercent = 5, VariableCharges = 100000, FixedCharges = 50000, Parking = 300000, Source = "Site visit", By = "Ravi" });
        var bytes = Xlsx.Workbook(Market.CompetitionReport([(c, 1.6)]));
        using var zip = new System.IO.Compression.ZipArchive(new MemoryStream(bytes));
        string Read(string name) { using var r = new StreamReader(zip.GetEntry(name)!.Open()); return r.ReadToEnd(); }
        Assert.Contains("name=\"HOSKOTE\"", Read("xl/workbook.xml"));
        var sheet = Read("xl/worksheets/sheet1.xml");
        System.Xml.Linq.XDocument.Parse(sheet);
        Assert.Contains("Lake &amp; View &lt;Villas&gt;", sheet);
        Assert.Contains("All inclusive price - (A + B)", sheet);
        Assert.Contains("<v>22142000</v>", sheet);
        Assert.Contains("<v>0.5</v>", sheet);
    }
}
