using System.Globalization;

namespace PropIntel.Api.Services.Plan;

/// <summary>
/// The schedule of a plan by the critical path method. Nothing here is stored: dates follow from the durations, the
/// links, what actually happened and the working calendar, each time they are asked for. The mock API has the same
/// rules in server/plan/cpm.js.
///
/// Time is counted in working days from the first day of the plan. An activity of D days that starts at t takes up t
/// to t + D; a milestone takes no time. Links, with a lag of L working days (a lead is a negative lag):
/// FS start ≥ finish + L · SS start ≥ start + L · FF finish ≥ finish + L · SF finish ≥ start + L.
/// </summary>
public static class Cpm
{
    public static bool RealDay(string? v) => v is { Length: 10 } && DateOnly.TryParseExact(v, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);

    /// <summary>The working days from `origin` on. `weekend` lists more days of the week that are off (1 Monday … 6 Saturday).</summary>
    public class WorkCalendar(string origin, ICollection<string> holidays, ICollection<int> weekend)
    {
        private readonly List<string> _days = [];
        private DateOnly _at = DateOnly.ParseExact(origin, "yyyy-MM-dd", CultureInfo.InvariantCulture);
        private readonly string _origin = origin;
        private bool Off(DateOnly d) => WorkDays.IsOff(d, holidays) || weekend.Contains((int)d.DayOfWeek);
        private void Grow() { while (Off(_at)) _at = _at.AddDays(1); _days.Add(_at.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture)); _at = _at.AddDays(1); }
        /// <summary>The day that working day number t falls on.</summary>
        public string Day(int t) { t = Math.Max(0, t); while (_days.Count <= t) Grow(); return _days[t]; }
        /// <summary>The number of the first working day on or after `day`.</summary>
        public int Index(string day)
        {
            if (string.CompareOrdinal(day, _origin) <= 0) return 0;
            while (_days.Count == 0 || string.CompareOrdinal(_days[^1], day) < 0) Grow();
            int lo = 0, hi = _days.Count - 1;
            while (lo < hi) { var mid = (lo + hi) >> 1; if (string.CompareOrdinal(_days[mid], day) < 0) lo = mid + 1; else hi = mid; }
            return lo;
        }
        /// <summary>Working days from one day to another; negative when `to` is earlier.</summary>
        public int Between(string from, string to) => Index(to) - Index(from);
    }

    public class Row
    {
        public string Start = "", Finish = "", LateStart = "", LateFinish = "";
        public int Days, TotalFloat, FreeFloat;
        public bool Critical, Done, Begun, Late, Summary;
        public List<string> WaitsFor = [];
    }
    public record Result(Dictionary<string, Row> Rows, string Finish, List<string> Critical, WorkCalendar? Calendar, string Error);

    /// <summary>The activities that carry work: those with nothing under them.</summary>
    public static List<Activity> Leaves(List<Activity> all) { var parents = all.Select(a => a.Parent).Where(p => p.Length > 0).ToHashSet(); return all.Where(a => !parents.Contains(a.Id)).ToList(); }

    /// <summary>The ids of a loop of links, or null.</summary>
    public static List<string>? FindLoop(IEnumerable<string> ids, IEnumerable<(string From, string To)> links)
    {
        var outs = ids.ToDictionary(id => id, _ => new List<string>());
        foreach (var (from, to) in links) if (outs.ContainsKey(from) && outs.ContainsKey(to)) outs[from].Add(to);
        var state = new Dictionary<string, int>(); var path = new List<string>();
        List<string>? Visit(string id)
        {
            if (state.GetValueOrDefault(id) == 2) return null;
            if (state.GetValueOrDefault(id) == 1) return path.Skip(path.IndexOf(id)).ToList();
            state[id] = 1; path.Add(id);
            foreach (var to in outs[id]) if (Visit(to) is { } loop) return loop;
            state[id] = 2; path.RemoveAt(path.Count - 1);
            return null;
        }
        foreach (var id in outs.Keys) if (Visit(id) is { } loop) return loop;
        return null;
    }

    private class Work { public int S, F, Ls, Lf, Total, Free; public bool Done, Begun, Late, End; }

    public static Result Schedule(List<Activity> activities, List<Link> links, string startOn, string today, ICollection<string> holidays, ICollection<int> weekend)
    {
        var leaves = Leaves(activities); var ids = leaves.Select(a => a.Id).ToHashSet();
        var used = links.Where(l => ids.Contains(l.From) && ids.Contains(l.To) && l.From != l.To).ToList();
        if (FindLoop(ids, used.Select(l => (l.From, l.To))) is not null) return new([], "", [], null, "The links between activities form a loop");

        var dates = new[] { startOn, today }.Concat(activities.SelectMany(a => new[] { a.Start, a.ActualStart, a.ActualFinish })).Where(RealDay).OrderBy(d => d, StringComparer.Ordinal).ToList();
        var cal = new WorkCalendar(dates.Count > 0 ? dates[0] : today, holidays, weekend); var now = cal.Index(today);
        int Length(Activity a) => a.Milestone ? 0 : Math.Max(1, a.Duration);
        var into = leaves.ToDictionary(a => a.Id, _ => new List<Link>()); var from = leaves.ToDictionary(a => a.Id, _ => new List<Link>());
        foreach (var l in used) { into[l.To].Add(l); from[l.From].Add(l); }

        // In the order of the links: an activity after everything it waits for.
        var left = leaves.ToDictionary(a => a.Id, a => into[a.Id].Count); var byId = leaves.ToDictionary(a => a.Id);
        var order = new List<Activity>(); var ready = new Queue<Activity>(leaves.Where(a => left[a.Id] == 0));
        while (ready.Count > 0)
        {
            var a = ready.Dequeue(); order.Add(a);
            foreach (var l in from[a.Id]) if (--left[l.To] == 0) ready.Enqueue(byId[l.To]);
        }

        var row = new Dictionary<string, Work>();
        foreach (var a in order)
        {
            var d = Length(a);
            var b = RealDay(a.Start) ? cal.Index(a.Start) : RealDay(startOn) ? cal.Index(startOn) : 0;
            // `byLink`: a finish before it decides the moment, so a milestone is shown on that day, not the morning after.
            int s = b; var byLink = false;
            foreach (var l in into[a.Id])
            {
                var p = row[l.From];
                var bound = l.Type switch { "SS" => p.S + l.Lag, "FF" => p.F + l.Lag - d, "SF" => p.S + l.Lag - d, _ => p.F + l.Lag };
                if (bound > s) { s = bound; byLink = l.Type is "FS" or "FF"; }
            }
            int f; bool done = false, begun = false, late = false;
            if (RealDay(a.ActualFinish))
            {
                // It happened: drawn where it happened, whatever the links say.
                done = true; f = cal.Index(a.ActualFinish) + 1;
                s = a.Milestone ? f : Math.Min(RealDay(a.ActualStart) ? cal.Index(a.ActualStart) : f - d, f - 1);
                byLink = true;
            }
            else if (RealDay(a.ActualStart))
            {
                // Unfinished work cannot finish before today.
                begun = true; s = cal.Index(a.ActualStart); f = Math.Max(s + d, now + 1); late = f > s + d;
            }
            else
            {
                // Work that has not begun cannot begin in the past.
                if (s < now) { s = now; byLink = false; late = true; }
                f = s + d;
            }
            row[a.Id] = new Work { S = s, F = f, Done = done, Begun = begun, Late = late, End = a.Milestone && byLink };
        }

        // Backwards from the end of the plan: how late each can be without moving the end.
        var end = row.Count > 0 ? Math.Max(0, row.Values.Max(r => r.F)) : 0;
        foreach (var a in Enumerable.Reverse(order))
        {
            var r = row[a.Id]; var d = r.F - r.S; int lf = end, free = end - r.F;
            foreach (var l in from[a.Id])
            {
                var n = row[l.To];
                var limit = l.Type switch { "SS" => n.Ls - l.Lag + d, "FF" => n.Lf - l.Lag, "SF" => n.Lf - l.Lag + d, _ => n.Ls - l.Lag };
                var slack = l.Type switch { "SS" => n.S - (r.S + l.Lag), "FF" => n.F - (r.F + l.Lag), "SF" => n.F - (r.S + l.Lag), _ => n.S - (r.F + l.Lag) };
                lf = Math.Min(lf, limit); free = Math.Min(free, slack);
            }
            r.Lf = lf; r.Ls = lf - d; r.Total = lf - d - r.S; r.Free = Math.Max(0, free);
        }

        string Day(int t, bool last) => cal.Day(last ? Math.Max(t - 1, 0) : t);
        var rows = new Dictionary<string, Row>();
        foreach (var a in order)
        {
            var r = row[a.Id]; var point = a.Milestone;
            rows[a.Id] = new Row
            {
                Start = point ? Day(r.S, r.End) : Day(r.S, false), Finish = point ? Day(r.F, r.End) : Day(r.F, true),
                LateStart = point ? Day(r.Ls, r.End) : Day(r.Ls, false), LateFinish = point ? Day(r.Lf, r.End) : Day(r.Lf, true),
                Days = r.F - r.S, TotalFloat = r.Done ? 0 : r.Total, FreeFloat = r.Done ? 0 : r.Free, Critical = !r.Done && r.Total <= 0,
                Done = r.Done, Begun = r.Begun, Late = r.Late,
                WaitsFor = into[a.Id].Where(l => l.Type is "FS" or "FF" && !row[l.From].Done).Select(l => l.From).ToList(),
            };
        }

        // A heading takes its dates from what is under it.
        Row? Roll(Activity a)
        {
            if (rows.TryGetValue(a.Id, out var have)) return have;
            var kids = activities.Where(x => x.Parent == a.Id).Select(Roll).OfType<Row>().ToList();
            if (kids.Count == 0) return null;
            var r = new Row
            {
                Start = kids.Select(k => k.Start).Min(StringComparer.Ordinal)!, Finish = kids.Select(k => k.Finish).Max(StringComparer.Ordinal)!,
                LateStart = kids.Select(k => k.LateStart).Min(StringComparer.Ordinal)!, LateFinish = kids.Select(k => k.LateFinish).Max(StringComparer.Ordinal)!,
                TotalFloat = kids.Min(k => k.TotalFloat), Critical = kids.Any(k => k.Critical), Done = kids.All(k => k.Done), Begun = kids.Any(k => k.Begun || k.Done), Late = kids.Any(k => k.Late), Summary = true,
            };
            r.Days = cal.Between(r.Start, r.Finish) + 1;
            rows[a.Id] = r;
            return r;
        }
        activities.ForEach(a => Roll(a));

        var critical = order.Where(a => rows[a.Id].Critical).OrderBy(a => rows[a.Id].Start, StringComparer.Ordinal).Select(a => a.Id).ToList();
        return new(rows, end > 0 ? cal.Day(end - 1) : "", critical, cal, "");
    }

    /// <summary>How far each activity has come, 0 to 100. A heading: the working days of what is under it that are done.</summary>
    public static Dictionary<string, int> Progress(List<Activity> activities, Dictionary<string, Row> rows)
    {
        var outp = new Dictionary<string, int>();
        int Of(Activity a)
        {
            if (outp.TryGetValue(a.Id, out var have)) return have;
            var kids = activities.Where(x => x.Parent == a.Id).ToList();
            int value;
            if (kids.Count == 0) value = a.ActualFinish.Length > 0 ? 100 : a.ActualStart.Length > 0 ? Math.Clamp(a.Progress, 0, 99) : 0;
            else
            {
                var weights = kids.Select(k => (P: Of(k), W: Math.Max(rows.TryGetValue(k.Id, out var r) ? r.Days : 0, k.Milestone ? 0 : 1))).ToList();
                var total = weights.Sum(w => w.W);
                value = total > 0 ? (int)Math.Round((double)weights.Sum(w => w.P * w.W) / total) : (int)Math.Round(weights.Average(w => w.P));
            }
            return outp[a.Id] = value;
        }
        activities.ForEach(a => Of(a));
        return outp;
    }

    /// <summary>"1", "1.1", "1.1.2": the place of each activity among those of its parent.</summary>
    public static Dictionary<string, string> Numbering(List<Activity> activities)
    {
        var codes = new Dictionary<string, string>(); var sorted = activities.OrderBy(a => a.Order).ToList();
        void Walk(string parent, string prefix) { var i = 0; foreach (var a in sorted.Where(x => x.Parent == parent)) { var code = $"{prefix}{++i}"; codes[a.Id] = code; Walk(a.Id, code + "."); } }
        Walk("", "");
        return codes;
    }
}
