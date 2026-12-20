using System.Text.Json.Nodes;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>
/// Builds report sections from the records held for one property. Nothing is invented:
/// anything without a record is printed as not provided or not verified.
/// </summary>
public partial class ReportContent(Records records, AppDb db)
{
    private const string None = "Not provided";

    private static JsonNode Str(string? v) => JsonValue.Create(v ?? "");
    private static JsonArray Arr(IEnumerable<JsonNode?> items) => new(items.Select(x => x?.DeepClone()).ToArray());
    private static JsonNode Row(params string[] cells) => new JsonArray(cells.Select(c => (JsonNode?)Str(c)).ToArray());
    private static JsonObject Text(string text) => new() { ["type"] = "text", ["text"] = text };
    private static JsonObject Facts(IEnumerable<JsonNode?> items) => new()
    {
        ["type"] = "facts",
        ["items"] = new JsonArray(items.Select(i => (JsonNode?)Row((string)i![0]!, string.IsNullOrWhiteSpace((string?)i[1]) ? None : (string)i[1]!)).ToArray()),
    };
    private static JsonObject Table(string[] headers, IEnumerable<JsonNode?> rows, string empty = None)
    {
        var list = Arr(rows);
        return list.Count > 0 ? new() { ["type"] = "table", ["headers"] = Row(headers), ["rows"] = list } : Text($"{empty}.");
    }
    private static JsonObject Bullets(IEnumerable<JsonNode?> items, string empty)
    {
        var list = Arr(items);
        return list.Count > 0 ? new() { ["type"] = "list", ["items"] = list } : Text(empty);
    }

    private static IEnumerable<JsonNode?> Items(JsonNode? data, string tab, string name) => data?[tab]?[name]?.AsArray() ?? Enumerable.Empty<JsonNode?>();
    private static string Cell(JsonNode? row, int i) => (string?)row![i] ?? "";

    private static IEnumerable<(string Name, string Status)> Missing(JsonNode data) =>
        Items(data, "documents", "documents").Where(d => Cell(d, 5) is "Requested" or "Needs review" or "Pending").Select(d => (Cell(d, 0), Cell(d, 5)))
            .Concat(Items(data, "ownership", "register").Where(d => Cell(d, 4) == "Missing link").Select(d => ($"{Cell(d, 0)} (title chain)", Cell(d, 4))));

    private static IEnumerable<JsonNode?> OpenItems(JsonNode data) =>
        Items(data, "legal", "observations").Where(o => Cell(o, 5) != "Closed").Select(o => Str($"{Cell(o, 0)} ({Cell(o, 2)}): {Cell(o, 1)} – {Cell(o, 5)}"))
            .Concat(Items(data, "risk", "register").Where(r => Cell(r, 4) != "Closed").Select(r => Str($"{Cell(r, 0)} ({Cell(r, 2)}): {Cell(r, 1)} – {Cell(r, 4)}")))
            .Concat(Missing(data).Select(m => Str($"{m.Name}, document register: {m.Status}")));

    private static IEnumerable<JsonNode?> Verification(JsonNode? data)
    {
        var docs = Items(data, "documents", "documents").ToList();
        var verified = docs.Count(d => Cell(d, 5) == "Verified");
        return
        [
            Row("Ownership verification", data is null ? "Not verified" : "Not verified: title chain under review"),
            Row("Document verification", data is null ? "Not verified" : $"{verified} of {docs.Count} listed documents marked verified"),
            Row("Encumbrance verification", data is null ? "Not verified" : "Not verified: preliminary extraction only"),
            Row("Legal review", data is null ? "Not started" : (string)data["overview"]!["readiness"]!["legal"]!),
        ];
    }

    private static readonly string[] Owners = ["Owner / Party", "Ownership type", "Share", "Evidence", "Verification"];
    private static readonly string[] Register = ["Document", "Instrument type", "Execution / registration", "Parties", "Review result"];
    private static readonly string[] Entries = ["Date", "Document / Entry", "Type", "Executant → Claimant", "Consideration", "Review"];
    private static readonly string[] Observations = ["Ref", "Observation", "Severity", "Evidence", "Owner", "Status"];

    // One section of a report. `d` is null for a property with no workspace records.
    private static List<JsonObject> Section(string id, Property p, JsonNode? d, string opinion, string assumptions, string limitations)
    {
        List<JsonObject> Sub(string other) => Section(other, p, d, opinion, assumptions, limitations);
        string Or(string value, string fallback) => value.Length > 0 ? value : fallback;
        var assignment = Items(d, "valuation", "assignment").ToList();
        return id switch
        {
            "identification" => [Facts([Row("Property ID", p.Id), Row("Property name", p.Name), Row("Property type", p.Type), Row("Address", p.Address), Row("Survey number", p.Survey), Row("Land extent", p.Area), Row("Village", p.Village), Row("Taluk", p.Taluk), Row("District", p.District), Row("Sub-Registrar Office", p.Sro), Row("PIN code", p.Pin)])],
            "ownership" => [Facts([Row("Registered owner", p.Owner)]), Table(Owners, Items(d, "ownership", "owners"))],
            "ownershipCheck" => [Facts([Row("Registered owner", p.Owner), Row("Ownership verification", "Not verified")]), Table(Owners, Items(d, "ownership", "owners"))],
            "titleChain" => [Table(["Link", "Instrument", "Period and status"], Items(d, "ownership", "chain"))],
            "parentDocs" => [Table(Register, Items(d, "ownership", "register").Where(r => Cell(r, 0).StartsWith("Parent")))],
            "saleDeed" => [Table(Register, Items(d, "ownership", "register").Where(r => Cell(r, 0).StartsWith("Sale")))],
            "documents" => [Table(["Document", "Category", "Date", "Pages", "Extraction", "Review status"], Items(d, "documents", "documents"))],
            "encumbrance" => [.. Sub("ecPeriod"), .. Sub("transactions")],
            "ecPeriod" => [d is null ? Text("Not provided. No encumbrance certificate is recorded.") : Facts(Items(d, "encumbrance", "facts"))],
            "transactions" => [Table(Entries, Items(d, "encumbrance", "entries"))],
            "mortgages" => [Table(Entries, Items(d, "encumbrance", "entries").Where(e => Cell(e, 2) == "Mortgage"), d is null ? None : "No mortgage entry is recorded")],
            "releases" => [Table(Entries, Items(d, "encumbrance", "entries").Where(e => Cell(e, 2) == "Release"), d is null ? None : "No release entry is recorded")],
            "missingDocs" => [d is null ? Text("Not assessed. No documents are recorded for this property.") : Table(["Document", "Status"], Missing(d).Select(m => Row(m.Name, m.Status)), "No gaps are flagged in the document register")],
            "docStatus" => [Table(["Document", "Review status"], Items(d, "documents", "documents").Select(x => Row(Cell(x, 0), Cell(x, 5))))],
            "legal" => [Table(["Check", "Status"], Items(d, "legal", "checklist")), .. Sub("legalNotes")],
            "legalNotes" => [Table(Observations, Items(d, "legal", "observations"))],
            "titleRisks" => [Bullets(Items(d, "ownership", "findings"), "Not assessed.")],
            "reviewerComments" => [Text("See the approval and revision history.")],
            "legalOpinion" => [Text(Or(opinion, "Not provided. A qualified advocate has not recorded an opinion."))],
            "measurements" => [d is null ? Facts([Row("Extent", p.Area)]) : Facts(Items(d, "valuation", "measurements"))],
            "location" => [Facts([Row("Address", p.Address), Row("Village", p.Village), Row("Taluk", p.Taluk), Row("District", p.District)])],
            "condition" => [Text("Not provided. No inspection has been recorded.")],
            "comparables" => [Table(["Comparable", "Location", "Type", "Area", "Rate", "Adjustment"], Items(d, "valuation", "comparables"))],
            "methodology" => [Text(assignment.FirstOrDefault(a => Cell(a, 0) == "Methodology") is { } m ? Cell(m, 1) : "Not provided.")],
            "marketValue" => [Text("Not provided. No valuation has been concluded for this property.")],
            "assumptions" => [Text(Or(assumptions, "Not provided."))],
            "valuer" => [d is null ? Text("No valuer is assigned.") : Facts(assignment.Where(a => Cell(a, 0) is "Valuer" or "Valuation type" or "Inspection date"))],
            "valuation" => [.. Sub("valuer"), .. Sub("marketValue")],
            "survey" => [d is null ? Facts([Row("Survey number", p.Survey)]) : Facts(Items(d, "gis", "survey")), Table(["Boundary", "As per document", "Site observation", "Match status"], Items(d, "gis", "boundaries"))],
            "litigation" => [Table(["Case reference", "Court / forum", "Parties", "Case type", "Last event", "Status"], Items(d, "litigation", "cases")), Text("A blank register does not mean the property is free of litigation. No court search is connected.")],
            "risk" => d is null ? [Text("Not assessed.")]
                : [Facts([Row("Illustrative risk score", $"{d["risk"]!["score"]} / 100")]), Table(["Risk ID", "Finding", "Severity", "Owner", "Status"], Items(d, "risk", "register")), Text("A risk score is not a legal opinion.")],
            "approvals" => [Table(["Approval / certificate", "Authority", "Reference", "Date", "Validity", "Verification"], Items(d, "approvals", "approvals"))],
            "verification" => [Table(["Check", "Result"], Verification(d))],
            "compliance" => [Table(["Approval / certificate", "Verification"], Items(d, "approvals", "approvals").Select(a => Row(Cell(a, 0), Cell(a, 5))))],
            "finalNotes" => [Text(Or(opinion, "Not provided."))],
            "observations" => [d is null ? Text("No verification has been carried out for this property.") : Bullets(OpenItems(d), "No open observation is recorded. This does not certify that none exist.")],
            "limitations" =>
            [
                Text("This report is compiled only from the records held in the portal on the date shown. It is not a government certificate, a title guarantee or a substitute for professional legal or valuation advice."),
                .. limitations.Length > 0 ? new[] { Text(limitations) } : [],
            ],
            _ => [],
        };
    }

    public record Data(JsonNode? Sample, Recorded? Recorded)
    {
        public List<string> SourceNames => Recorded is { } r ? r.Files.Select(Services.Recorded.Source).ToList()
            : Items(Sample, "documents", "documents").Select(d => Cell(d, 0)).ToList();
    }

    public async Task<Data> Load(Property p) =>
        await LoadRecorded(p) is { } recorded ? new(null, recorded) : new(p.IsSample ? await records.Tabs(p) : null, null);

    public async Task<JsonObject> Build(Property p, ReportTemplate template, Report r)
    {
        var data = await Load(p);
        var sources = data.Recorded is { } real
            ? real.Files.Where(f => r.Sources.Contains(Services.Recorded.Source(f))).Select(f => Row(Services.Recorded.Source(f), f.Category, Day(f.UploadedAt.ToString("yyyy-MM-dd")), f.Status))
            : Items(data.Sample, "documents", "documents").Where(d => r.Sources.Contains(Cell(d, 0))).Select(d => Row(Cell(d, 0), Cell(d, 1), Cell(d, 2), Cell(d, 5)));
        return new JsonObject
        {
            ["propertyName"] = p.Name,
            // The sample properties carry made-up particulars, which every copy of the report must say.
            ["sample"] = p.IsSample,
            ["sections"] = new JsonArray(template.Sections.Where(s => s.Required || r.Sections.Contains(s.Id)).Select(s => (JsonNode)new JsonObject
            {
                ["id"] = s.Id,
                ["title"] = s.Title,
                ["blocks"] = new JsonArray(((data.Recorded is { } held ? FromRecords(s.Id, p, held) : null)
                    ?? Section(s.Id, p, data.Sample, r.Opinion, r.Assumptions, r.Limitations)).ToArray<JsonNode?>()),
            }).ToArray()),
            ["sources"] = new JsonArray(sources.Select(x => (JsonNode?)x).ToArray()),
        };
    }
}
