using System.Text.Json.Nodes;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>What has actually been recorded about a property: title transfers, files and registers.</summary>
public record Recorded(ChainResult Title, List<DocumentFile> Files, List<LegalRecord> Records, List<Assessment> Assessments, List<string> SurveyNotes, List<ReadinessItem> Outstanding)
{
    /// <summary>Records of one kind, newest first.</summary>
    public List<Assessment> Of(string kind) => Assessments.Where(a => a.Kind == kind).OrderByDescending(a => a.Get("date")).ThenByDescending(a => a.Id).ToList();
    public static string Source(DocumentFile f) => $"{f.Name} ({f.Id})";
}

/// <summary>
/// Report sections written from those records. Once a property has any of them, no sample figure
/// appears in its reports, so real and made-up findings are never mixed.
/// </summary>
public partial class ReportContent
{
    private async Task<Recorded?> LoadRecorded(Property p)
    {
        var instruments = await db.TitleInstruments.AsNoTracking().Where(t => t.PropertyId == p.Id).ToListAsync();
        var files = await db.DocumentFiles.AsNoTracking().Where(f => f.PropertyId == p.Id && f.Status != "Superseded" && f.Status != "Withdrawn").OrderBy(f => f.Id).ToListAsync();
        var records = await db.LegalRecords.AsNoTracking().Where(r => r.PropertyId == p.Id && r.Status != "Withdrawn").OrderBy(r => r.Id).ToListAsync();
        var assessments = await db.Assessments.AsNoTracking().Where(a => a.PropertyId == p.Id && a.Status != "Withdrawn").ToListAsync();
        if (files.Count == 0 && records.Count == 0 && assessments.Count == 0 && instruments.All(i => i.Status == "Withdrawn")) return null;
        var reports = await db.Reports.AsNoTracking().Where(r => r.PropertyId == p.Id).ToListAsync();
        var outstanding = Readiness.Check(p, instruments, files, records, reports).Where(i => !i.Done).ToList();
        return new(TitleChain.Analyse(p, instruments), files, records, assessments, Services.Assessments.SurveyObservations(instruments, assessments), outstanding);
    }

    private static string Day(string iso) => iso.Length >= 10 ? string.Join('.', iso[..10].Split('-').Reverse()) : "—";
    private static string Dash(string value) => value.Length > 0 ? value : "—";
    private static string Parties(TitleInstrument i) => $"{string.Join(", ", i.From)} → {string.Join(", ", i.To)}";

    private static string Money(string value) => Services.Assessments.Number(value) is { } n ? $"Rs. {n:N0}" : "—";
    private static string Area(string value) => Services.Assessments.Number(value) is { } n ? $"{n:N0} sq.ft" : "—";

    private static List<JsonObject>? FromAssessments(string id, Property p, Recorded r)
    {
        var valuations = r.Of("Valuation");
        var surveys = r.Of("Survey");
        var latest = valuations.FirstOrDefault();
        var survey = surveys.FirstOrDefault();

        List<JsonObject> Measurements()
        {
            var rows = r.Title.Chain.Where(i => i.Extent is not null).Select(i => Row($"{i.Type} ({i.Id})", $"{i.Extent:N0} sq.ft", i.Status))
                .Concat(surveys.Select(s => Row($"Measured in survey ({s.Id})", Area(s.Get("extent")), s.Status)))
                .Concat(valuations.SelectMany(v => new[] { ("Land area in valuation", v.Get("landArea")), ("Built-up area in valuation", v.Get("builtUpArea")) }
                    .Where(x => x.Item2.Length > 0).Select(x => Row($"{x.Item1} ({v.Id})", Area(x.Item2), v.Status))));
            return [Facts([Row("Extent as registered", p.Area)]), Table(["Source", "Area", "Status"], rows, "No measured area is recorded")];
        }

        List<JsonObject> Valuer() => latest is null ? [Text("No valuation is recorded.")]
            : [Facts([Row("Valuer", latest.Get("valuer")), Row("Basis of value", latest.Get("basis")), Row("Inspection date", Day(latest.Get("date"))), Row("Record", $"{latest.Id} · {latest.Status}")])];
        List<JsonObject> Value() => valuations.Count == 0 ? [Text("Not provided. No valuation is recorded.")]
            : [Table(["Record", "Basis of value", "Inspected", "Value", "Status"], valuations.Select(v => Row(v.Id, v.Get("basis"), Day(v.Get("date")), Money(v.Get("value")), v.Status)))];

        return id switch
        {
            "measurements" => Measurements(),
            "valuer" => Valuer(),
            "marketValue" => Value(),
            "valuation" => [.. Valuer(), .. Value()],
            "methodology" => [latest is null ? Text("Not provided.") : Text($"{latest.Get("method")} ({latest.Id}, {latest.Status.ToLowerInvariant()}).")],
            "condition" => [latest?.Get("condition") is { Length: > 0 } c ? Text($"{c} ({latest.Id}, {latest.Status.ToLowerInvariant()})") : Text("Not provided. No inspection note is recorded.")],
            "comparables" => [Table(["Location", "Type", "Sold on", "Area", "Price", "Rate per sq.ft", "Source", "Adjustment", "Status"], r.Of("Comparable").Select(c =>
                Row(c.Get("location"), Dash(c.Get("type")), Day(c.Get("date")), Area(c.Get("area")), Money(c.Get("price")),
                    Services.Assessments.Number(c.Get("price")) is { } price && Services.Assessments.Number(c.Get("area")) is { } size and > 0 ? $"Rs. {price / size:N0}" : "—",
                    c.Get("source"), Dash(c.Get("adjustment")), c.Status)), "No comparable sale is recorded")],
            "location" => survey?.Get("latitude") is { Length: > 0 } lat && survey.Get("longitude") is { Length: > 0 } lon
                ? [Facts([Row("Address", p.Address), Row("Village", p.Village), Row("Taluk", p.Taluk), Row("District", p.District), Row("Coordinates", $"{lat}, {lon} ({survey.Id})")])]
                : null,
            "survey" => survey is null ? [Facts([Row("Survey number", p.Survey)]), Text("No survey result is recorded.")] :
            [
                Facts([Row("Survey number", p.Survey), Row("Surveyor", survey.Get("surveyor")), Row("Method", survey.Get("method")), Row("Surveyed on", Day(survey.Get("date"))), Row("Measured extent", Area(survey.Get("extent"))), Row("Encroachment", survey.Get("encroachment")), Row("Record", $"{survey.Id} · {survey.Status}")]),
                Table(["Boundary", "As observed"], new[] { "North", "South", "East", "West" }.Where(side => survey.Get(side.ToLowerInvariant()).Length > 0)
                    .Select(side => Row(side, survey.Get(side.ToLowerInvariant()))), "No boundary description is recorded"),
                .. r.SurveyNotes.Count > 0 ? new[] { Bullets(r.SurveyNotes.Select(Str), "") } : [],
            ],
            _ => null,
        };
    }

    // Returns null where the records hold nothing special; the section then prints as not provided.
    private static List<JsonObject>? FromRecords(string id, Property p, Recorded r)
    {
        var chain = r.Title.Chain;
        var verified = chain.Count(i => i.Status == "Verified");
        var ownershipState = chain.Count == 0 ? "Not verified: no transfer is recorded"
            : verified == chain.Count ? "Every recorded transfer is verified" : $"Not verified: {verified} of {chain.Count} transfers verified";
        var encumbrances = r.Records.Where(x => x.Kind == "Encumbrance").ToList();

        JsonObject Holders() => Table(Owners, r.Title.Holders.Select(name =>
        {
            var got = chain.LastOrDefault(i => i.To.Contains(name));
            return Row(name, "Latest holder in the recorded chain", "Not recorded", got?.Evidence ?? "—", got?.Status ?? "Not verified");
        }));
        JsonObject Deeds(IEnumerable<TitleInstrument> list) => Table(Register, list.Select(i =>
            Row(i.Evidence, i.Type, $"{Day(i.Date)}{(i.DocumentNo.Length > 0 ? $" · {i.DocumentNo}" : "")}", Parties(i), i.Status)));
        JsonObject Entered(IEnumerable<LegalRecord> list, string empty) => Table(["Record", "Type", "Office / court", "Parties", "Date", "Finding", "Status"],
            list.Select(x => Row(x.Reference.Length > 0 ? $"{x.Id} · {x.Reference}" : x.Id, x.Type, x.Authority, x.Amount is { } a ? $"{Dash(x.Party)} · Rs. {a:N2}" : Dash(x.Party),
                x.DateTo.Length > 0 ? $"{Day(x.Date)} – {Day(x.DateTo)}" : Day(x.Date), x.Finding, x.Status)), empty);
        IEnumerable<JsonNode?> Open() => r.Title.Observations.Select(o => Str($"{o.Text} {o.Detail}".Trim()))
            .Concat(r.Records.Where(x => x.Finding == "Open").Select(x => Str($"{x.Id}: {x.Type} is open ({x.Status.ToLowerInvariant()}).")))
            .Concat(r.SurveyNotes.Select(Str))
            .Concat(r.Files.Where(f => f.Status == "Rejected").Select(f => Str($"{f.Id}: the document “{f.Name}” was rejected.")))
            .Concat(r.Outstanding.Select(i => Str($"Not yet satisfied: {i.Text}.")));

        if (FromAssessments(id, p, r) is { } section) return section;

        return id switch
        {
            "ownership" => [Facts([Row("Registered owner", p.Owner)]), Holders()],
            "ownershipCheck" => [Facts([Row("Registered owner", p.Owner), Row("Ownership verification", ownershipState)]), Holders()],
            "titleChain" => [Table(["Date", "Instrument", "Previous owner → new owner", "Supporting document", "Status"],
                chain.Select(i => Row(Day(i.Date), i.Type, Parties(i), i.Evidence, i.Status)), "No ownership transfer is recorded")],
            "parentDocs" => [Deeds(chain.Take(Math.Max(0, chain.Count - 1)))],
            "saleDeed" => [Deeds(chain.Where(i => i.Type == "Sale deed"))],
            "documents" => [Table(["Document", "Category", "Uploaded", "Version", "Uploaded by", "Review status"],
                r.Files.Select(f => Row(Recorded.Source(f), f.Category, Day(f.UploadedAt.ToString("yyyy-MM-dd")), f.Version.ToString(), f.UploadedBy, f.Status)), "No document is uploaded")],
            "docStatus" => [Table(["Document", "Review status"], r.Files.Select(f => Row(Recorded.Source(f), f.Status)), "No document is uploaded")],
            "encumbrance" => [Entered(encumbrances, "No encumbrance record is entered")],
            "ecPeriod" => [Entered(encumbrances.Where(x => x.Type.StartsWith("Search")), "No encumbrance search is recorded")],
            "transactions" => [Entered(encumbrances.Where(x => !x.Type.StartsWith("Search")), "No charge or transaction is entered. This does not certify that none exists")],
            "mortgages" => [Entered(encumbrances.Where(x => x.Type == "Mortgage"), "No mortgage is entered")],
            "releases" => [Entered(encumbrances.Where(x => x.Type == "Release or discharge"), "No release is entered")],
            "litigation" => [Entered(r.Records.Where(x => x.Kind == "Litigation"), "No court record is entered"), Text("A blank register does not mean the property is free of litigation. No court search is connected.")],
            "approvals" => [Entered(r.Records.Where(x => x.Kind == "Approval"), "No approval is entered")],
            "compliance" => [Table(["Approval / certificate", "Finding", "Verification"], r.Records.Where(x => x.Kind == "Approval").Select(x => Row(x.Type, x.Finding, x.Status)), "No approval is entered")],
            "missingDocs" => [Table(["Outstanding item"], r.Outstanding.Select(i => Row(i.Text)), "No checklist item is outstanding")],
            "legal" => [Table(["Check", "Status"],
            [
                Row("Ownership verification", ownershipState),
                Row("Documents verified", $"{r.Files.Count(f => f.Status == "Verified")} of {r.Files.Count}"),
                Row("Register entries verified", $"{r.Records.Count(x => x.Status == "Verified")} of {r.Records.Count}"),
                Row("Open register entries", r.Records.Count(x => x.Finding == "Open").ToString()),
            ])],
            "verification" => [Table(["Check", "Result"],
            [
                Row("Ownership verification", ownershipState),
                Row("Document verification", $"{r.Files.Count(f => f.Status == "Verified")} of {r.Files.Count} uploaded documents verified"),
                Row("Encumbrance verification", encumbrances.Count == 0 ? "Not verified: nothing entered" : $"{encumbrances.Count(x => x.Status == "Verified")} of {encumbrances.Count} entries verified"),
                Row("Legal review", "See the approval history of the legal report"),
            ])],
            "titleRisks" => [chain.Count == 0 ? Text("Not assessed. No ownership transfer is recorded.")
                : Bullets(r.Title.Observations.Select(o => Str($"{o.Text} {o.Detail}".Trim())), "No title observation is raised. This does not certify that none exist.")],
            "risk" => [Text("No risk score is calculated. See the open observations.")],
            "observations" => [Bullets(Open(), "No open observation is recorded. This does not certify that none exist.")],
            _ => null,
        };
    }
}
