using System.Text.Json;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record ExtractionDecision(string? Decision, Proposal? Values);

/// <summary>
/// From a document to records: an uploaded Encumbrance Certificate is read, each entry is proposed as a title entry or a
/// legal record, and a person corrects, accepts or rejects each one. Accepted records start as "Pending verification".
/// </summary>
public class ExtractionController(AppDb db, FileStore store) : ApiControllerBase(db)
{
    static readonly JsonSerializerOptions Json = JsonSerializerOptions.Web;
    const string Unreadable = "No entries could be read. Use the certificate PDF as downloaded, not a scan or photo.";
    const string NotCertificate = "This file is not an Encumbrance Certificate from TNREGINET. A report or a copy made from one cannot be read here.";

    // The property's own file, or a certificate of its project: each property keeps its own reading and decisions of it.
    private async Task<DocumentFile?> File(string id, string fileId) =>
        await DeedsController.FileFor(Db, id, fileId) is { Status: "Uploaded" or "Verified" } file ? file : null;

    private void Log(DocumentFile file, string action, string comment = "") =>
        Db.Add(new FileEvent { FileId = file.Id, PropertyId = file.PropertyId, At = DateTime.UtcNow, Actor = Me, Action = action, Comment = comment });

    private async Task<object> View(Extraction x)
    {
        var header = JsonSerializer.Deserialize<Encumbrance>(x.Result, Json)!;
        return new
        {
            id = x.Id, fileId = x.FileId, reader = x.Reader, version = x.ReaderVersion, createdBy = x.CreatedBy, createdAt = x.CreatedAt,
            certificate = new { sro = header.Sro, village = header.Village, district = header.District, taluk = header.Taluk, survey = header.Survey, period = header.Period, entries = header.Entries.Count, declared = header.Declared },
            // The certificate says how many entries it holds; a difference means something was missed or read twice.
            warning = header.Declared is { } declared && declared != header.Entries.Count ? $"The certificate declares {declared} entries but {header.Entries.Count} were read. Check it against the PDF." : "",
            types = new { title = TitleChain.InstrumentTypes, legal = LegalController.Types["Encumbrance"], findings = LegalController.Findings },
            mayTitle = Roles.RecordTitle.Split(',').Any(User.IsInRole), mayLegal = Roles.RecordLegal.Split(',').Any(User.IsInRole),
            items = x.Items.OrderBy(i => i.N).Select(i => new
            {
                n = i.N, target = i.Target, relation = i.Relation, proposed = JsonSerializer.Deserialize<Proposal>(i.Original, Json),
                values = JsonSerializer.Deserialize<Proposal>(i.Corrected.Length > 0 ? i.Corrected : i.Original, Json),
                decision = i.Decision, recordId = i.RecordId, decidedBy = i.DecidedBy,
                // Read before from another certificate, or typed in: nothing more to do.
                already = i.Decision.Length == 0 && i.RecordId.Length > 0,
            }),
            // What is left to decide about this property; entries about other properties need nothing.
            open = x.Items.Count(i => i.Decision.Length == 0 && i.RecordId.Length == 0 && i.Target != "none" && Waits(i.Relation)),
        };
    }

    // Entries about other plots, or about other people's shares of the same plot, need no decision.
    static bool Waits(string relation) => relation is "mine" or "related";

    /// <summary>Documents of the ownership register in which the owner of the property is a party.</summary>
    internal static async Task<List<string>> OwnDocs(AppDb db, string id, Property property)
    {
        if (property.Owner.Length == 0) return [];
        var titles = await db.TitleInstruments.AsNoTracking().Where(t => t.PropertyId == id && t.Status != "Withdrawn" && t.DocumentNo != "").ToListAsync();
        return [.. titles.Where(t => t.From.Concat(t.To)
            .Any(n => property.Owner.Split(';', StringSplitOptions.TrimEntries).Any(o => o.Length > 0 && SameName.Same(o, n)))).Select(t => t.DocumentNo)];
    }
    private Task<List<string>> OwnDocs(string id, Property property) => OwnDocs(Db, id, property);

    private Task<Extraction?> Latest(string fileId) =>
        Db.Extractions.Include(x => x.Items).Where(x => x.FileId == fileId).OrderByDescending(x => x.Id).FirstOrDefaultAsync();

    [HttpGet("documents/{id}/{fileId}/extraction")]
    public async Task<IActionResult> Get(string id, string fileId) =>
        await File(id, fileId) is null ? Fail(404, "Document not found")
        : await Latest(fileId) is { } x ? Ok(await View(x)) : Fail(404, "This document has not been read yet");

    /// <summary>Reads the stored file. While entries of an earlier reading wait for a decision, that reading is returned instead.</summary>
    [HttpPost("documents/{id}/{fileId}/extract"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.UploadDocuments)]
    public async Task<IActionResult> Extract(string id, string fileId)
    {
        if (await File(id, fileId) is not { } file || await Find(id) is not { } property) return Fail(404, "Document not found");
        if (await Latest(fileId) is { } earlier && earlier.Items.Any(i => i.Decision.Length == 0 && i.RecordId.Length == 0 && i.Target != "none" && Waits(i.Relation))) return Ok(await View(earlier));
        var content = await store.Read(file.Id);
        if (content is null) return Fail(410, "The stored file is missing");
        if (FileStore.Fingerprint(content) != file.Sha256) return Fail(409, "The stored file has changed since it was uploaded");
        if (!content.AsSpan().StartsWith("%PDF-"u8)) return Fail(422, Unreadable);
        Encumbrance? ec = null;
        // A damaged or protected PDF is the file's fault, not the server's.
        try { ec = EcReader.Read(content); } catch (Exception) { }
        if (ec is null) return Fail(422, Unreadable);
        if (!ec.Certificate) return Fail(422, NotCertificate);

        var (from, to) = EcExtraction.Period(ec.Period);
        var proposals = ec.Entries.Count > 0 ? ec.Entries.Select(e => EcExtraction.Propose(e, ec.Sro, to)).ToList()
            : to.Length > 0 ? [EcExtraction.Search(ec.Sro, from, to)] : [];
        // Whose share is whose, and which older deed the deeds of this property name, is seen across all the certificates
        // uploaded for the property, read into records or not, and in its ownership register.
        var others = (await DeedsController.Certificates(Db, store, id)).Where(c => c.File.Id != file.Id).SelectMany(c => c.Ec.Entries).ToList();
        var ownDocs = await OwnDocs(id, property);
        var relations = ec.Entries.Count > 0 ? EcExtraction.Relations([.. ec.Entries, .. others], property, ownDocs).Take(ec.Entries.Count).ToList() : ["mine"];
        if (proposals.Count == 0) return Fail(422, Unreadable);
        // A document already in the registers of this property is not proposed twice.
        var titles = await Db.TitleInstruments.AsNoTracking().Where(t => t.PropertyId == id && t.Status != "Withdrawn" && t.DocumentNo != "").ToListAsync();
        var legal = await Db.LegalRecords.AsNoTracking().Where(r => r.PropertyId == id && r.Status != "Withdrawn" && r.Reference != "").ToListAsync();
        string Known(Proposal p) => p.DocumentNo.Length == 0 ? "" : p.Target == "title" ? titles.FirstOrDefault(t => t.DocumentNo == p.DocumentNo)?.Id ?? ""
            : p.Target == "legal" ? legal.FirstOrDefault(r => r.Reference == p.DocumentNo)?.Id ?? "" : "";
        // A document rejected for this property when another certificate was read is not asked about again.
        var rejected = await Db.Extractions.AsNoTracking().Where(e => e.PropertyId == id).SelectMany(e => e.Items).Where(i => i.Decision == "Rejected")
            .Select(i => new { i.Original, i.DecidedBy }).ToListAsync();
        var refused = rejected.Select(r => (Doc: JsonSerializer.Deserialize<Proposal>(r.Original, Json)!.DocumentNo, r.DecidedBy)).Where(r => r.Doc.Length > 0)
            .GroupBy(r => r.Doc).ToDictionary(g => g.Key, g => g.First().DecidedBy);
        var extraction = new Extraction { PropertyId = id, FileId = file.Id, Reader = EcExtraction.Reader, ReaderVersion = EcExtraction.Version, Result = JsonSerializer.Serialize(ec, Json), CreatedBy = Me, CreatedAt = DateTime.UtcNow };
        extraction.Items.AddRange(proposals.Select((p, n) => new ExtractionItem { N = n + 1, Target = p.Target, Relation = relations[n], Original = JsonSerializer.Serialize(p, Json), RecordId = Known(p) }));
        // Only for entries that may be about it: one that is clearly about it is asked about again.
        foreach (var i in extraction.Items.Where(i => i.RecordId.Length == 0 && i.Relation == "related"))
            if (refused.TryGetValue(proposals[i.N - 1].DocumentNo, out var by)) (i.Decision, i.DecidedBy, i.DecidedAt) = ("Rejected", by, DateTime.UtcNow);
        Db.Add(extraction);
        Log(file, "Entries read", $"{proposals.Count} entries");
        await Db.SaveChangesAsync();
        return Created201(await View(extraction));
    }

    /// <summary>Accepts an entry, with the person's corrections, as a record of the property; or rejects it.</summary>
    [HttpPost("documents/{id}/{fileId}/extraction/{n:int}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.UploadDocuments)]
    public async Task<IActionResult> Decide(string id, string fileId, int n, ExtractionDecision input)
    {
        if (await File(id, fileId) is not { } file || await Find(id) is not { } property) return Fail(404, "Document not found");
        if (await Latest(fileId) is not { } x || x.Items.FirstOrDefault(i => i.N == n) is not { } item) return Fail(404, "Entry not found");
        if (item.Decision.Length > 0) return Fail(409, "This entry has already been decided");
        if (input.Decision == "Rejected")
        {
            (item.Decision, item.DecidedBy, item.DecidedAt) = ("Rejected", Me, DateTime.UtcNow);
            Log(file, "Entry rejected", $"{n}");
            await Db.SaveChangesAsync();
            return Ok(await View(x));
        }
        if (input.Decision != "Accepted") return Fail(400, "Choose a decision");
        if (item.Target == "none") return Fail(400, "This entry is not kept as a record; reject it");
        if (item.RecordId.Length > 0) return Fail(409, $"Already recorded as {item.RecordId}");
        var proposed = JsonSerializer.Deserialize<Proposal>(item.Original, Json)!;
        var v = (input.Values ?? proposed) with { Target = item.Target };
        string recordId;
        // Recorded meanwhile from another certificate of the property: the entry is that record.
        var existing = v.DocumentNo.Length == 0 ? null : item.Target == "title"
            ? (await Db.TitleInstruments.AsNoTracking().FirstOrDefaultAsync(t => t.PropertyId == id && t.Status != "Withdrawn" && t.DocumentNo == v.DocumentNo))?.Id
            : (await Db.LegalRecords.AsNoTracking().FirstOrDefaultAsync(r => r.PropertyId == id && r.Status != "Withdrawn" && r.Reference == v.DocumentNo))?.Id;
        if (existing is not null) recordId = existing;
        else if (item.Target == "title")
        {
            if (!Roles.RecordTitle.Split(',').Any(User.IsInRole)) return Fail(403, "You do not have permission to do this");
            var (record, error) = await TitlesController.Make(Db, property, new TitleInput(v.Type, v.From, v.To, v.Date, v.DocumentNo, v.Office, v.Survey, v.Extent,
                $"Encumbrance certificate {file.Id} ({file.Name}), entry {n}", null), Me);
            if (record is null) return Fail(400, error);
            recordId = record.Id;
        }
        else
        {
            if (!Roles.RecordLegal.Split(',').Any(User.IsInRole)) return Fail(403, "You do not have permission to do this");
            var party = string.Join(" to ", new[] { v.From, v.To }.Where(s => s.Length > 0));
            var (record, error) = await LegalController.Make(Db, property, new LegalInput("Encumbrance", v.Type, v.DocumentNo, v.Office, party, v.Amount, v.Date, v.DateTo, v.Finding, v.Notes, file.Id), Me);
            if (record is null) return Fail(400, error);
            recordId = record.Id;
        }
        (item.Decision, item.RecordId, item.DecidedBy, item.DecidedAt) = ("Accepted", recordId, Me, DateTime.UtcNow);
        if (v != proposed) item.Corrected = JsonSerializer.Serialize(v, Json);
        Log(file, "Entry accepted", $"{n} · {recordId}");
        await Db.SaveChangesAsync();
        return Ok(await View(x));
    }
}
