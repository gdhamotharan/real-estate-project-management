namespace PropIntel.Api.Services;

/// <summary>
/// The deeds about a property or a plot, oldest first, as its certificates print them: who gave and who received, the
/// earlier deed each names as its source and whether that deed is in the certificates too, in how many certificates the
/// entry appears, and for a mortgage whether a release of it is found. Read only; the idea is PropDesk's History.
/// </summary>
public static class DeedHistory
{
    public record Source(string Doc, bool Found);
    public record Line(string Key, string Date, string Doc, string Type, string Kind, string Office, List<string> From, List<string> To, string Giver, string Receiver,
        string Plot, string Survey, string Extent, string Value, List<Source> CameFrom, int Certificates, string Discharge, string Note, string Relation);

    /// <summary>`chosen` says, for each distinct entry, how it relates to what is asked about; null leaves it out.</summary>
    public static List<Line> Build(IEnumerable<Encumbrance> certificates, Func<IReadOnlyList<EcEntry>, IReadOnlyList<string?>> chosen)
    {
        var seen = new Dictionary<string, (EcEntry E, string Sro, int Count)>();
        var order = new List<string>();
        foreach (var c in certificates)
            foreach (var e in c.Entries)
            {
                var key = DeedPeople.SameEntry(e);
                if (seen.TryGetValue(key, out var had)) seen[key] = had with { Count = had.Count + 1 };
                else { seen[key] = (e, c.Sro, 1); order.Add(key); }
            }
        var all = order.Select(k => seen[k]).ToList();
        // Every document number printed in any certificate: a deed named as the source is "found" when it is among them.
        var known = all.SelectMany(x => EcExtraction.DocNumbers(x.E.Number)).ToHashSet();
        // A release names the mortgage it ends as the deed before.
        var released = all.Select(x => (x.E, Deed: DeedPeople.FromEntry(x.E, x.Sro, "", "", 0))).Where(x => x.Deed.Kind == "release")
            .SelectMany(x => EcExtraction.DocNumbers(x.E.Previous).Select(d => (Doc: d, By: $"{DeedPeople.DocKey(x.E.Number)} · {x.Deed.Date}")))
            .GroupBy(x => x.Doc).ToDictionary(g => g.Key, g => g.First().By);
        var relations = chosen([.. all.Select(x => x.E)]);
        var lines = new List<Line>();
        for (var i = 0; i < all.Count; i++)
        {
            if (relations[i] is not { } relation) continue;
            var (e, sro, count) = all[i];
            var deed = DeedPeople.FromEntry(e, sro, relation, "", i);
            var own = EcExtraction.DocNumbers(e.Number).FirstOrDefault() ?? "";
            var (giver, receiver) = deed.Kind switch { "mortgage" => ("Borrower", "Lender"), "release" => ("Lender", "Borrower"), "transfer" => DeedPeople.IsSale(deed.Type) ? ("Seller", "Buyer") : ("Gave", "Received"), _ => ("Party", "Party") };
            lines.Add(new(order[i], deed.Date, deed.Doc, EcExtraction.Propose(e, sro, "").Type is { Length: > 0 } type ? type : e.Type, deed.Kind, sro, deed.From, deed.To, giver, receiver,
                e.Plot, e.Survey, e.Extent, e.Value, [.. EcExtraction.DocNumbers(e.Previous).Where(d => d != own).Distinct().Select(d => new Source(d, known.Contains(d)))], count,
                deed.Kind != "mortgage" ? "" : released.TryGetValue(own, out var by) ? by : "none", e.Remarks, relation));
        }
        return [.. lines.OrderBy(l => l.Date.Length == 0 ? "9999" : l.Date, StringComparer.Ordinal).ThenBy(l => l.Doc, StringComparer.Ordinal)];
    }
}
