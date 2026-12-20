using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record RegisterFound(List<string>? Keys);

/// <summary>
/// The Encumbrance Certificates of a project. A certificate of a survey number or a layout is uploaded once for the
/// project; every property in it is read from the same certificates. The page shows what they say together: the place,
/// the years covered and missed, and the plots, lands and shares found, which can be registered as properties of the project.
/// </summary>
public partial class ProjectsController
{
    private bool MayUpload(Project p) => Manages(p) || Roles.UploadDocuments.Split(',').Any(User.IsInRole);
    private bool MayRegister(Project p) => Manages(p) && Roles.RegisterProperty.Split(',').Any(User.IsInRole);

    private async Task<List<(DocumentFile File, Encumbrance Ec)>> CertificatesOf(Project p)
    {
        var read = new List<(DocumentFile, Encumbrance)>();
        foreach (var file in await DeedsController.FilesOf(Db, p.Id, p.PropertyIds))
            if (await DeedsController.ReadOne(store, file) is { } ec) read.Add((file, ec));
        return read;
    }

    // Whether a found plot, land or share is already a property of the organization.
    private static Property? Registered(ProjectCertificates.Found f, List<Property> all)
    {
        static string K(string s) => System.Text.RegularExpressions.Regex.Replace(s ?? "", @"\s+", "").ToUpperInvariant();
        bool Survey(Property x) => K(x.Survey).Split(',').Any(s => s.Split('/')[0] == f.Survey) && (x.Subdivision.Length == 0 ? !K(x.Survey).Contains('/') || K(x.Survey).Split(',').Contains($"{f.Survey}/{f.Subdivision}") || f.Subdivision.Length == 0 : K(x.Subdivision) == f.Subdivision);
        bool Plot(Property x) => Boundaries.PlotIds(x.Plot).Contains(f.Plot);
        return f.Kind switch
        {
            "land" => all.FirstOrDefault(x => x.Plot.Length == 0 && x.Flat.Length == 0 && Survey(x) && K(x.Subdivision) == f.Subdivision),
            "share" => all.FirstOrDefault(x => Plot(x) && Survey(x) && EcExtraction.IsShareProperty(x) && x.Owner.Split(';').Any(o => f.Holder.Split(';').Any(h => SameName.Same(o.Trim(), h.Trim())))),
            _ => all.FirstOrDefault(x => Plot(x) && Survey(x) && !EcExtraction.IsShareProperty(x)),
        };
    }

    private async Task<object> CertificatesView(Project p)
    {
        var read = await CertificatesOf(p);
        var ecs = read.Select(r => r.Ec).ToList();
        var all = await Db.Properties.AsNoTracking().ToListAsync();
        var names = all.ToDictionary(x => x.Id, x => x.Name);
        object Out(ProjectCertificates.Found f)
        {
            var known = Registered(f, all);
            return new
            {
                key = f.Key, kind = f.Kind, survey = f.Subdivision.Length > 0 ? $"{f.Survey}/{f.Subdivision}" : f.Survey, plot = f.Plot, flat = f.Flat, deeds = f.Deeds,
                years = f.FirstYear == f.LastYear ? f.FirstYear : $"{f.FirstYear}–{f.LastYear}", holder = f.Holder, extent = f.Extent, deed = f.Deed,
                registered = known?.Id, registeredName = known?.Name, inProject = known is not null && p.PropertyIds.Contains(known.Id),
                shares = f.Shares.Select(Out),
            };
        }
        var files = await Db.DocumentFiles.AsNoTracking().Where(f => f.ProjectId == p.Id || p.PropertyIds.Contains(f.PropertyId)).Where(f => f.Category == "Encumbrance" && (f.Status == "Uploaded" || f.Status == "Verified")).OrderBy(f => f.UploadedAt).ToListAsync();
        // Is every file still in the store? A lost file must be seen, not passed over.
        var lost = files.Where(f => !store.Exists(f.Id)).Select(f => f.Id).ToHashSet();
        return new
        {
            mayUpload = MayUpload(p), mayRegister = MayRegister(p),
            files = files.Select(f =>
            {
                var ec = read.FirstOrDefault(r => r.File.Sha256 == f.Sha256).Ec;
                return new
                {
                    id = f.Id, name = f.Name, fileName = f.FileName, size = f.Size, uploadedBy = f.UploadedBy, uploadedAt = f.UploadedAt, status = f.Status, checkedBy = f.ReviewedBy,
                    mayVerify = f.ProjectId == p.Id && f.Status == "Uploaded" && Roles.CheckTitle.Split(',').Any(User.IsInRole) && TitleChain.NameKey(f.UploadedBy) != TitleChain.NameKey(Me),
                    propertyId = f.PropertyId, property = names.GetValueOrDefault(f.PropertyId, ""),
                    read = ec is not null && !lost.Contains(f.Id), missing = lost.Contains(f.Id), sro = ec?.Sro ?? "", survey = ec?.Survey ?? "", period = ec?.Period ?? "", entries = ec?.Entries.Count ?? 0,
                };
            }),
            facts = ProjectCertificates.Facts(ecs).Select(f => new { name = f.Name, value = f.Value, certificates = f.Certificates, of = f.Of, others = f.Others }),
            coverage = ProjectCertificates.Covered(ecs, Clock.Day).Select(c => new { survey = c.Survey, from = c.From, to = c.To, certificates = c.Certificates, thirtyYears = c.ThirtyYears, neededFrom = c.NeededFrom, gaps = c.Gaps.Select(g => new { from = g.From, to = g.To, days = g.Days }) }),
            found = ProjectCertificates.Properties(ecs).Select(Out),
        };
    }

    [HttpGet("projects/{projectId}/certificates"), OwnerAllowed]
    public async Task<IActionResult> Certificates(string projectId) =>
        await Mine(projectId) is { } p ? Ok(await CertificatesView(p)) : Fail(404, "Project not found");

    /// <summary>
    /// Everyone named in the certificates of the project, and who sold to whom, deed by deed. `at` narrows it to a
    /// sub-division, a plot or a share found in them; for one plot the latest buyer is marked.
    /// </summary>
    [HttpGet("projects/{projectId}/certificates/people"), OwnerAllowed]
    public async Task<IActionResult> CertificatePeople(string projectId, [FromQuery] string? q, [FromQuery] string? at)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        var where = Clean(at, 80);
        var seen = new HashSet<string>();
        var deeds = new List<Deed>();
        var sources = 0;
        foreach (var (file, ec) in await CertificatesOf(p))
        {
            sources++;
            var n = 0;
            foreach (var e in ec.Entries)
                if ((where.Length == 0 || ProjectCertificates.About(e, where)) && seen.Add(DeedPeople.SameEntry(e)))
                    deeds.Add(DeedPeople.FromEntry(e, ec.Sro, "mine", file.Name, ++n));
        }
        return Ok(new { sources, at = where, view = DeedPeople.View(deeds, Clean(q, 100), where.StartsWith("P|", StringComparison.Ordinal) || where.StartsWith("S|", StringComparison.Ordinal)) });
    }

    /// <summary>The deeds of a sub-division, a plot or a share found in the project's certificates, oldest first.</summary>
    [HttpGet("projects/{projectId}/certificates/history"), OwnerAllowed]
    public async Task<IActionResult> CertificateHistory(string projectId, [FromQuery] string? at)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        var where = Clean(at, 80);
        if (where.Length == 0) return Fail(400, "Choose a sub-division or a plot");
        var read = await CertificatesOf(p);
        var lines = DeedHistory.Build(read.Select(r => r.Ec), entries => [.. entries.Select(e => ProjectCertificates.About(e, where) ? "mine" : null)]);
        return Ok(new { certificates = read.Count, registers = false, items = lines.Select(l => new { line = l, recorded = (object?)null }) });
    }

    /// <summary>A certificate for the whole project. A file that is not a certificate from TNREGINET is refused: it belongs under a property's documents.</summary>
    [HttpPost("projects/{projectId}/certificates"), OneAtATime("project", "projectId"), OwnerAllowed]
    [RequestSizeLimit(FileStore.MaxBytes + 64 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = FileStore.MaxBytes + 64 * 1024)]
    public async Task<IActionResult> UploadCertificate(string projectId, IFormFile? file, [FromForm] string? name)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (!MayUpload(p)) return Fail(403, "You do not have permission to do this");
        if (file is null || file.Length == 0) return Fail(400, "Choose a file");
        if (file.Length > FileStore.MaxBytes) return Fail(400, "The file is larger than 10 MB");
        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var content = memory.ToArray();
        Encumbrance? ec = null;
        if (content.AsSpan().StartsWith("%PDF-"u8)) try { ec = EcReader.Read(content); } catch (Exception) { }
        if (ec is not { Certificate: true }) return Fail(422, "This file is not an Encumbrance Certificate from TNREGINET. Use the certificate PDF as downloaded, not a scan or photo.");
        var print = FileStore.Fingerprint(content);
        if (await Db.DocumentFiles.AnyAsync(f => (f.ProjectId == p.Id || p.PropertyIds.Contains(f.PropertyId)) && f.Sha256 == print && f.Status != "Withdrawn"))
            return Fail(409, "This certificate is already uploaded for this project");
        var (from, to) = EcExtraction.Period(ec.Period);
        var years = from.Length >= 4 && to.Length >= 4 ? $" {from[..4]}–{to[..4]}" : "";
        var original = new string(Path.GetFileName(file.FileName).Where(c => !char.IsControl(c)).ToArray());
        var record = new DocumentFile
        {
            Id = $"FILE-{await Db.Next("file_number"):000000}", ProjectId = p.Id, Category = "Encumbrance", ContentType = "application/pdf", Size = content.Length, Sha256 = print,
            Name = Clean(name, 150) is { Length: > 0 } given ? given : Clean($"EC survey {ec.Survey}{years} ({ec.Sro})", 150),
            FileName = Clean(original, 150) is { Length: > 0 } n ? n : "certificate.pdf", UploadedBy = Me, UploadedAt = DateTime.UtcNow,
        };
        await store.Save(record.Id, content);
        Db.Add(record);
        Db.Add(new FileEvent { FileId = record.Id, At = DateTime.UtcNow, Actor = Me, Action = "Uploaded", Comment = $"For project {p.Id}" });
        Log(p, "", "Certificate uploaded", record.Name);
        await Db.SaveChangesAsync();
        return Created201(await CertificatesView(p));
    }

    [HttpGet("projects/{projectId}/certificates/{fileId}/download"), OwnerAllowed]
    public async Task<IActionResult> DownloadCertificate(string projectId, string fileId)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (await Db.DocumentFiles.AsNoTracking().FirstOrDefaultAsync(f => f.Id == fileId && (f.ProjectId == p.Id || p.PropertyIds.Contains(f.PropertyId))) is not { } record) return Fail(404, "Document not found");
        var content = await store.Read(record.Id);
        if (content is null) return Fail(410, "The stored file is missing");
        if (FileStore.Fingerprint(content) != record.Sha256) return Fail(409, "The stored file has changed since it was uploaded");
        return File(content, record.ContentType, record.FileName);
    }

    /// <summary>A second person confirms a certificate of the project is the one downloaded: records made from it can then be verified.</summary>
    [HttpPost("projects/{projectId}/certificates/{fileId}/verify"), OneAtATime("project", "projectId"), OwnerAllowed]
    public async Task<IActionResult> VerifyCertificate(string projectId, string fileId)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (!Roles.CheckTitle.Split(',').Any(User.IsInRole)) return Fail(403, "You do not have permission to do this");
        if (await Db.DocumentFiles.FirstOrDefaultAsync(f => f.Id == fileId && f.ProjectId == p.Id) is not { } record) return Fail(404, "Document not found");
        if (record.Status != "Uploaded") return Fail(409, "This document has already been checked");
        if (TitleChain.NameKey(record.UploadedBy) == TitleChain.NameKey(Me)) return Fail(400, "Someone other than the person who uploaded it must check it");
        (record.Status, record.ReviewedBy, record.ReviewedAt) = ("Verified", Me, DateTime.UtcNow);
        Db.Add(new FileEvent { FileId = record.Id, At = DateTime.UtcNow, Actor = Me, Action = "Verified" });
        await Db.SaveChangesAsync();
        return Ok(await CertificatesView(p));
    }

    /// <summary>Registers the chosen plots, lands and shares as properties of the project, with what the certificates say about each. One already registered is only added to the project.</summary>
    [HttpPost("projects/{projectId}/certificates/register"), OneAtATime("project", "projectId"), OwnerAllowed]
    public async Task<IActionResult> RegisterFromCertificates(string projectId, RegisterFound input)
    {
        if (await Mine(projectId) is not { } p) return Fail(404, "Project not found");
        if (!MayRegister(p)) return Fail(403, "Only the project manager can do this");
        var ecs = (await CertificatesOf(p)).Select(r => r.Ec).ToList();
        var top = ProjectCertificates.Properties(ecs);
        var found = top.SelectMany(f => f.Shares.Prepend(f)).ToDictionary(f => f.Key);
        // "G|60|18" is a whole sub-division: every plot in it as it stands, or the land itself where its deeds name no plot.
        var keys = (input.Keys ?? []).SelectMany(k =>
        {
            if (!k.StartsWith("G|", StringComparison.Ordinal)) return [k];
            var inside = top.Where(f => $"G|{f.Survey}|{f.Subdivision}" == k).ToList();
            var plots = inside.Where(f => f.Kind == "plot").Select(f => f.Key).ToList();
            return plots.Count > 0 ? plots : inside.Select(f => f.Key).DefaultIfEmpty(k).ToList();
        }).Distinct().ToList();
        if (keys.Count is 0 or > 200) return Fail(400, "Choose up to 200 properties");
        var facts = ProjectCertificates.Facts(ecs).ToDictionary(f => f.Name, f => f.Value);
        var all = await Db.Properties.ToListAsync();
        var added = new List<string>();
        foreach (var key in keys)
        {
            if (!found.TryGetValue(key, out var f)) return Fail(400, "Choose from the properties found in the certificates");
            var property = Registered(f, all);
            if (property is null)
            {
                var place = f.Street.Length > 0 ? f.Street : f.Village;
                var survey = f.Subdivision.Length > 0 ? $"{f.Survey}/{f.Subdivision}" : f.Survey;
                property = new Property
                {
                    Id = $"PROP-{Clock.Now.Year}-{await Db.Next("property_number"):00000}", Type = f.Type,
                    Name = Clean(f.Kind switch { "land" => $"Land in survey {survey}, {f.Village}", "share" => $"{(f.Flat.Length > 0 ? $"Flat {f.Flat}" : "Share")} in plot {f.Plot}, {place}", _ => $"Plot {f.Plot}, {place}" }),
                    Address = Clean(string.Join(", ", new[] { f.Kind == "land" ? "" : $"Plot {f.Plot}", f.Street, f.Village, facts.GetValueOrDefault("Taluk", ""), facts.GetValueOrDefault("District", "") }.Where(x => x.Length > 0).Distinct())),
                    Owner = Clean(f.Holder.Length > 0 && !f.Holder.EndsWith("share holders") ? f.Holder : "Not known from the certificates"),
                    Survey = f.Survey, Subdivision = Clean(f.Subdivision, 40), Plot = Clean(f.Plot, 40), Flat = Clean(f.Flat, 40), Area = Clean(f.Extent),
                    Village = Clean(f.Village), Taluk = Clean(facts.GetValueOrDefault("Taluk", "")), District = Clean(facts.GetValueOrDefault("District", "")), Sro = Clean(f.Sro),
                };
                Db.Add(property);
                all.Add(property);
            }
            if (p.PropertyIds.Contains(property.Id)) continue;
            // The new property gets the project's property steps, as they stand now.
            var shape = ShapeOf(p) ?? DefinitionsOf(p.Steps.Where(s => s.PropertyId.Length > 0)).Where(d => d.Scope == "property").ToList();
            if (shape.Count == 0) shape = (await AllTypes()).FirstOrDefault(t => t.Code == p.Type)?.Steps.Where(d => d.Scope == "property").ToList() ?? [];
            var made = StepsFor(p.Id, shape.Where(d => d.Scope == "property"), [property.Id], id => Kind(all.First(x => x.Id == id).Type), p.Steps.Count);
            await RoleNeeded(made);
            p.Steps.AddRange(made);
            if (p.Steps.Count > MaxSteps) return Fail(409, $"A project can have {MaxSteps} steps");
            p.PropertyIds = [.. p.PropertyIds, property.Id];
            Log(p, "", "Property added", $"{property.Id} · {property.Name} · from the certificates");
            added.Add(property.Id);
        }
        await SetDates(p);
        await Db.SaveChangesAsync();
        return Ok(new { added, project = await View(p), certificates = await CertificatesView(p) });
    }
}
