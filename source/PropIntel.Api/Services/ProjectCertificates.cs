using System.Globalization;
using System.Text.RegularExpressions;

namespace PropIntel.Api.Services;

/// <summary>
/// What the Encumbrance Certificates of a project say together: where the land is, which years of each survey number
/// they cover and which they miss, and the plots, lands and undivided shares their entries are about.
/// Only read from the certificates; nothing here is a record. The idea is PropDesk's (coverage, property tree).
/// </summary>
public static class ProjectCertificates
{
    public record Gap(string From, string To, int Days);
    public record Coverage(string Survey, string From, string To, int Certificates, List<Gap> Gaps, bool ThirtyYears, string NeededFrom);
    public record Fact(string Name, string Value, int Certificates, int Of, List<string> Others);
    /// <summary>`Kind` is "plot", "land" (a survey or sub-division whose deeds name no plot) or "share" (an undivided share of a plot).</summary>
    public record Found(string Key, string Kind, string Survey, string Subdivision, string Plot, string Flat, int Deeds, string FirstYear, string LastYear,
        string Holder, string Extent, string Type, string Village, string Street, string Sro, string Deed, List<Found> Shares);

    static DateOnly? Day(string iso) => DateOnly.TryParseExact(iso, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d) ? d : null;
    static string Iso(DateOnly d) => d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture);
    static string Key(string s) => Regex.Replace(s ?? "", @"\s+", "").ToUpperInvariant();

    /// <summary>For each survey number searched: the years covered, and the periods no certificate covers, up to today and back 30 years.</summary>
    public static List<Coverage> Covered(IEnumerable<Encumbrance> certificates, string today)
    {
        var now = Day(today)!.Value;
        var needed = now.AddYears(-30);
        var result = new List<Coverage>();
        foreach (var group in certificates.Where(c => Key(c.Survey).Length > 0).GroupBy(c => Key(c.Survey)).OrderBy(g => g.Key, StringComparer.Ordinal))
        {
            var spans = group.Select(c => EcExtraction.Period(c.Period)).Select(p => (From: Day(p.From), To: Day(p.To))).Where(p => p.From is not null && p.To is not null)
                .Select(p => (From: p.From!.Value, To: p.To!.Value)).OrderBy(p => p.From).ToList();
            if (spans.Count == 0) continue;
            var gaps = new List<Gap>();
            void Miss(DateOnly from, DateOnly to) { if (to >= from) gaps.Add(new(Iso(from), Iso(to), to.DayNumber - from.DayNumber + 1)); }
            // A search for title goes back 30 years: what lies before the first certificate, within those years, is missing too.
            if (spans[0].From > needed) Miss(needed, spans[0].From.AddDays(-1));
            var end = spans[0].To;
            foreach (var s in spans.Skip(1))
            {
                if (s.From > end.AddDays(1)) Miss(end.AddDays(1), s.From.AddDays(-1));
                if (s.To > end) end = s.To;
            }
            // A certificate taken some weeks ago is still current; older than that, the time since is a gap.
            if (end < now.AddDays(-30)) Miss(end.AddDays(1), now);
            result.Add(new(group.First().Survey.Trim(), Iso(spans[0].From), Iso(end), group.Count(), gaps, spans[0].From <= needed, Iso(needed)));
        }
        return result;
    }

    /// <summary>Where the land is, as the certificates state it: the value most of them give, and what the others say.</summary>
    public static List<Fact> Facts(IReadOnlyList<Encumbrance> certificates)
    {
        Fact? Of(string name, Func<Encumbrance, IEnumerable<string>> read)
        {
            var stated = certificates.Select(c => read(c).Select(v => v.Trim()).Where(v => v.Length > 0).Distinct().ToList()).Where(v => v.Count > 0).ToList();
            if (stated.Count == 0) return null;
            var counts = stated.SelectMany(v => v).GroupBy(v => v, StringComparer.OrdinalIgnoreCase).OrderByDescending(g => g.Count()).ThenBy(g => g.Key, StringComparer.Ordinal).ToList();
            return new(name, counts[0].Key, counts[0].Count(), certificates.Count, [.. counts.Skip(1).Select(g => g.Key)]);
        }
        return [.. new[]
        {
            Of("Village", c => [c.Village]), Of("Taluk", c => [c.Taluk]), Of("District", c => [c.District]),
            Of("Sub-Registrar Office", c => c.Sro.Split(',')), Of("Survey numbers searched", c => [c.Survey]),
        }.OfType<Fact>()];
    }

    record Line(EcEntry E, string Sro, string Village, Proposal P, string Date);

    // An entry belongs to the sub-division it names; one that names only the survey number, to the survey number.
    static (string Survey, string Subdivision) Where(EcEntry e)
    {
        var all = Regex.Split(e.Survey ?? "", @"[,;&]|\band\b|மற்றும்", RegexOptions.IgnoreCase).Select(Key).Where(s => s.Length > 0).ToList();
        var chosen = all.FirstOrDefault(s => s.Contains('/')) ?? all.FirstOrDefault() ?? "";
        var parts = chosen.Split('/', 2);
        return (parts[0], parts.Length > 1 ? parts[1] : "");
    }

    /// <summary>Whether an entry is about what a key names: a sub-division ("G|60|18"), its land without plots ("L|…"), or a plot ("P|60|18|68", and "S|…" for a share of it).</summary>
    public static bool About(EcEntry e, string key)
    {
        var k = key.Split('|');
        if (k.Length < 3 || Where(e) != (k[1], k[2])) return false;
        var plots = Boundaries.PlotIds(e.Plot);
        return k[0] switch { "G" => true, "L" => plots.Count == 0, "P" or "S" => k.Length > 3 && plots.Contains(k[3]), _ => false };
    }

    /// <summary>The plots, lands and shares the entries are about, by survey number and sub-division. The same entry in two certificates counts once.</summary>
    public static List<Found> Properties(IEnumerable<Encumbrance> certificates)
    {
        var seen = new HashSet<string>();
        var lines = new List<Line>();
        foreach (var c in certificates)
            foreach (var e in c.Entries)
                if (seen.Add(DeedPeople.SameEntry(e)))
                    lines.Add(new(e, c.Sro, e.Village.Length > 0 ? e.Village : c.Village, EcExtraction.Propose(e, c.Sro, ""), EcExtraction.Iso(e.Date)));

        var found = new List<Found>();
        var places = lines.Select(l => (Line: l, At: Where(l.E), Plots: Boundaries.PlotIds(l.E.Plot))).Where(x => x.At.Survey.Length > 0).ToList();
        foreach (var place in places.GroupBy(x => x.At).OrderBy(g => g.Key.Survey, StringComparer.Ordinal).ThenBy(g => g.Key.Subdivision, Natural))
        {
            var (survey, sub) = place.Key;
            var land = place.Where(x => x.Plots.Count == 0).Select(x => x.Line).ToList();
            if (land.Count > 0) found.Add(Node($"L|{survey}|{sub}", "land", survey, sub, "", land, []));
            foreach (var plot in place.SelectMany(x => x.Plots.Select(p => (Plot: p, x.Line))).GroupBy(x => x.Plot).OrderBy(g => g.Key, Natural))
            {
                var own = plot.Select(x => x.Line).ToList();
                var whole = own.Where(l => !EcExtraction.IsShare(l.E)).ToList();
                var shares = Shares(survey, sub, plot.Key, own.Where(l => EcExtraction.IsShare(l.E)).ToList());
                found.Add(Node($"P|{survey}|{sub}|{plot.Key}", "plot", survey, sub, plot.Key, own, shares) with
                {
                    Holder = shares.Count > 0 ? $"{shares.Count} share holders" : Holder(whole.Count > 0 ? whole : own),
                    Extent = Largest(whole.Count > 0 ? whole : own) is { Length: > 0 } area ? area : Measured(own),
                });
            }
        }
        return found;
    }

    static readonly Comparer<string> Natural = Comparer<string>.Create((a, b) =>
    {
        static (int, string) Parts(string s) { var m = Regex.Match(s, @"^\d+"); return (s.Length == 0 ? -1 : m.Success ? int.Parse(m.Value[..Math.Min(m.Value.Length, 8)]) : int.MaxValue, s); }
        var (x, y) = (Parts(a), Parts(b));
        return x.Item1 != y.Item1 ? x.Item1.CompareTo(y.Item1) : string.CompareOrdinal(x.Item2, y.Item2);
    });

    static List<Line> Transfers(IEnumerable<Line> lines) => [.. lines.Where(l => l.P.Target == "title" && l.Date.Length > 0).OrderBy(l => l.Date, StringComparer.Ordinal)];
    static string Holder(List<Line> lines) => Transfers(lines).LastOrDefault() is { } last ? string.Join("; ", last.E.Buyers) : "";
    static string Largest(List<Line> lines) => lines.Select(l => (l.E.Extent, Area: Extents.Parse(l.E.Extent).InSquareFeet ?? 0)).OrderByDescending(x => x.Area).Select(x => x.Extent).FirstOrDefault(x => x.Length > 0) ?? "";

    // Where no extent is printed, the lengths of the sides in the remarks give the size.
    static string Measured(List<Line> lines) =>
        Boundaries.PlotSize(lines.Select(l => ($"{l.E.Extent} {l.E.Remarks}", l.E.Number))) is { } size && size.Ew > 0 && size.Ns > 0
            ? string.Create(CultureInfo.InvariantCulture, $"{size.Ew:0.##} × {size.Ns:0.##} ft") : "";

    static Found Node(string key, string kind, string survey, string sub, string plot, List<Line> lines, List<Found> shares)
    {
        var dated = lines.Where(l => l.Date.Length > 0).OrderBy(l => l.Date, StringComparer.Ordinal).ToList();
        var latest = Transfers(lines).LastOrDefault() ?? dated.LastOrDefault() ?? lines[0];
        var built = Regex.IsMatch(latest.E.PropertyType, "building|house", RegexOptions.IgnoreCase);
        return new(key, kind, survey, sub, plot, "", lines.Select(l => DeedPeople.DocKey(l.E.Number)).Distinct().Count(),
            dated.FirstOrDefault()?.Date[..4] ?? "", dated.LastOrDefault()?.Date[..4] ?? "", Holder(lines), Largest(lines),
            kind == "land" ? "Land" : built ? "Residential · House" : "Vacant land · Plot", latest.Village, latest.E.Street, latest.Sro, latest.E.Number, shares);
    }

    /// <summary>Who holds each undivided share of a plot now: a share sold on passes to its buyer.</summary>
    static List<Found> Shares(string survey, string sub, string plot, List<Line> lines)
    {
        var held = new List<Line>();
        foreach (var t in Transfers(lines))
        {
            held.RemoveAll(h => h.E.Buyers.Any(b => t.E.Sellers.Any(s => SameName.Same(b, s))));
            held.Add(t);
        }
        return [.. held.Select(h => new Found($"S|{survey}|{sub}|{plot}|{DeedPeople.DocKey(h.E.Number)}", "share", survey, sub, plot, h.E.Flat.Split('-')[0].Trim(), 1, h.Date[..4], h.Date[..4],
            string.Join("; ", h.E.Buyers), h.E.Extent, "Residential · Flat", h.Village, h.E.Street, h.Sro, h.E.Number, []))];
    }
}
