using System.Globalization;
using PropIntel.Api.Data;
using PropIntel.Api.Security;

namespace PropIntel.Api.Services;

/// <summary>One input. Type is text, long, date, number or select.</summary>
public record Field(string Key, string Label, string Type = "text", bool Required = false, string[]? Options = null);

public record AssessmentKind(string Title, string Roles, bool NeedsDocument, Field[] Fields);

/// <summary>What can be recorded, who may record it, and the checks made on survey results.</summary>
public static class Assessments
{
    private const string Valuers = $"{Roles.Administrator},{Roles.Valuer}";
    private const string Surveyors = $"{Roles.Administrator},{Roles.Surveyor}";

    public static readonly Dictionary<string, AssessmentKind> Kinds = new()
    {
        ["Valuation"] = new("Valuations", Valuers, true,
        [
            new("valuer", "Valuer", Required: true),
            new("basis", "Basis of value", "select", true, ["Market value", "Distress sale value", "Guideline value", "Insurance value"]),
            new("method", "Method", "select", true, ["Sales comparison", "Land and building", "Cost", "Income"]),
            new("date", "Inspection date", "date", true),
            new("landArea", "Land area (sq.ft)", "number"),
            new("builtUpArea", "Built-up area (sq.ft)", "number"),
            new("landRate", "Land rate (₹ per sq.ft)", "number"),
            new("buildingValue", "Building value (₹)", "number"),
            new("value", "Value concluded (₹)", "number", true),
            new("condition", "Property condition", "long"),
            new("assumptions", "Assumptions", "long"),
        ]),
        ["Comparable"] = new("Comparable sales", Valuers, false,
        [
            new("location", "Location", Required: true),
            new("type", "Property type"),
            new("date", "Date of sale", "date", true),
            new("area", "Area (sq.ft)", "number", true),
            new("price", "Price (₹)", "number", true),
            new("source", "Source of the figure", Required: true),
            new("adjustment", "Adjustment and reason"),
        ]),
        ["Survey"] = new("Survey results", Surveyors, true,
        [
            new("surveyor", "Surveyor", Required: true),
            new("method", "Method", "select", true, ["Physical measurement", "Total station", "GPS", "Revenue sketch check"]),
            new("date", "Survey date", "date", true),
            new("extent", "Measured extent (sq.ft)", "number", true),
            new("north", "North boundary observed"), new("south", "South boundary observed"),
            new("east", "East boundary observed"), new("west", "West boundary observed"),
            new("encroachment", "Encroachment", "select", true, ["None seen", "Possible", "Confirmed"]),
            new("latitude", "Latitude", "number"), new("longitude", "Longitude", "number"),
            new("notes", "Note", "long"),
        ]),
    };

    public static string? Check(Field f, string value)
    {
        if (value.Length == 0) return f.Required ? "Complete the required fields" : null;
        switch (f.Type)
        {
            case "select":
                return f.Options!.Contains(value) ? null : "Complete the required fields";
            case "date":
                return DateOnly.TryParseExact(value, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var day) && day <= Clock.Today
                    ? null : "Enter the date; it cannot be in the future";
            case "number":
                if (!double.TryParse(value, NumberStyles.Float, CultureInfo.InvariantCulture, out var n) || !double.IsFinite(n)) return "Enter a number";
                if (f.Key == "latitude") return Math.Abs(n) <= 90 ? null : "Enter a number";
                if (f.Key == "longitude") return Math.Abs(n) <= 180 ? null : "Enter a number";
                return n > 0 ? null : "Enter a number above zero";
            default:
                return null;
        }
    }

    public static double? Number(string value) => double.TryParse(value, NumberStyles.Float, CultureInfo.InvariantCulture, out var n) ? n : null;

    /// <summary>Differences a person should look at. The latest survey is compared with the latest transfer that states an extent.</summary>
    public static List<string> SurveyObservations(IEnumerable<TitleInstrument> instruments, IEnumerable<Assessment> assessments)
    {
        var found = new List<string>();
        var survey = assessments.Where(a => a.Kind == "Survey" && a.Status != "Withdrawn").OrderByDescending(a => a.Get("date")).ThenByDescending(a => a.Id).FirstOrDefault();
        if (survey is null) return found;
        var measured = Number(survey.Get("extent"));
        var stated = instruments.Where(i => i.Status != "Withdrawn" && i.Extent is not null).OrderByDescending(i => i.Date).FirstOrDefault();
        // Within one per cent is normal measuring difference.
        if (measured is { } m && stated?.Extent is { } e && Math.Abs(m - e) > e * 0.01)
            found.Add($"Measured extent {m:N0} sq.ft ({survey.Id}) differs from {e:N0} sq.ft stated in {stated.Id}.");
        if (survey.Get("encroachment") is "Possible" or "Confirmed")
            found.Add($"{survey.Id}: encroachment is {survey.Get("encroachment").ToLowerInvariant()}.");
        return found;
    }
}
