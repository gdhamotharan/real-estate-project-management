using System.Text;
using System.Text.RegularExpressions;
using UglyToad.PdfPig;

namespace PropIntel.Api.Services;

public record EcEntry(int Serial, string Number, string Date, string Type, IReadOnlyList<string> Sellers, IReadOnlyList<string> Buyers,
    string Value, string Previous, string PropertyType, string Village, string Street, string Survey, string Plot, string Flat, string Building, string Extent,
    string Boundaries = "", string Remarks = "");

/// <summary>`Declared` is the number of entries the certificate says it holds; null if it does not say.</summary>
public record Encumbrance(bool Certificate, string Sro, string Village, string District, string Taluk, string Survey, string Period, IReadOnlyList<EcEntry> Entries, int? Declared = null);

/// <summary>A piece of text on a page; Y is measured from the foot.</summary>
public record Piece(string Text, double X, double Y, double Width);

/// <summary>
/// Reads a Tamil Nadu Encumbrance Certificate downloaded from TNREGINET (a PDF with real text, not a scan).
/// The certificate is a table, so text is placed by its position. The mock API has the same reader in server/ec.js.
/// </summary>
public static partial class EcReader
{
    const double Right = 405;

    public static Encumbrance Read(byte[] content)
    {
        using var document = PdfDocument.Open(content);
        return Read(document.GetPages().Take(300).Select(page =>
        {
            // Letters that touch make a piece. A space inside a phrase stays, so the phrase is not split where it
            // nears the next column; a space at its end adds no width, so it does not reach into that column.
            var pieces = new List<Piece>();
            var pen = (X: 0d, Y: 0d);
            var space = false;
            foreach (var letter in page.Letters)
            {
                double x = letter.StartBaseLine.X, y = letter.StartBaseLine.Y, end = letter.EndBaseLine.X;
                var touches = pieces.Count > 0 && Math.Abs(pen.Y - y) < 1 && Math.Abs(x - pen.X) <= 0.5;
                if (string.IsNullOrWhiteSpace(letter.Value))
                {
                    space = touches;
                    if (touches) pen = (end, y);
                    continue;
                }
                if (touches)
                    pieces[^1] = pieces[^1] with { Text = pieces[^1].Text + (space ? " " : "") + letter.Value, Width = end - pieces[^1].X };
                else pieces.Add(new Piece(letter.Value, x, y, end - x));
                pen = (end, y);
                space = false;
            }
            return pieces;
        }).ToList());
    }

    public static Encumbrance Read(IReadOnlyList<List<Piece>> pages)
    {
        var drawn = pages.Any(p => p.Any(i => DrawnOrder().IsMatch(i.Text)));
        var lines = Lines(pages);
        // Join touching pieces into words first, so that a word stays whole in one column,
        // and put each word into reading order before anything is taken from it.
        for (var n = 0; n < lines.Count; n++)
        {
            var words = new List<Piece>();
            foreach (var i in lines[n])
            {
                // A list of parties ("1. …") stays apart from the cell before it, even where they touch.
                if (words.Count > 0 && words[^1] is var last && i.X - (last.X + last.Width) <= 1.5 && !i.Text.StartsWith("1.", StringComparison.Ordinal))
                    words[^1] = last with { Text = last.Text + i.Text, Width = i.X + i.Width - last.X };
                else words.Add(i);
            }
            lines[n] = words.Select(w => w with { Text = drawn ? TamilOrder(w.Text) : w.Text.Normalize(NormalizationForm.FormC) }).ToList();
        }

        // Each entry's header ends at its "Consideration Value" row; walk up from there to find where it starts.
        var starts = new List<(int Top, int Values)>();
        for (var at = 0; at < lines.Count; at++)
        {
            if (!IsValueRow(lines[at])) continue;
            var top = at;
            while (top > 0 && !IsValueRow(lines[top - 1]) && CouldBeHeader(lines[top - 1])) top--;
            while (top < at && !StartsHeader(lines[top])) top++;
            if (top < at) starts.Add((top, at));
        }
        var entries = starts.Select((s, n) =>
            Entry(lines[s.Top..s.Values], lines[s.Values..(n + 1 < starts.Count ? starts[n + 1].Top : lines.Count)])).OfType<EcEntry>().ToList();

        // The first page says where the certificate was searched.
        var head = string.Join('\n', lines.Take(starts.Count > 0 ? starts[0].Top : lines.Count).Select(Join));
        string After(string label) => Regex.Match(head, label + @"[^:\n]*:\s*([^\n]*?)(?=\s+(?:Date|Survey Details|Revenue Taluk)\b|\n|$)").Groups[1].Value.Trim();
        // A report made from certificates also says "encumbrance"; a certificate has its title and a search period.
        return new(head.Contains("Certificate of Encumbrance", StringComparison.OrdinalIgnoreCase) || (head.Contains("Encumbrance", StringComparison.OrdinalIgnoreCase) && head.Contains("Search Period", StringComparison.OrdinalIgnoreCase)), After(@"S\.R\.O"), After("Registration Village"),
            After("Revenue District"), After("Revenue Taluk"), After("Survey Details"),
            Regex.Match(head, @"Search Period[^:\n]*:\s*([^\n]+)").Groups[1].Value.Trim(), entries,
            Regex.Match(string.Join('\n', lines.Select(Join)), @"Number of Entries[^:\n]*:\s*(\d+)") is { Success: true } d ? int.Parse(d.Groups[1].Value) : null);
    }

    public static string TamilOrder(string text) =>
        AuSign().Replace(PreSign().Replace(text, "$2$1"), "$1ௌ").Normalize(NormalizationForm.FormC);

    static List<List<Piece>> Lines(IReadOnlyList<List<Piece>> pages)
    {
        var lines = new List<List<Piece>>();
        foreach (var pieces in pages)
        {
            var page = new List<(double Y, List<Piece> Items)>();
            // The page number at the foot is left out.
            foreach (var i in pieces.Where(i => !string.IsNullOrWhiteSpace(i.Text) && i.Y > 30))
            {
                var line = page.FirstOrDefault(l => Math.Abs(l.Y - i.Y) < 3);
                if (line.Items is null) page.Add(line = (i.Y, []));
                line.Items.Add(i);
            }
            lines.AddRange(page.OrderByDescending(l => l.Y).Select(l => l.Items.OrderBy(i => i.X).ToList()));
        }
        return lines;
    }

    static string Join(IEnumerable<Piece> items)
    {
        var text = new StringBuilder();
        double? end = null;
        foreach (var i in items)
        {
            if (end is { } e && i.X - e > 1.5) text.Append(' ');
            text.Append(i.Text);
            end = i.X + i.Width;
        }
        return Spaces().Replace(text.ToString(), " ").Trim();
    }

    static string Column(double x) =>
        x < 100 ? "serial" : x < 240 ? "number" : x < 328 ? "dates" : x < 405 ? "nature" : x < 535 ? "sellers" : x < 655 ? "buyers" : "volume";

    static string InColumn(List<Piece> line, string name) => Join(line.Where(i => Column(i.X) == name));

    /// <summary>The two columns of the lower part. A piece that runs across the middle stays where it starts.</summary>
    static string[] Sides(List<Piece> line)
    {
        var parts = new List<List<Piece>>();
        double end = -99;
        foreach (var i in line)
        {
            if (parts.Count == 0 || i.X - end > 12 || (i.X >= Right + 4 && parts[^1][0].X < Right && i.X - end > 3)) parts.Add([]);
            parts[^1].Add(i);
            end = i.X + i.Width;
        }
        string Side(bool right) => string.Join(' ', parts.Where(p => p[0].X >= Right == right).Select(Join));
        return [Side(false), Side(true)];
    }

    static bool IsValueRow(List<Piece> line) => Join(line).StartsWith("Consideration Value", StringComparison.Ordinal);

    static bool CouldBeHeader(List<Piece> line) => InColumn(line, "number") is var n && (n.Length == 0 || WholeNumber().IsMatch(n));

    static bool StartsHeader(List<Piece> line) =>
        Serial().IsMatch(InColumn(line, "serial")) || StartsWithDate().IsMatch(InColumn(line, "dates")) ||
        InColumn(line, "sellers").StartsWith("1.", StringComparison.Ordinal) || InColumn(line, "buyers").StartsWith("1.", StringComparison.Ordinal);

    /// <summary>"Board (principal) Person (agent)" is the board; a name marked only as agent is not a party.</summary>
    static List<string> Parties(string text) => PartyNumber().Split(text).Select(p =>
    {
        var mark = Principal().Match(p);
        var name = mark.Success ? p[..mark.Index] : Agent().IsMatch(p) ? "" : p;
        // Older certificates put the party's number after the name: "லக்ஷ்மி 1".
        return Regex.Replace(Spaces().Replace(TrailingDash().Replace(name, ""), " ").Trim(), @"\s+\d{1,2}$", "");
    }).Where(p => p.Length > 0).ToList();

    /// <summary>Values that follow "Label/…:" in one column. The first of each label counts.</summary>
    static Dictionary<string, string> Values(string text)
    {
        var found = new Dictionary<string, string>();
        var pieces = Labels().Split(text);
        for (var i = 1; i < pieces.Length; i += 2)
        {
            var colon = pieces[i + 1].IndexOf(':');
            if (colon >= 0) found.TryAdd(pieces[i], pieces[i + 1][(colon + 1)..].Trim());
        }
        return found;
    }

    static EcEntry? Entry(List<List<Piece>> header, List<List<Piece>> body)
    {
        string All(string name) => string.Join(' ', header.Select(l => InColumn(l, name)).Where(t => t.Length > 0));
        var number = Spaces().Replace(DocumentNumber().Match(All("number")).Value, "");
        if (number.Length == 0) return null;
        var sides = body.Select(Sides).ToList();
        var left = Values(string.Join(' ', sides.Select(s => s[0]).Where(t => t.Length > 0)));
        var right = Values(string.Join(' ', sides.Select(s => s[1]).Where(t => t.Length > 0)));
        string L(string label) => left.GetValueOrDefault(label, "");
        string R(string label) => right.GetValueOrDefault(label, "");
        string Either(params string[] labels) => labels.SelectMany(l => new[] { L(l), R(l) }).FirstOrDefault(x => x.Length > 0 && x != "-") is { } v ? Spaces().Replace(v, " ").Trim() : "";

        var under = body.Count > 1 ? body[1] : [];
        var previous = Slash().Replace(InColumn(under, "buyers"), "/");
        var ofExtent = ExtentSplit().Split(R("Survey No-Extent/"));
        var place = L("Village & Street/").Split(',').Select(s => s.Trim()).ToArray();
        int.TryParse(Digits().Match(All("serial")).Value, out var serial);
        return new EcEntry(
            serial, number,
            Date().Matches(All("dates")).LastOrDefault()?.Value ?? "",
            Spaces().Replace(All("nature").Replace("Metro/UA", ""), " ").Trim(),
            Parties(All("sellers")), Parties(All("buyers")),
            Money().Match(Join(under.Where(i => i.X < 330))).Value.Replace("ரூ", "Rs"),
            OnlyMarks().Replace(previous, ""),
            L("Property Type/"),
            place[0], string.Join(", ", place.Skip(1)),
            TrailingComma().Replace(R("Survey No./") is { Length: > 0 } s ? s : ofExtent[0], ""),
            NoPlot().Replace(R("Plot No./"), ""),
            R("Flat No./"), L("Building Name/"),
            R("Property Extent/") is { Length: > 0 } e ? e : ofExtent.Length > 1 ? ofExtent[1] : "",
            // The neighbours and roads on each side, and the remarks, where the sizes of a plot are often written.
            Either("எல்லை விபரங்கள்", "Boundary Details"),
            Spaces().Replace(string.Join(" ", new[] { Either("Schedule Remarks/"), Either("Document Remarks/") }.Where(x => x.Length > 0)), " "));
    }

    [GeneratedRegex("(^|[^க-ஹ])[ெேை]")] private static partial Regex DrawnOrder();
    [GeneratedRegex("([ெேை])([க-ஹ])")] private static partial Regex PreSign();
    [GeneratedRegex("([க-ஹ])ெள(?![ா-்])")] private static partial Regex AuSign();
    [GeneratedRegex(@"\s+")] private static partial Regex Spaces();
    [GeneratedRegex(@"^\d{1,7}\s*/\s*(19|20)\d\d$")] private static partial Regex WholeNumber();
    [GeneratedRegex(@"\d{1,7}\s*/\s*(19|20)\d\d")] private static partial Regex DocumentNumber();
    [GeneratedRegex(@"^\d{1,4}$")] private static partial Regex Serial();
    [GeneratedRegex(@"\d+")] private static partial Regex Digits();
    [GeneratedRegex(@"^\d\d-\w{3}-\d{4}")] private static partial Regex StartsWithDate();
    [GeneratedRegex(@"\d\d-\w{3}-\d{4}")] private static partial Regex Date();
    [GeneratedRegex(@"(?:^|\s)\d{1,2}\.\s*")] private static partial Regex PartyNumber();
    [GeneratedRegex(@"\(\s*மு\s*த[^)]*\)")] private static partial Regex Principal();
    [GeneratedRegex(@"\(\s*மு\s*க[^)]*\)")] private static partial Regex Agent();
    [GeneratedRegex(@"\s+-$")] private static partial Regex TrailingDash();
    [GeneratedRegex(@"(Property Type/|Property Extent/|Survey No-Extent/|Survey No\./|Village & Street/|New Door No\./|Old Door No\./|Door No\./|Plot No\./|Flat No\./|Floor No\./|Building Name/|Boundary Details|எல்லை விபரங்கள்|Schedule Remarks/|Schedule \w+ Details|Document Remarks/)")]
    private static partial Regex Labels();
    [GeneratedRegex(@"\s*/\s*")] private static partial Regex Slash();
    [GeneratedRegex(@"^[/-]+$")] private static partial Regex OnlyMarks();
    [GeneratedRegex(@"\s+-\s+")] private static partial Regex ExtentSplit();
    [GeneratedRegex(@"(Rs|ரூ)\.\s*[\d,]+")] private static partial Regex Money();
    [GeneratedRegex(@"[\s,]+$")] private static partial Regex TrailingComma();
    [GeneratedRegex(@"^[.\s-]+$")] private static partial Regex NoPlot();
}
