using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public record FileDecision(string? Decision, string? Comment);

/// <summary>Document files of a property. Staff only; nothing is overwritten or deleted.</summary>
public class FilesController(AppDb db, FileStore store, IEnumerable<ITextExtractor> extractors, ILogger<FilesController> log) : ApiControllerBase(db)
{
    private async Task<(ITextExtractor? Reader, Integration? Connection)> TextReader()
    {
        var connection = await Db.Integrations.AsNoTracking().FirstOrDefaultAsync(i => i.Key == ITextExtractor.Connection);
        return (extractors.LastOrDefault(x => x.Ready(connection)), connection);
    }

    public static readonly string[] Categories = ["Title", "Parent document", "Revenue record", "Encumbrance", "Approval", "Tax", "Identity", "Survey", "Court", "Other"];

    private bool CanReview => Roles.CheckTitle.Split(',').Any(User.IsInRole);

    private void Log(DocumentFile file, string action, string comment = "") =>
        Db.Add(new FileEvent { FileId = file.Id, PropertyId = file.PropertyId, At = DateTime.UtcNow, Actor = Me, Action = action, Comment = comment });

    private async Task<object> View(string propertyId)
    {
        var files = await Db.DocumentFiles.AsNoTracking().Where(f => f.PropertyId == propertyId).OrderByDescending(f => f.Id).ToListAsync();
        var history = await Db.FileEvents.AsNoTracking().Where(h => h.PropertyId == propertyId).OrderBy(h => h.Seq).ToListAsync();
        // The same file on another property deserves a second look.
        var prints = files.Select(f => f.Sha256).ToList();
        var elsewhere = await Db.DocumentFiles.AsNoTracking()
            .Where(f => f.PropertyId != propertyId && f.Status != "Withdrawn" && prints.Contains(f.Sha256))
            .Select(f => new { f.Sha256, f.PropertyId }).ToListAsync();
        return new
        {
            categories = Categories,
            maxBytes = FileStore.MaxBytes,
            canReadText = (await TextReader()).Reader is not null,
            items = files.Select(f => new
            {
                id = f.Id, name = f.Name, category = f.Category, fileName = f.FileName, size = f.Size, version = f.Version, previousId = f.PreviousId,
                status = f.Status, uploadedBy = f.UploadedBy, uploadedAt = f.UploadedAt, reviewedBy = f.ReviewedBy,
                alsoOn = elsewhere.Where(x => x.Sha256 == f.Sha256).Select(x => x.PropertyId).Distinct(),
                history = history.Where(h => h.FileId == f.Id),
            }),
        };
    }

    [HttpGet("documents/{id}")]
    public async Task<IActionResult> List(string id) => await Find(id) is { } p ? Ok(await View(p.Id)) : Fail(404, "Property not found");

    [HttpPost("documents/{id}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.UploadDocuments)]
    [RequestSizeLimit(FileStore.MaxBytes + 64 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = FileStore.MaxBytes + 64 * 1024)]
    public async Task<IActionResult> Upload(string id, IFormFile? file, [FromForm] string? name, [FromForm] string? category, [FromForm] string? replaces)
    {
        if (await Find(id) is not { } p) return Fail(404, "Property not found");
        if (file is null || file.Length == 0) return Fail(400, "Choose a file");
        if (file.Length > FileStore.MaxBytes) return Fail(400, "The file is larger than 10 MB");

        DocumentFile? previous = null;
        if (Clean(replaces) is { Length: > 0 } oldId)
        {
            previous = await Db.DocumentFiles.FirstOrDefaultAsync(f => f.Id == oldId && f.PropertyId == p.Id);
            if (previous is null) return Fail(404, "Document not found");
            if (previous.Status is "Superseded" or "Withdrawn") return Fail(409, "Upload the new version against the latest one");
        }
        var title = previous?.Name ?? Clean(name, 150);
        var kind = previous?.Category ?? Clean(category);
        if (title.Length == 0) return Fail(400, "Name the document");
        if (!Categories.Contains(kind)) return Fail(400, "Choose a category");

        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var content = memory.ToArray();
        if (FileStore.TypeOf(content) is not { } type) return Fail(400, "Only PDF, JPG and PNG files are accepted");
        var print = FileStore.Fingerprint(content);
        if (await Db.DocumentFiles.AnyAsync(f => f.PropertyId == p.Id && f.Sha256 == print && f.Status != "Withdrawn"))
            return Fail(409, "This file is already uploaded for this property");

        var original = new string(Path.GetFileName(file.FileName).Where(c => !char.IsControl(c)).ToArray());
        var record = new DocumentFile
        {
            Id = $"FILE-{await Db.Next("file_number"):000000}", PropertyId = p.Id, Name = title, Category = kind,
            FileName = Clean(original, 150) is { Length: > 0 } n ? n : "document", ContentType = type, Size = content.Length, Sha256 = print,
            Version = (previous?.Version ?? 0) + 1, PreviousId = previous?.Id, UploadedBy = Me, UploadedAt = DateTime.UtcNow,
        };
        await store.Save(record.Id, content);
        Db.Add(record);
        Log(record, previous is null ? "Uploaded" : "New version uploaded");
        if (previous is not null)
        {
            previous.Status = "Superseded";
            Log(previous, "Superseded", $"Replaced by {record.Id}");
        }
        await Db.SaveChangesAsync();
        return Created201(await View(p.Id));
    }

    [HttpGet("documents/{id}/{fileId}/download")]
    public async Task<IActionResult> Download(string id, string fileId)
    {
        if (await Find(id) is null || await DeedsController.FileFor(Db, id, fileId) is not { } record) return Fail(404, "Document not found");
        var content = await store.Read(record.Id);
        if (content is null) return Fail(410, "The stored file is missing");
        if (FileStore.Fingerprint(content) != record.Sha256) return Fail(409, "The stored file has changed since it was uploaded");
        Log(record, "Downloaded");
        await Db.SaveChangesAsync();
        Response.Headers.XContentTypeOptions = "nosniff";
        Response.Headers.CacheControl = "no-store";
        return File(content, record.ContentType, record.FileName);
    }

    /// <summary>Reads the text of a file for a person to look at. Nothing is taken into the records.</summary>
    [HttpPost("documents/{id}/{fileId}/text")]
    [Authorize(Roles = Roles.UploadDocuments)]
    public async Task<IActionResult> ReadText(string id, string fileId, CancellationToken cancel)
    {
        if (await Db.DocumentFiles.FirstOrDefaultAsync(f => f.Id == fileId && f.PropertyId == id) is not { } record) return Fail(404, "Document not found");
        var (reader, connection) = await TextReader();
        if (reader is null) return Fail(503, "Text reading (OCR) is not set up yet");
        var content = await store.Read(record.Id);
        if (content is null) return Fail(410, "The stored file is missing");
        if (FileStore.Fingerprint(content) != record.Sha256) return Fail(409, "The stored file has changed since it was uploaded");

        ExtractedText text;
        try
        {
            text = await reader.Read(content, record.ContentType, connection, cancel);
        }
        catch (ScanException error)
        {
            log.LogError(error, "Text reading failed for {File}", record.Id);
            return Fail(error.Status, error.Message);
        }
        catch (Exception error) when (error is not OperationCanceledException || !cancel.IsCancellationRequested)
        {
            log.LogError(error, "Text reading failed for {File}", record.Id);
            return Fail(502, "The text could not be read");
        }
        Log(record, "Text read");
        await Db.SaveChangesAsync();
        return Ok(text);
    }

    [HttpPost("documents/{id}/{fileId}"), OneAtATime("property", "id")]
    [Authorize(Roles = Roles.UploadDocuments)]
    public async Task<IActionResult> Decide(string id, string fileId, FileDecision input)
    {
        if (await Db.DocumentFiles.FirstOrDefaultAsync(f => f.Id == fileId && f.PropertyId == id) is not { } record) return Fail(404, "Document not found");
        var comment = Clean(input.Comment, 1000);
        switch (input.Decision)
        {
            case "Verified" or "Rejected":
                if (!CanReview) return Fail(403, "You do not have permission to do this");
                if (record.UploadedBy == Me) return Fail(400, "Someone other than the person who uploaded it must check it");
                if (record.Status != "Uploaded") return Fail(409, "This document has already been decided");
                if (input.Decision == "Rejected" && comment.Length == 0) return Fail(400, "Give the reason");
                (record.ReviewedBy, record.ReviewedAt) = (Me, DateTime.UtcNow);
                break;
            case "Withdrawn":
                if (!CanReview && record.UploadedBy != Me) return Fail(403, "You do not have permission to do this");
                if (record.Status is "Superseded" or "Withdrawn") return Fail(409, "This document has already been decided");
                if (comment.Length == 0) return Fail(400, "Give the reason");
                break;
            default:
                return Fail(400, "Unknown action");
        }
        record.Status = input.Decision;
        Log(record, input.Decision, comment);
        await Db.SaveChangesAsync();
        return Ok(await View(id));
    }
}
