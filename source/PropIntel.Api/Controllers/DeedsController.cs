using System.Collections.Concurrent;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

/// <summary>
/// What the deeds of a property tell beyond its own title: everyone named in them, and the plots around it.
/// Read from the certificates uploaded for the property and from its ownership register. Nothing here is a record:
/// it is worked out each time, so a corrected register or a new certificate shows at once.
/// </summary>
public class DeedsController(AppDb db, FileStore store) : ApiControllerBase(db)
{
    // A certificate is read once for each content; files are never changed after upload.
    static readonly ConcurrentDictionary<string, Encumbrance?> Read = new();

    /// <summary>`Own` is false for a certificate of the property's project, not uploaded on the property itself.</summary>
    record Source(string Name, int Entries, string Period, string Id = "", bool Own = true);

    /// <summary>A stored file read as a certificate; null when it is damaged, protected or not a certificate. Read once for each content.</summary>
    internal static async Task<Encumbrance?> ReadOne(FileStore store, DocumentFile file)
    {
        if (file.ContentType != "application/pdf") return null;
        if (Read.Count > 500) Read.Clear();
        if (!Read.TryGetValue(file.Sha256, out var ec))
        {
            var content = await store.Read(file.Id);
            ec = null;
            if (content is not null && FileStore.Fingerprint(content) == file.Sha256) try { ec = EcReader.Read(content); } catch (Exception) { }
            Read[file.Sha256] = ec;
        }
        return ec is { Certificate: true } ? ec : null;
    }

    /// <summary>The certificate files of a project: those uploaded for the project, and those of its properties. One content counts once.</summary>
    internal static async Task<List<DocumentFile>> FilesOf(AppDb db, string projectId, IReadOnlyCollection<string> propertyIds) =>
        [.. (await db.DocumentFiles.AsNoTracking().Where(f => (f.ProjectId == projectId || propertyIds.Contains(f.PropertyId)) && (f.Status == "Uploaded" || f.Status == "Verified") && f.ContentType == "application/pdf")
            .OrderBy(f => f.UploadedAt).ToListAsync()).GroupBy(f => f.Sha256).Select(g => g.First())];

    /// <summary>A stored file of the property, or a certificate of a project the property is in.</summary>
    internal static async Task<DocumentFile?> FileFor(AppDb db, string propertyId, string fileId)
    {
        if (await db.DocumentFiles.FirstOrDefaultAsync(f => f.Id == fileId) is not { } file) return null;
        if (file.PropertyId == propertyId) return file;
        if (file.Category != "Encumbrance") return null;
        var projects = (await db.Projects.AsNoTracking().Select(p => new { p.Id, p.PropertyIds }).ToListAsync()).Where(p => p.PropertyIds.Contains(propertyId));
        return projects.Any(p => file.ProjectId == p.Id || (file.PropertyId.Length > 0 && p.PropertyIds.Contains(file.PropertyId))) ? file : null;
    }

    /// <summary>
    /// The certificates a property is read from, oldest upload first: its own, and those of the projects it is in,
    /// since a certificate of a survey number or a layout covers every property in it. Files that are not certificates are left out.
    /// </summary>
    internal static async Task<List<(DocumentFile File, Encumbrance Ec)>> Certificates(AppDb db, FileStore store, string propertyId)
    {
        var projects = (await db.Projects.AsNoTracking().Select(p => new { p.Id, p.PropertyIds }).ToListAsync()).Where(p => p.PropertyIds.Contains(propertyId)).ToList();
        var own = await db.DocumentFiles.AsNoTracking().Where(f => f.PropertyId == propertyId && (f.Status == "Uploaded" || f.Status == "Verified") && f.ContentType == "application/pdf").OrderBy(f => f.UploadedAt).ToListAsync();
        var files = new List<DocumentFile>(own);
        foreach (var p in projects) files.AddRange(await FilesOf(db, p.Id, p.PropertyIds));
        var result = new List<(DocumentFile, Encumbrance)>();
        foreach (var file in files.GroupBy(f => f.Sha256).Select(g => g.First()))
            if (await ReadOne(store, file) is { } ec) result.Add((file, ec));
        return result;
    }

    private async Task<(List<Deed> Deeds, List<Source> Sources)> DeedsOf(Property property)
    {
        var deeds = new List<Deed>();
        var sources = new List<Source>();
        var seen = new HashSet<string>();
        var read = new List<(EcEntry Entry, string Sro, string File, int N)>();
        foreach (var (file, ec) in await Certificates(Db, store, property.Id))
        {
            sources.Add(new(file.Name, ec.Entries.Count, ec.Period, file.Id, file.PropertyId == property.Id));
            var n = 0;
            foreach (var e in ec.Entries)
                // The same entry in two certificates of overlapping periods is one entry.
                if (seen.Add(DeedPeople.SameEntry(e))) read.Add((e, ec.Sro, file.Name, ++n));
        }
        // Whose share of a plot is whose is seen across all the certificates together.
        var relations = EcExtraction.Relations([.. read.Select(r => r.Entry)], property, await ExtractionController.OwnDocs(Db, property.Id, property));
        foreach (var ((e, sro, name, n), relation) in read.Zip(relations)) deeds.Add(DeedPeople.FromEntry(e, sro, relation, name, n));
        // Transfers typed into the ownership register that no certificate shows.
        var docs = deeds.Select(d => d.Doc).ToHashSet();
        foreach (var t in await Db.TitleInstruments.AsNoTracking().Where(t => t.PropertyId == property.Id && t.Status != "Withdrawn").OrderBy(t => t.Date).ToListAsync())
            if (t.DocumentNo.Length == 0 || !docs.Contains(DeedPeople.DocKey(t.DocumentNo)))
                deeds.Add(new(t.Id, DeedPeople.DocKey(t.DocumentNo), t.Date, t.Type, "transfer", t.From, t.To, "", t.Survey, "", t.Extent?.ToString(System.Globalization.CultureInfo.InvariantCulture) ?? "", "", "", "mine", "Ownership register"));
        return (deeds, sources);
    }

    /// <summary>Everyone named in the deeds of the property. `all` takes in every entry of its certificates, also those about other plots.</summary>
    [HttpGet("deed-people/{id}")]
    public async Task<IActionResult> People(string id, [FromQuery] string? q, [FromQuery] bool all = false)
    {
        if (await Find(id) is not { } property) return Fail(404, "Property not found");
        var (deeds, sources) = await DeedsOf(property);
        var shown = all ? deeds : deeds.Where(d => d.Relation != "other").ToList();
        return Ok(new { sources, all, others = deeds.Count(d => d.Relation == "other"), view = DeedPeople.View(shown, Clean(q, 100)) });
    }

    /// <summary>The deeds about the property, oldest first, with the deed each came from and whether it is already in the registers.</summary>
    [HttpGet("deed-history/{id}")]
    public async Task<IActionResult> History(string id, [FromQuery] bool related = false)
    {
        if (await Find(id) is not { } property) return Fail(404, "Property not found");
        var certificates = await Certificates(Db, store, id);
        var ownDocs = await ExtractionController.OwnDocs(Db, id, property);
        var lines = DeedHistory.Build(certificates.Select(c => c.Ec), entries => [.. EcExtraction.Relations(entries, property, ownDocs).Select(r => r == "mine" || (related && r == "related") ? r : null)]);
        var titles = await Db.TitleInstruments.AsNoTracking().Where(t => t.PropertyId == id && t.Status != "Withdrawn" && t.DocumentNo != "").Select(t => new { t.DocumentNo, t.Id, t.Status }).ToListAsync();
        var legal = await Db.LegalRecords.AsNoTracking().Where(r => r.PropertyId == id && r.Status != "Withdrawn" && r.Reference != "").Select(r => new { DocumentNo = r.Reference, r.Id, r.Status }).ToListAsync();
        var recorded = titles.Concat(legal).GroupBy(x => DeedPeople.DocKey(x.DocumentNo)).ToDictionary(g => g.Key, g => new { id = g.First().Id, status = g.First().Status });
        // `registers` says the answer is about one property, so a deed without a record is marked as not recorded yet.
        return Ok(new { certificates = certificates.Count, registers = true, items = lines.Select(l => new { line = l, recorded = recorded.GetValueOrDefault(l.Doc) }) });
    }

    /// <summary>The plots around the property, drawn from the boundaries in its certificates, and what its own deeds say lies around it.</summary>
    [HttpGet("layout/{id}")]
    public async Task<IActionResult> Plan(string id)
    {
        if (await Find(id) is not { } property) return Fail(404, "Property not found");
        var (deeds, sources) = await DeedsOf(property);
        var survey = property.Subdivision.Length > 0 ? $"{property.Survey}/{property.Subdivision}" : property.Survey;
        return Ok(new { sources, plot = property.Plot, own = Layout.Own(deeds), layout = Layout.Build(deeds, property.Plot, survey) });
    }
}
