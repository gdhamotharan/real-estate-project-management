using System.Globalization;
using System.Text.RegularExpressions;

namespace PropIntel.Api.Services;

/// <summary>An extent as printed, in its own unit. `Total` is the whole plot when the extent is an undivided share of it.</summary>
public record Extent(double? Value, double? Total, string Unit)
{
    static readonly Dictionary<string, double> SquareFeet = new() { ["sqft"] = 1, ["cents"] = 435.6, ["ground"] = 2400, ["acres"] = 43560, ["sqm"] = 10.7639, ["hectares"] = 107639.104 };
    /// <summary>The extent in square feet, or null when the unit is not known.</summary>
    public double? InSquareFeet => Value is { } v && SquareFeet.TryGetValue(Unit, out var f) ? Math.Round(v * f, 2) : null;
}

/// <summary>
/// Reads the extent of a property from Encumbrance Certificate text: English units, Tamil units printed before the number
/// ("ஏக் 1 செ 46" is 1.46 acres), fractions ("8 1/4 Cents") and undivided shares ("3600 சதுரடியில் 596 சதுரடி").
/// Taken from PropDesk's reader (server/src/extract/ec-parser.js).
/// </summary>
public static partial class Extents
{
    static double N(string s) => double.Parse(s.Replace(",", ""), CultureInfo.InvariantCulture);
    const string Acre = "(?:ஏக்கர்|எக்கர்|ஏக்|எக்)", Cent = "(?:செண்ட்|சென்ட்|செ)", Num = @"(\d+(?:\.\d+)?)";
    static readonly (Regex Pattern, Func<Match, (double, string)> Read)[] Land =
    [
        (new($@"{Acre}\.?\s*{Num}\s*{Cent}\.?\s*{Num}"), m => (N(m.Groups[1].Value) + N(m.Groups[2].Value) / 100, "acres")),
        (new($@"{Acre}\.?\s*{Num}"), m => (N(m.Groups[1].Value), "acres")),
        (new($@"(?:^|\s){Cent}\.?\s*{Num}"), m => (N(m.Groups[1].Value), "cents")),
        (new(@"(?:ஹெக்டேர்|ஹெக்)\.?\s*(\d+)\.(\d{1,2})\.(\d{1,2})(?!\d)"), m => (N(m.Groups[1].Value) + N($"{m.Groups[2].Value}.{m.Groups[3].Value}") / 100, "hectares")),
        (new(@"(?:ஹெக்டேர்|ஹெக்)\.?\s*(\d+(?:\.\d+)?)"), m => (N(m.Groups[1].Value), "hectares")),
        (new(@"(?<!\d\s*)ச\.?\s*அடி\.?\s*(\d[\d,]*(?:\.\d+)?)"), m => (N(m.Groups[1].Value), "sqft")),
        (new(@"\bacres?\.?\s*(\d+(?:\.\d+)?)", RegexOptions.IgnoreCase), m => (N(m.Groups[1].Value), "acres")),
    ];

    static (double Value, string Unit)? LandArea(string raw)
    {
        var t = raw.Normalize(System.Text.NormalizationForm.FormC);
        var at = t.LastIndexOf("க்கு", StringComparison.Ordinal);
        var tail = at >= 0 ? t[(at + 1)..] : t;
        foreach (var part in tail == t ? [t] : new[] { tail, t })
            foreach (var (pattern, read) in Land)
                if (pattern.Match(part) is { Success: true } m && read(m) is var (value, unit) && value > 0) return (Math.Round(value, 4), unit);
        return null;
    }

    public static Extent Parse(string? raw)
    {
        raw ??= "";
        // "1.33 1/3 cents" is 1.3333 cents: the fraction belongs to the last printed decimal place.
        if (DecimalFraction().Match(raw) is { Success: true } df)
        {
            var whole = df.Groups[1].Value;
            var places = whole.Length - whole.IndexOf('.') - 1;
            return new(Math.Round(N(whole) + N(df.Groups[2].Value) / N(df.Groups[3].Value) / Math.Pow(10, places), 4), null, "cents");
        }
        if (Fraction().Match(raw) is { Success: true } fr) return new(N(fr.Groups[1].Value) + N(fr.Groups[2].Value) / N(fr.Groups[3].Value), null, fr.Groups[4].Value.StartsWith('G') ? "ground" : "cents");
        var values = new List<double>();
        var unit = "";
        foreach (Match m in WithUnit().Matches(raw))
        {
            values.Add(N(m.Groups[1].Value));
            var u = m.Groups[2].Value.ToLowerInvariant();
            if (unit.Length == 0) unit = u == "g" ? "ground" : Regex.IsMatch(u, @"met(re|er)|\bmt?$|\.mt?$") ? "sqm" : Regex.IsMatch(u, @"சதுரடி|அடி|sq|square") && !Regex.IsMatch(u, @"மீட்டர்|\bm$") ? "sqft" : Regex.IsMatch(u, "cent|செண்ட்|சென்ட்|செணட்") ? "cents"
                : Regex.IsMatch(u, "ground|கிரவுண்ட்") ? "ground" : Regex.IsMatch(u, "acre|ஏக்கர்") ? "acres" : "sqm";
        }
        if (values.Count == 0)
        {
            if (LandArea(raw) is var (v, u)) return new(v, null, u);
            return Leading().Match(raw) is { Success: true } m ? new(N(m.Groups[1].Value.TrimEnd('.')), null, "unknown") : new(null, null, "");
        }
        // "3600 சதுரடியில் 596 சதுரடி": an undivided share of 596 sq ft in a plot of 3600 sq ft.
        return values.Count >= 2 ? new(values[^1], values[0], unit) : new(values[0], null, unit);
    }

    [GeneratedRegex(@"(\d+)\s+(\d+)/(\d+)\s*(cents?|Cents?|செண்ட்|சென்ட்|செணட்|G\b|[Gg]rounds?)")]
    private static partial Regex Fraction();
    [GeneratedRegex(@"(\d+\.\d+)\s+(\d+)/(\d+)\s*(?:cents?|செண்ட்|சென்ட்|செணட்)", RegexOptions.IgnoreCase)] private static partial Regex DecimalFraction();
    [GeneratedRegex(@"(\d[\d,]*(?:\.\d+)?)\s*(சதுரடி|ச\.?\s*அடி|sq\.?,?\s*ft\.?|square\s*feet|square\s*met(?:re|er)s?|செண்ட்|சென்ட்|செணட்|cents?|grounds?|கிரவுண்ட்|ஏக்கர்|acres?|சதுர மீட்டர்|sq\.?\s*mt?\b|G\b)", RegexOptions.IgnoreCase)] private static partial Regex WithUnit();
    [GeneratedRegex(@"^(\d[\d,.]*)")] private static partial Regex Leading();
}
