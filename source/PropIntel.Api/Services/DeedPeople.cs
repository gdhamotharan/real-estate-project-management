using System.Text.RegularExpressions;

namespace PropIntel.Api.Services;

/// <summary>
/// One registered document as the records of a property give it: from an entry of a certificate, or from the ownership register.
/// `Kind` is "transfer", "mortgage", "release" or "other". `Relation` is "mine", "related", "share" or "other", as for extraction.
/// </summary>
public record Deed(string Id, string Doc, string Date, string Type, string Kind, List<string> From, List<string> To, string Value,
    string Survey, string Plot, string Extent, string Boundaries, string Remarks, string Relation, string Source);

/// <summary>Everyone named in the deeds of a property: what part each took, with whom, and when. Spellings of one person are joined.</summary>
public static partial class DeedPeople
{
    /// <summary>What an entry of a certificate is, in the words of the records.</summary>
    public static Deed FromEntry(EcEntry e, string sro, string relation, string source, int n)
    {
        var p = EcExtraction.Propose(e, sro, "");
        var kind = p.Target == "title" ? "transfer" : p.Type == "Mortgage" ? "mortgage" : p.Type == "Release or discharge" ? "release" : "other";
        return new($"{source}#{n}", DocKey(e.Number), EcExtraction.Iso(e.Date), e.Type, kind, [.. e.Sellers], [.. e.Buyers], e.Value,
            e.Survey, e.Plot, e.Extent, e.Boundaries, e.Remarks, relation, source);
    }

    public static string DocKey(string number) => Regex.Replace(number ?? "", @"\s+", "");

    /// <summary>
    /// What makes two entries the same deed about the same property, whichever certificate prints them: the document
    /// number, its date, and the plot, survey number and flat. The office is left out, because certificates name it
    /// differently ("Tambaram Joint 1" and "Tambaram Joint 1, Selaiyur") for one and the same deed.
    /// </summary>
    public static string SameEntry(EcEntry e) => string.Join('|', DocKey(e.Number), EcExtraction.Iso(e.Date), Squash(e.Plot), Squash(e.Survey), Squash(e.Flat));
    static string Squash(string? s) => Regex.Replace(s ?? "", @"\s+", "").ToUpperInvariant();

    /// <summary>Whether a document, as the certificate or the register words it ("Sale", "Conveyance", "Sale deed"), is a sale.</summary>
    public static bool IsSale(string type) => Regex.IsMatch(type ?? "", "sale|conveyance", RegexOptions.IgnoreCase) && !Regex.IsMatch(type ?? "", "settlement|gift|partition|release|exchange|agreement", RegexOptions.IgnoreCase);

    /// <summary>What each side is called, by the kind of document.</summary>
    static (string Giver, string Receiver) Sides(Deed d) => d.Kind switch
    {
        "mortgage" => ("Borrower", "Lender"),
        "release" => ("Lender", "Borrower"),
        // A sale has a seller and a buyer; a settlement, gift or partition only someone who gave and someone who received.
        "transfer" => IsSale(d.Type) ? ("Seller", "Buyer") : ("Gave", "Received"),
        _ => ("Party", "Party"),
    };

    /// <summary>`oneProperty` is false for the deeds of many properties together: then nobody is "the latest buyer".</summary>
    public static object View(IReadOnlyList<Deed> all, string query, bool oneProperty = true)
    {
        var deeds = all.OrderBy(d => d.Date.Length == 0 ? "9999" : d.Date, StringComparer.Ordinal).ThenBy(d => d.Doc, StringComparer.Ordinal).ToList();
        var names = deeds.SelectMany(d => d.From.Concat(d.To)).Where(n => TitleChain.NameKey(n).Length > 0).Distinct().ToList();
        var joined = SameName.Join(names, deeds.Select(d => (IReadOnlyCollection<string>)[.. d.From, .. d.To]));
        string Key(string name) => joined.GetValueOrDefault(name, name);
        // The spelling written most often names the person; on a tie, the longest.
        var spellings = names.GroupBy(Key).ToDictionary(g => g.Key, g => g.ToList());
        var count = deeds.SelectMany(d => d.From.Concat(d.To)).GroupBy(n => n).ToDictionary(g => g.Key, g => g.Count());
        var shown = spellings.ToDictionary(g => g.Key, g => g.Value.OrderByDescending(n => count.GetValueOrDefault(n)).ThenByDescending(n => n.Length).First());
        string Name(string key) => shown.GetValueOrDefault(key, key);

        var transfers = deeds.Where(d => d.Kind == "transfer").ToList();
        var latest = transfers.LastOrDefault(d => d.Relation == "mine") ?? transfers.LastOrDefault();
        var holders = oneProperty ? latest?.To.Select(Key).ToHashSet() ?? [] : [];

        var people = spellings.Keys.Select(key =>
        {
            var gave = deeds.Where(d => d.From.Any(n => Key(n) == key)).ToList();
            var got = deeds.Where(d => d.To.Any(n => Key(n) == key)).ToList();
            var gaveT = gave.Where(d => d.Kind == "transfer").ToList();
            var gotT = got.Where(d => d.Kind == "transfer").ToList();
            var role = holders.Contains(key) ? "Latest buyer"
                : gotT.Count > 0 && gaveT.Count > 0 ? "Passed it on"
                : gotT.Count > 0 ? "Received, not passed on"
                : gaveT.Count > 0 ? "Earlier owner or seller"
                : got.Any(d => d.Kind == "mortgage") || gave.Any(d => d.Kind == "release") ? "Lender"
                : gave.Any(d => d.Kind == "mortgage") || got.Any(d => d.Kind == "release") ? "Borrower" : "Other party";
            var mine = gave.Concat(got).Distinct().ToList();
            var years = mine.Where(d => d.Date.Length >= 4).Select(d => d.Date[..4]).Order(StringComparer.Ordinal).ToList();
            object Line(string name, Deed d) => new { name, doc = d.Doc, date = d.Date, type = d.Type, kind = d.Kind };
            return new
            {
                key, name = Name(key), spellings = spellings[key].Order(StringComparer.Ordinal).ToList(), role,
                gave = gave.Count, received = got.Count, first = years.FirstOrDefault() ?? "", last = years.LastOrDefault() ?? "",
                gotFrom = gotT.SelectMany(d => d.From.Select(n => Line(Name(Key(n)), d))).ToList(),
                passedTo = gaveT.SelectMany(d => d.To.Select(n => Line(Name(Key(n)), d))).ToList(),
                with = mine.SelectMany(d => (d.From.Any(n => Key(n) == key) ? d.From : d.To).Select(Key)).Where(k => k != key).Distinct().Select(Name).ToList(),
                deeds = mine.Select(d => new { id = d.Id, doc = d.Doc, date = d.Date, type = d.Type, kind = d.Kind, side = d.From.Any(n => Key(n) == key) ? Sides(d).Giver : Sides(d).Receiver, source = d.Source }).ToList(),
                order = mine.Count == 0 ? "" : mine.Max(d => d.Date) ?? "",
            };
        })
        // The latest owners first, then everyone else from the latest deed back.
        .OrderBy(p => p.role == "Latest buyer" ? 0 : 1).ThenByDescending(p => p.order, StringComparer.Ordinal).ThenBy(p => p.name, StringComparer.Ordinal).ToList();

        var q = (query ?? "").Trim();
        bool Matches(string key) => q.Length == 0 || spellings[key].Any(n => n.Contains(q, StringComparison.OrdinalIgnoreCase) || SameName.SoundsLike(n, q));
        var found = people.Where(p => Matches(p.key)).ToList();
        var groups = deeds.SelectMany(d => new[] { (Side: "gave", Keys: d.From.Select(Key).Distinct().ToList(), d.Doc), (Side: "received", Keys: d.To.Select(Key).Distinct().ToList(), d.Doc) })
            .Where(g => g.Keys.Count > 1).GroupBy(g => (g.Side, string.Join('|', g.Keys.Order(StringComparer.Ordinal))))
            .Select(g => new { side = g.Key.Side, names = g.First().Keys.Select(Name).ToList(), docs = g.Select(x => x.Doc).Distinct().Count() }).ToList();
        return new
        {
            total = people.Count, transactions = deeds.Count,
            items = found,
            deeds = deeds.Where(d => q.Length == 0 || d.From.Concat(d.To).Select(Key).Any(Matches)).Select(d => new
            {
                id = d.Id, doc = d.Doc, date = d.Date, type = d.Type, kind = d.Kind, relation = d.Relation, source = d.Source, value = d.Value,
                survey = d.Survey, plot = d.Plot, extent = d.Extent,
                from = d.From.Select(Key).Distinct().ToList(), to = d.To.Select(Key).Distinct().ToList(),
                fromNames = d.From.Select(n => Name(Key(n))).Distinct().ToList(), toNames = d.To.Select(n => Name(Key(n))).Distinct().ToList(),
                giver = Sides(d).Giver, receiver = Sides(d).Receiver,
            }).ToList(),
            groups,
        };
    }
}
