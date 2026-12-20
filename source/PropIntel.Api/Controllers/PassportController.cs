using System.Text.Json.Serialization;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Security;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record PassportTable(string[] Headers, List<string[]> Rows, [property: JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] int[]? Status = null);

public record PassportSection(string Key, string Title, string Status)
{
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] public string? Summary { get; init; }
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] public List<string[]>? Facts { get; init; }
    [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)] public PassportTable? Table { get; init; }
}

/// <summary>
/// The Property Passport gathers what has actually been recorded about a property.
/// The sample figures shown on some workspace tabs are deliberately left out.
/// </summary>
public class PassportController(AppDb db, Catalog catalog) : ApiControllerBase(db)
{
    private static string Day(string iso) => string.Join('.', iso[..10].Split('-').Reverse());
    private static string Or(string value) => value.Length > 0 ? value : "—";
    private static PassportSection None(string key, string title, string summary) => new(key, title, "Not available") { Summary = summary };

    private static PassportSection Ownership(ChainResult result)
    {
        var chain = result.Chain;
        if (chain.Count == 0) return None("ownership", "Ownership and title", "No ownership transfer has been recorded.");
        var verified = chain.Count(i => i.Status == "Verified");
        var status = chain.Any(i => i.Status == "Disputed") ? "Adverse finding"
            : verified == 0 ? "Pending verification"
            : verified == chain.Count && result.Observations.Count == 0 ? "Verified" : "Partially verified";
        return new("ownership", "Ownership and title", status)
        {
            Facts = [["Latest holder in the recorded chain", Or(string.Join(", ", result.Holders))], ["Transfers recorded", chain.Count.ToString()], ["Transfers verified", verified.ToString()]],
            Table = new(["Date", "Instrument", "Previous owner", "New owner", "Document number", "Supporting document", "Status"],
                chain.Select(i => new[] { Day(i.Date), i.Type, string.Join(", ", i.From), string.Join(", ", i.To), Or(i.DocumentNo), i.Evidence, i.Status }).ToList(), [6]),
        };
    }

    private static PassportSection ReportSection(string key, string title, string template, List<Report> reports, string missing)
    {
        var own = reports.Where(r => r.Template == template && r.Status != "Superseded").ToList();
        if (own.Count == 0) return None(key, title, missing);
        // A finalized report is on file, but that does not by itself verify the property.
        return new(key, title, own.Any(r => r.Status == "Finalized") ? "Partially verified" : "Pending verification")
        {
            Table = new(["Report", "Title", "Status"], own.Select(r => new[] { r.Id, r.Title, r.Status }).ToList(), [2]),
        };
    }

    [HttpGet("passport/{id}"), OwnerAllowed]
    public async Task<IActionResult> Get(string id)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        // Owners are shown finalized reports only, and none of the internal review notes.
        var owner = User.IsInRole(Roles.Owner);
        var reports = await Db.Reports.AsNoTracking().Where(r => r.PropertyId == p.Id && (!owner || r.Status == "Finalized")).OrderBy(r => r.Id).ToListAsync();
        var instruments = await Db.TitleInstruments.AsNoTracking().Where(t => t.PropertyId == p.Id).ToListAsync();
        var result = TitleChain.Analyse(p, instruments);
        var chain = result.Chain;
        var survey = p.Survey.Split('/');
        var drafted = await Db.Drafts.Where(d => d.PropertyId == p.Id).Select(d => d.TypeId).ToListAsync();

        var parents = chain.Count > 1
            ? new PassportSection("parents", "Parent documents", chain.Take(chain.Count - 1).All(i => i.Status == "Verified") ? "Verified" : "Pending verification")
            {
                Table = new(["Date", "Instrument", "Document number", "Registration office", "Supporting document"],
                    chain.Take(chain.Count - 1).Select(i => new[] { Day(i.Date), i.Type, Or(i.DocumentNo), Or(i.Office), i.Evidence }).ToList()),
            }
            : None("parents", "Parent documents", "No parent document is recorded.");

        // Owners are shown checked documents only.
        var files = await Db.DocumentFiles.AsNoTracking()
            .Where(f => f.PropertyId == p.Id && (owner ? f.Status == "Verified" : f.Status != "Superseded" && f.Status != "Withdrawn"))
            .OrderBy(f => f.Id).ToListAsync();
        var documents = files.Count == 0
            ? None("documents", "Current documents", "No document file has been uploaded.")
            : new PassportSection("documents", "Current documents", files.Any(f => f.Status == "Rejected") ? "Adverse finding"
                : files.All(f => f.Status == "Verified") ? "Verified" : "Pending verification")
            {
                Table = new(["Document", "Category", "Version", "Status"], files.Select(f => new[] { f.Name, f.Category, f.Version.ToString(), f.Status }).ToList(), [3]),
            };

        // Owners are shown verified records only.
        var records = await Db.LegalRecords.AsNoTracking()
            .Where(r => r.PropertyId == p.Id && r.Status != "Withdrawn" && (!owner || r.Status == "Verified"))
            .OrderBy(r => r.Id).ToListAsync();
        PassportSection Register(string key, string title, string kind, string empty)
        {
            var own = records.Where(r => r.Kind == kind).ToList();
            if (own.Count == 0) return None(key, title, empty);
            var status = own.Any(r => r.Finding == "Open") ? "Adverse finding"
                : own.All(r => r.Status == "Verified") ? "Verified" : "Pending verification";
            return new(key, title, status)
            {
                Table = new(["Record", "Type", "Date", "Finding", "Status"], own.Select(r => new[] { r.Id, r.Type, Day(r.DateTo.Length > 0 ? r.DateTo : r.Date), r.Finding, r.Status }).ToList(), [3, 4]),
            };
        }

        var assessments = await Db.Assessments.AsNoTracking()
            .Where(a => a.PropertyId == p.Id && a.Status != "Withdrawn" && (!owner || a.Status == "Verified")).OrderBy(a => a.Id).ToListAsync();
        var valuations = assessments.Where(a => a.Kind == "Valuation").ToList();
        var surveys = assessments.Where(a => a.Kind == "Survey").ToList();
        var surveyNotes = Assessments.SurveyObservations(instruments, assessments);
        var valuation = valuations.Count == 0 ? ReportSection("valuation", "Valuation", "valuation", reports, "No valuation report.")
            : new PassportSection("valuation", "Valuation", valuations.All(a => a.Status == "Verified") ? "Verified" : "Pending verification")
            {
                Table = new(["Record", "Basis of value", "Date", "Value (Rs.)", "Status"], valuations.Select(a => new[] { a.Id, a.Get("basis"), Day(a.Get("date")), $"{Assessments.Number(a.Get("value")):N0}", a.Status }).ToList(), [4]),
            };
        var surveySection = surveys.Count == 0 ? None("survey", "Survey details", "No survey result has been recorded.")
            : new PassportSection("survey", "Survey details", surveyNotes.Count > 0 ? "Adverse finding" : surveys.All(a => a.Status == "Verified") ? "Verified" : "Pending verification")
            {
                Table = new(["Record", "Surveyor", "Date", "Measured (sq.ft)", "Status"], surveys.Select(a => new[] { a.Id, a.Get("surveyor"), Day(a.Get("date")), $"{Assessments.Number(a.Get("extent")):N0}", a.Status }).ToList(), [4]),
            };

        List<PassportSection> sections =
        [
            new("identity", "Property identification", "Pending verification")
            {
                Summary = "As entered at registration. Not yet checked against revenue records.",
                Facts = [["Property ID", p.Id], ["Property name", p.Name], ["Property type", p.Type], ["Survey number", survey[0]], ["Subdivision number", Or(string.Join('/', survey.Skip(1)))], ["Village", Or(p.Village)], ["Taluk", Or(p.Taluk)], ["District", Or(p.District)], ["Land extent", Or(p.Area)], ["Registered owner", p.Owner], ["Address", p.Address]],
            },
            Ownership(result),
            parents,
            documents,
            Register("encumbrance", "Encumbrance records", "Encumbrance", "No encumbrance certificate has been recorded."),
            ReportSection("legal", "Legal review", "legal", reports, "No legal due diligence report."),
            valuation,
            surveySection,
            Register("litigation", "Litigation", "Litigation", "No court record search has been recorded."),
            Register("approvals", "Approvals", "Approval", "No approval record has been recorded."),
        ];

        var titleLog = await Db.TitleHistory.AsNoTracking().Where(h => h.PropertyId == p.Id).OrderBy(h => h.Seq).ToListAsync();
        var ids = reports.Select(r => r.Id).ToList();
        var reportLog = await Db.ReportHistory.AsNoTracking().Where(h => ids.Contains(h.ReportId)).OrderBy(h => h.ReportId).ThenBy(h => h.Seq).ToListAsync();
        var history = titleLog.Select(h => new { at = h.At, actor = h.Actor, action = h.Action, subject = h.InstrumentId, comment = h.Comment })
            .Concat(reportLog.Select(h => new { at = h.At, actor = h.Actor, action = h.Action, subject = h.ReportId, comment = h.Comment }))
            .OrderByDescending(h => h.at).ToList();

        var actions = new List<string>();
        if (chain.Count == 0) actions.Add("Record how the current owner acquired the property");
        if (chain.Any(i => i.Status == "Pending verification")) actions.Add("Have the recorded transfers verified");
        if (result.Observations.Any(o => o.Severity == "High")) actions.Add("Resolve the title observations");
        if (!reports.Any(r => r.Template == "legal")) actions.Add("Prepare a legal due diligence report");
        if (!reports.Any(r => r.Template == "valuation")) actions.Add("Prepare a valuation report");

        return Ok(new
        {
            propertyId = p.Id, propertyName = p.Name, sample = p.IsSample, persistent = true, generatedAt = DateTime.UtcNow,
            completeness = new { done = sections.Count(s => s.Status != "Not available"), total = sections.Count },
            holders = result.Holders, sections,
            observations = owner ? [] : result.Observations,
            history = owner ? history.Take(0) : history,
            actions = owner ? [] : actions,
            drafts = catalog.DocumentTypes.Where(t => !owner && drafted.Contains(t.Id)).Select(t => t.Name),
        });
    }
}
