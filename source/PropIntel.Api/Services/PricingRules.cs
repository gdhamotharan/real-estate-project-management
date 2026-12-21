using PropIntel.Api.Data;
using System.Globalization;

namespace PropIntel.Api.Services;

/// <summary>
/// The pricing desk's rules, as in the team's Bangalore Pricing Tracker (sheet Calc). The mock API has the same in
/// server/pricing.js; both were checked against the workbook's own cached results (35 of 35 parcels match).
///   start   = the query reply date when a query was answered after the request and not after the revert, else the request date
///   TAT     = working days from start to revert, minus one, without Sundays and the organization's holidays
///   bucket  = Up to 4 days / 5 to 7 days / More than 7 days, "No request date", "Check dates"
///   outcome = "PRIC…" Pricing shared, QUERY Query, HOLD|DELETE Hold/Delete, nothing yet In progress, else Others
/// </summary>
public static class PricingRules
{
    public static readonly string[] Outcomes = ["Pricing shared", "Query", "Hold/Delete", "In progress", "Others"];
    public static readonly string[] Recommendations = ["PRICING SHARED", "PRICING VERBALLY SHARED", "OPINION SHARED", "QUERY", "HOLD/DELETE", "CRITICAL"];
    public static readonly string[] VisitStates = ["Visited", "Not visited", "Not specified"];
    public static readonly string[] Buckets = ["Up to 4 days", "5 to 7 days", "More than 7 days"];

    public static bool RealDay(string? d) => d is { Length: 10 } && DateOnly.TryParseExact(d, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out _);
    private static DateOnly D(string d) => DateOnly.ParseExact(d, "yyyy-MM-dd", CultureInfo.InvariantCulture);

    public static int? TatDays(string from, string to, ISet<string> holidays)
    {
        if (!RealDay(from) || !RealDay(to)) return null;
        if (string.CompareOrdinal(to, from) < 0) return -1;
        var n = 0;
        for (var d = D(from); d <= D(to); d = d.AddDays(1))
            if (d.DayOfWeek != DayOfWeek.Sunday && !holidays.Contains(d.ToString("yyyy-MM-dd", CultureInfo.InvariantCulture))) n++;
        return Math.Max(0, n - 1);
    }

    /// <summary>Wording compared trimmed, single-spaced and in capitals.</summary>
    public static string Key(string? t) => System.Text.RegularExpressions.Regex.Replace((t ?? "").Trim(), @"\s+", " ").ToUpperInvariant();

    /// <summary>The organization's mapping decides; wording nobody has mapped falls back to the workbook's rule.</summary>
    public static string OutcomeOf(string? recommendation, IReadOnlyDictionary<string, string> map) =>
        map.TryGetValue(Key(recommendation), out var s) && Outcomes.Contains(s) ? s : RuleOutcome(recommendation);

    /// <summary>The mapping an organization starts with: the tracker's wording, mapped by the workbook's rule.</summary>
    public static Dictionary<string, string> DefaultMap() => Recommendations.Append("PRICFING SHARED").Append("NOT SPECIFIED").Distinct().ToDictionary(Key, RuleOutcome);

    /// <summary>The workbook's own rule.</summary>
    /// <summary>What a request waits for from this person, for My Work: the evaluator records the pricing of an open
    /// request; the land head answers a query on one of theirs. Names are compared as written (the tracker holds names).</summary>
    public static string WorkStep(string outcome, string? evaluator, string? landHead, string me)
    {
        bool Is(string? v) => me.Trim().Length > 0 && string.Equals((v ?? "").Trim(), me.Trim(), StringComparison.OrdinalIgnoreCase);
        return outcome == "In progress" && Is(evaluator) ? "Record the pricing" : outcome == "Query" && Is(landHead) ? "Answer the query" : "";
    }

    /// <summary>A query on a pricing request and its answer.</summary>
    public sealed record PricingQuery(int N, string Question, string RaisedOn, string RaisedBy, string Answer, string AnsweredOn, string AnsweredBy);
    private static readonly System.Text.Json.JsonSerializerOptions QueryJson = new(System.Text.Json.JsonSerializerDefaults.Web);
    public static List<PricingQuery> QueriesOf(PricingRequest r) => System.Text.Json.JsonSerializer.Deserialize<List<PricingQuery>>(string.IsNullOrWhiteSpace(r.Queries) ? "[]" : r.Queries, QueryJson) ?? [];
    private static void Keep(PricingRequest r, List<PricingQuery> q) => r.Queries = System.Text.Json.JsonSerializer.Serialize(q, QueryJson);

    /// <summary>Raise a query, as the tracker records it: recommendation QUERY and the revert date that day. One open
    /// query at a time. Returns an error, or "" when done. Same rules as raiseQuery in server/pricing.js.</summary>
    public static string RaiseQuery(PricingRequest r, string? question, string by, string on)
    {
        var q = (question ?? "").Trim();
        if (q.Length == 0) return "Write the question";
        if (!RealDay(on)) return "Enter the date as year-month-day";
        var list = QueriesOf(r);
        if (list.Any(x => x.AnsweredOn.Length == 0)) return "A query is already waiting for an answer";
        if (RealDay(r.ReceivedOn) && string.CompareOrdinal(on, r.ReceivedOn) < 0) return "A query cannot be raised before the request was received";
        list.Add(new(list.Count + 1, q.Length > 1000 ? q[..1000] : q, on, by, "", "", ""));
        Keep(r, list);
        (r.Recommendation, r.RevertOn) = ("QUERY", on);
        return "";
    }

    /// <summary>Answer the open query: sets the query-reply date and returns the request to the pricing team, so
    /// turnaround follows the tracker's formulas. Same rules as answerQuery in server/pricing.js.</summary>
    public static string AnswerQuery(PricingRequest r, string? answer, string by, string on)
    {
        var a = (answer ?? "").Trim();
        var list = QueriesOf(r);
        var open = list.FindIndex(x => x.AnsweredOn.Length == 0);
        if (open < 0) return "No query is waiting for an answer";
        if (a.Length == 0) return "Write the answer";
        if (!RealDay(on) || string.CompareOrdinal(on, list[open].RaisedOn) < 0) return "The answer cannot be dated before the query";
        list[open] = list[open] with { Answer = a.Length > 1000 ? a[..1000] : a, AnsweredOn = on, AnsweredBy = by };
        Keep(r, list);
        (r.Recommendation, r.QueryReplyOn) = ("", on);
        return "";
    }

    public static string RuleOutcome(string? recommendation)
    {
        var r = (recommendation ?? "").Trim().ToUpperInvariant();
        if (r.Length == 0 || r == "NOT SPECIFIED") return "In progress";
        if (r.Contains("PRIC")) return "Pricing shared";
        if (r == "QUERY") return "Query";
        if (r.Contains("HOLD") || r.Contains("DELETE")) return "Hold/Delete";
        return "Others";
    }

    public static string StartOf(string received, string queryReply, string revert) =>
        !RealDay(received) ? "" : RealDay(queryReply) && string.CompareOrdinal(queryReply, received) > 0 && (!RealDay(revert) || string.CompareOrdinal(queryReply, revert) <= 0) ? queryReply : received;

    public static string BucketOf(string received, string revert, int? tat) =>
        !RealDay(revert) ? "" : !RealDay(received) ? "No request date" : tat is null or < 0 ? "Check dates" : tat <= 4 ? "Up to 4 days" : tat <= 7 ? "5 to 7 days" : "More than 7 days";
}
