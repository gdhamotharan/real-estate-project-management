using System.Globalization;
using System.Text.RegularExpressions;

namespace PropIntel.Api.Services;

/// <summary>
/// A schematic layout of plots from the boundaries printed in the certificates ("north 20 ft road, south Plot 74, east Plot 52").
/// Rows of plots come from east and west neighbours; rows are stacked by north and south neighbours. Statements that do not fit
/// are reported, never hidden. Taken from PropDesk (server/src/domain/layout.js), without the correction of misprinted numbers.
/// </summary>
public static partial class Layout
{
    sealed class Node
    {
        public string Key = "", Group = "", Plot = "", Extent = "", Holder = "", HolderDate = "";
        public bool Has, Stated;
        public HashSet<string> Surveys = [], Docs = [];
        public Dictionary<string, int> SurveyCount = [];
        public Dictionary<char, Dictionary<string, HashSet<string>>> Roads = new() { ['N'] = [], ['S'] = [], ['E'] = [], ['W'] = [] };
        public Dictionary<char, List<string>> Near = new() { ['N'] = [], ['S'] = [], ['E'] = [], ['W'] = [] };
        public List<(string Text, string Doc)> Texts = [];
        public Boundaries.Size? Size;
    }
    sealed record Row(Deed Deed, List<string> Ids, List<string> Surveys, List<string> Subs);
    sealed class Says { public string A = "", B = ""; public char D; public HashSet<string> Docs = []; }
    public sealed record Conflict(bool Mine, string Plot, string Side, string Says, List<string> Docs, string Drawn);
    sealed class Fact { public string A = "", B = ""; public char D; public double Weight; public List<Says> Says = []; }

    static List<string> SurveyList(string s) => Regex.Split(s ?? "", "[,;&]|மற்றும்").Select(x => Regex.Replace(x, @"\s+", "").ToUpperInvariant()).Where(x => x.Length > 0).Distinct().ToList();
    static string Family(string s) => Regex.Replace(s, "[A-Z]+[0-9]*[A-Z]*$", "");
    static int Number(string plot) => int.TryParse(Regex.Match(plot, @"^\d+").Value, out var n) ? n : 0;
    static string Most(IEnumerable<string> list) => list.GroupBy(x => x).OrderByDescending(g => g.Count()).ThenByDescending(g => g.Key.Length).FirstOrDefault()?.Key ?? "";

    /// <summary>The survey number most deeds of a plot print, preferring a sub-division (60/17) over the bare number or a part.</summary>
    static string MainSurvey(Node n)
    {
        var all = n.SurveyCount.ToList();
        var sub = all.Where(x => x.Key.Contains('/') && !x.Key.EndsWith("/PART", StringComparison.Ordinal)).ToList();
        return (sub.Count > 0 ? sub : all).OrderByDescending(x => x.Value).ThenBy(x => x.Key, StringComparer.Ordinal).Select(x => x.Key).FirstOrDefault() ?? "";
    }

    /// <summary>
    /// `deeds`: every entry of the certificates of the property. `plot` and `survey`: the property's own, to mark it.
    /// </summary>
    public static object Build(IReadOnlyList<Deed> deeds, string plot, string survey)
    {
        var rows = deeds.Where(d => d.Plot.Length > 0).OrderBy(d => d.Date, StringComparer.Ordinal)
            .Select(d => new Row(d, Boundaries.PlotIds(d.Plot), SurveyList(d.Survey), SurveyList(d.Survey).Where(x => x.Contains('/') && !x.EndsWith("/PART", StringComparison.Ordinal)).ToList()))
            .Where(r => r.Ids.Count > 0).ToList();

        // Several layouts can reuse the same plot numbers. A family of sub-divisions (60/24A, 60/24B ...) is its own layout when 3 or
        // more of its plot numbers also occur elsewhere and the neighbours stated there are different ones.
        List<string> Fams(Row r) => r.Subs.Select(Family).Distinct().ToList();
        var seen = new Dictionary<string, HashSet<string>>();
        foreach (var r in rows)
        {
            var f = Fams(r);
            if (f.Count > 1) continue;
            var b = r.Ids.Count == 1 ? Boundaries.Parse(r.Deed.Boundaries) : null;
            foreach (var p in r.Ids)
            {
                var k = $"{f.FirstOrDefault() ?? ""}|{p}";
                if (!seen.TryGetValue(k, out var set)) seen[k] = set = [];
                foreach (var (d, v) in b ?? []) foreach (var q in v.Plots) set.Add($"{d}{q}");
            }
        }
        var own = new HashSet<string>();
        foreach (var f in rows.SelectMany(Fams).Distinct())
        {
            int shared = 0, same = 0, other = 0;
            foreach (var (k, here) in seen)
            {
                var parts = k.Split('|');
                if (parts[0] != f) continue;
                var there = seen.Where(x => x.Key.EndsWith($"|{parts[1]}", StringComparison.Ordinal) && x.Key != k).Select(x => x.Value).ToList();
                if (there.Count == 0) continue;
                shared++;
                foreach (var x in here) foreach (var t in there) { if (t.Contains(x)) same++; else if (t.Any(y => y[0] == x[0])) other++; }
            }
            if (shared >= 3 && other > same) own.Add(f);
        }
        string GroupOf(Row r) => r.Subs.Select(Family).FirstOrDefault(own.Contains) ?? "";

        var nodes = new Dictionary<string, Node>();
        var known = rows.SelectMany(r => r.Ids).Select(Number).DefaultIfEmpty(0).Max();
        Node Get(string g, string p)
        {
            var key = $"{g}|{p}";
            if (!nodes.TryGetValue(key, out var n)) nodes[key] = n = new Node { Key = key, Group = g, Plot = p };
            return n;
        }
        foreach (var r in rows) foreach (var p in r.Ids)
        {
            var n = Get(GroupOf(r), p);
            n.Has = true;
            n.Docs.Add(r.Deed.Doc);
            foreach (var s in r.Surveys) { n.Surveys.Add(s); n.SurveyCount[s] = n.SurveyCount.GetValueOrDefault(s) + 1; }
            if (r.Ids.Count == 1)
            {
                if (Extents.Parse(r.Deed.Extent).InSquareFeet is { } sqft && sqft > (double.TryParse(n.Extent.Split(' ')[0], CultureInfo.InvariantCulture, out var had) ? had : 0))
                    n.Extent = $"{sqft.ToString("0.##", CultureInfo.InvariantCulture)} sq ft";
                n.Texts.Add(($"{r.Deed.Extent} {r.Deed.Remarks}", r.Deed.Doc));
            }
            // On this property's plot, another person's share does not make them its holder.
            if (r.Deed.Kind == "transfer" && r.Deed.Relation != "share" && r.Deed.To.Count > 0 && string.CompareOrdinal(r.Deed.Date, n.HolderDate) >= 0)
                (n.Holder, n.HolderDate) = (r.Deed.To.Count > 1 ? $"{r.Deed.To[0]} and {r.Deed.To.Count - 1} more" : r.Deed.To[0], r.Deed.Date);
        }
        foreach (var n in nodes.Values) n.Size = n.Texts.Count > 0 ? Boundaries.PlotSize(n.Texts) : null;

        // Statements: a --side--> b, with the deeds that say so.
        var says = new Dictionary<string, Says>();
        var used = 0;
        foreach (var r in rows)
        {
            var b = Boundaries.Parse(r.Deed.Boundaries);
            if (b is null || r.Ids.Count != 1) continue;
            var a = Get(GroupOf(r), r.Ids[0]);
            var any = false;
            if (b.Values.Any(v => v.Road.Length > 0 || v.Text.Length > 0)) a.Stated = true;
            foreach (var (d, v) in b)
            {
                if (v.Road.Length > 0)
                {
                    if (!a.Roads[d].TryGetValue(v.Road, out var docs)) a.Roads[d][v.Road] = docs = [];
                    docs.Add(r.Deed.Doc);
                    any = true;
                }
                else if (v.Plots.Count == 0 && v.Text.Length > 0) a.Near[d].Add(Boundaries.Near(v.Text));
                foreach (var p in v.Plots)
                {
                    if (p == a.Plot) continue;
                    // A misprint such as "554" in a layout of 60 plots.
                    if (Number(p) > known + 10 && !nodes.ContainsKey($"{a.Group}|{p}")) continue;
                    var k = $"{a.Key}>{d}>{Get(a.Group, p).Key}";
                    if (!says.TryGetValue(k, out var s)) says[k] = s = new Says { A = a.Key, D = d, B = $"{a.Group}|{p}" };
                    s.Docs.Add(r.Deed.Doc);
                    any = true;
                }
            }
            if (any) used++;
        }
        // Both directions of the same fact are one piece of evidence: a is west of b, or a is north of b.
        var facts = new Dictionary<string, Fact>();
        foreach (var s in says.Values)
        {
            var (a, b) = s.D is 'W' or 'N' ? (s.B, s.A) : (s.A, s.B);
            var d = s.D is 'W' or 'E' ? 'E' : 'S';
            var k = $"{a}>{d}>{b}";
            if (!facts.TryGetValue(k, out var f)) facts[k] = f = new Fact { A = a, B = b, D = d };
            f.Weight += 1 + s.Docs.Count * 0.1;
            f.Says.Add(s);
        }
        // Equal evidence: neighbours are usually numbered one after the other.
        foreach (var f in facts.Values) if (Math.Abs(Number(nodes[f.A].Plot) - Number(nodes[f.B].Plot)) == 1) f.Weight += 0.05;
        var order = facts.Values.OrderByDescending(x => x.Weight).ThenBy(x => x.A, StringComparer.Ordinal).ToList();

        // 1. Rows from east and west neighbours.
        var east = new Dictionary<string, string>();
        var west = new Dictionary<string, string>();
        foreach (var f in order.Where(x => x.D == 'E'))
        {
            if (east.ContainsKey(f.A) || west.ContainsKey(f.B)) continue;
            var loop = false;
            for (var z = f.B; z is not null; z = east.GetValueOrDefault(z)) if (z == f.A) { loop = true; break; }
            if (!loop) { east[f.A] = f.B; west[f.B] = f.A; }
        }
        var runs = new List<List<string>>();
        var runOf = new Dictionary<string, (int Run, int I)>();
        foreach (var k in nodes.Keys.Where(k => !west.ContainsKey(k)))
        {
            var list = new List<string>();
            for (var z = k; z is not null; z = east.GetValueOrDefault(z)) { runOf[z] = (runs.Count, list.Count); list.Add(z); }
            runs.Add(list);
        }
        // 2. Stack rows by north and south neighbours; the offset most statements agree on wins.
        var links = new Dictionary<string, (int Up, int Down, int Off, double W)>();
        foreach (var f in order.Where(x => x.D == 'S'))
        {
            var (u, l) = (runOf[f.A], runOf[f.B]);
            if (u.Run == l.Run) continue;
            var k = $"{u.Run}>{l.Run}>{u.I - l.I}";
            var had = links.GetValueOrDefault(k, (u.Run, l.Run, u.I - l.I, 0));
            links[k] = had with { W = had.W + f.Weight };
        }
        var linkList = links.Values.OrderByDescending(x => x.W).ToList();
        var at = new Dictionary<int, (int B, int Row, int Col)>();
        var blocks = new List<List<int>>();
        foreach (var start in Enumerable.Range(0, runs.Count).OrderByDescending(i => runs[i].Count))
        {
            if (at.ContainsKey(start)) continue;
            var b = blocks.Count;
            var taken = new HashSet<string>();
            blocks.Add([]);
            bool Lay(int run, int row, int col)
            {
                var cells = runs[run].Select((_, i) => $"{row}:{col + i}").ToList();
                if (cells.Any(taken.Contains)) return false;
                cells.ForEach(c => taken.Add(c));
                at[run] = (b, row, col);
                blocks[b].Add(run);
                return true;
            }
            Lay(start, 0, 0);
            for (var again = true; again;)
            {
                again = false;
                foreach (var l in linkList)
                {
                    var hasUp = at.TryGetValue(l.Up, out var u);
                    var hasDown = at.TryGetValue(l.Down, out var d);
                    if (hasUp && u.B == b && !hasDown) { if (Lay(l.Down, u.Row + 1, u.Col + l.Off)) { again = true; break; } }
                    else if (hasDown && d.B == b && !hasUp) { if (Lay(l.Up, d.Row - 1, d.Col - l.Off)) { again = true; break; } }
                }
            }
        }
        (int B, int Row, int Col) Cell(string k) { var r = runOf[k]; var p = at[r.Run]; return (p.B, p.Row, p.Col + r.I); }

        // 3. The property's own plot.
        var mineIds = Boundaries.PlotIds(plot);
        var mineSurvey = Regex.Replace(survey ?? "", @"\s+", "").ToUpperInvariant().Split('/')[0];
        bool IsMine(Node n) => n.Has && mineIds.Contains(n.Plot) && (mineSurvey.Length == 0 || n.Surveys.Count == 0 || n.Surveys.Any(s => s.Split('/')[0] == mineSurvey));

        // 4. Statements that do not match the drawing.
        var where = nodes.Keys.ToDictionary(k => { var c = Cell(k); return $"{c.B}:{c.Row}:{c.Col}"; }, k => k);
        var step = new Dictionary<char, (int R, int C)> { ['N'] = (-1, 0), ['S'] = (1, 0), ['E'] = (0, 1), ['W'] = (0, -1) };
        var conflicts = new List<Conflict>();
        foreach (var s in says.Values)
        {
            var (x, y) = (Cell(s.A), Cell(s.B));
            var (dr, dc) = step[s.D];
            var there = where.GetValueOrDefault($"{x.B}:{x.Row + dr}:{x.Col + dc}") ?? "";
            if (there == s.B) continue;
            // One cell aside is fine when nothing is drawn directly opposite, or when the same deed names that plot too ("Plots 46 & 47").
            var beside = dr != 0 && y.B == x.B && y.Row == x.Row + dr && Math.Abs(y.Col - x.Col) == 1;
            var both = there.Length > 0 ? says.GetValueOrDefault($"{s.A}>{s.D}>{there}") : null;
            if (beside && (there.Length == 0 || (both is not null && s.Docs.Overlaps(both.Docs)))) continue;
            conflicts.Add(new(IsMine(nodes[s.A]) || IsMine(nodes[s.B]), nodes[s.A].Plot, Boundaries.Named[s.D], nodes[s.B].Plot, [.. s.Docs], there.Length > 0 ? nodes[there].Plot : ""));
        }

        List<string> Said(Node n, char d) => n.Roads[d].SelectMany(kv => kv.Value.Select(_ => kv.Key)).ToList();
        string Roads(IEnumerable<Node> ns, char d) => Most(ns.SelectMany(n => Said(n, d)));
        object CellOut(Node n, int col) => new
        {
            col, plot = n.Plot, mine = IsMine(n), known = n.Has, key = n.Key, surveys = n.Surveys.Order(StringComparer.Ordinal).ToList(), survey = MainSurvey(n), extent = n.Extent, holder = n.Holder,
            docs = n.Docs.Count, size = n.Size is { } z ? new { ew = z.Ew, ns = z.Ns, @short = z.Short } : null,
            roads = "NSEW".Select(d => (d, v: Most(Said(n, d)))).Where(x => x.v.Length > 0).ToDictionary(x => x.d.ToString(), x => x.v),
            near = "NSEW".Select(d => (d, v: Most(n.Near[d]))).Where(x => x.v.Length > 0).ToDictionary(x => x.d.ToString(), x => x.v),
        };
        var drawn = blocks.Select(list =>
        {
            var cs = list.SelectMany(r => runs[r]).Select(k => (N: nodes[k], C: Cell(k))).ToList();
            int r0 = cs.Min(c => c.C.Row), c0 = cs.Min(c => c.C.Col), last = cs.Max(c => c.C.Row) - r0;
            List<(Node N, (int B, int Row, int Col) C)> InRow(int r) => cs.Where(c => c.C.Row - r0 == r).OrderBy(c => c.C.Col).ToList();
            var rowsOut = Enumerable.Range(0, last + 1).Select(r =>
            {
                var (line, below, above) = (InRow(r), InRow(r + 1), r > 0 ? InRow(r - 1) : []);
                // Only plots that face each other across the gap count: a plot split in two has no road between its parts.
                List<(Node N, (int B, int Row, int Col) C)> Facing(List<(Node N, (int B, int Row, int Col) C)> a, List<(Node N, (int B, int Row, int Col) C)> b)
                { var f = a.Where(c => b.Any(x => x.C.Col == c.C.Col)).ToList(); return f.Count > 0 ? f : a; }
                var ns = Facing(line, below).Select(c => c.N).ToList();
                var next = Facing(below, line).Select(c => c.N).ToList();
                var open = line.Where(c => !above.Any(x => x.C.Col == c.C.Col)).ToList();
                var up = r == 0 ? Roads(line.Select(c => c.N), 'N') : open.Count > 0 ? Roads(open.Select(c => c.N), 'N') : "";
                // A road between two rows needs the plots on its two sides to mention it more often than they name each other.
                var hits = ns.Count(n => n.Roads['S'].Count > 0) + next.Count(n => n.Roads['N'].Count > 0);
                var direct = order.Count(f => f.D == 'S' && ns.Any(n => n.Key == f.A) && next.Any(n => n.Key == f.B));
                var down = r == last ? Roads(line.Select(c => c.N), 'S') : hits > direct ? Most(ns.SelectMany(n => Said(n, 'S')).Concat(next.SelectMany(n => Said(n, 'N')))) : "";
                return new
                {
                    north = up, northCols = r > 0 && open.Count > 0 ? new[] { open.Min(c => c.C.Col) - c0, open.Max(c => c.C.Col) - c0 } : null, south = down,
                    west = line.Count > 0 ? line[0].N.Roads['W'].Keys.FirstOrDefault() ?? "" : "", east = line.Count > 0 ? line[^1].N.Roads['E'].Keys.FirstOrDefault() ?? "" : "",
                    cells = line.Select(c => CellOut(c.N, c.C.Col - c0)).ToList(),
                };
            }).ToList();
            return new { group = cs[0].N.Group, cols = cs.Max(c => c.C.Col) - c0 + 1, plots = cs.Count, mine = cs.Count(c => IsMine(c.N)), rows = rowsOut };
        }).OrderByDescending(b => b.mine).ThenByDescending(b => b.plots).ToList();

        return new
        {
            used, entries = rows.Count,
            blocks = drawn.Where(b => b.plots > 1).ToList(),
            alone = drawn.Where(b => b.plots == 1).Select(b => b.rows[0].cells[0]).ToList(),
            conflicts = conflicts.OrderByDescending(c => c.Mine).ToList(),
        };
    }

    /// <summary>What the property's own deeds say lies around it, and its size: for land with no plot number as well.</summary>
    public static object? Own(IReadOnlyList<Deed> deeds)
    {
        var mine = deeds.Where(d => d.Relation == "mine").OrderBy(d => d.Date, StringComparer.Ordinal).ToList();
        var stated = mine.Where(d => Boundaries.Parse(d.Boundaries) is { Count: > 0 }).ToList();
        var size = Boundaries.PlotSize(mine.Select(d => ($"{d.Extent} {d.Remarks}", d.Doc)));
        if (stated.Count == 0 && size is null) return null;
        var latest = stated.LastOrDefault();
        var sides = latest is null ? [] : Boundaries.Parse(latest.Boundaries)!;
        return new
        {
            doc = latest?.Doc ?? "", date = latest?.Date ?? "", deeds = stated.Count,
            sides = sides.ToDictionary(k => k.Key.ToString(), k => new { plots = k.Value.Plots, road = k.Value.Road, text = k.Value.Text }),
            size = size is null ? null : new { ew = size.Ew, ns = size.Ns, @short = size.Short },
            // A side that another of its deeds states differently.
            differ = "NSEW".Where(d => stated.Select(x => Boundaries.Parse(x.Boundaries)!.GetValueOrDefault(d)).Where(s => s is not null)
                .Select(s => s!.Plots.Count > 0 ? string.Join(",", s.Plots) : s.Road).Where(v => v.Length > 0).Distinct().Count() > 1).Select(d => d.ToString()).ToList(),
        };
    }
}
