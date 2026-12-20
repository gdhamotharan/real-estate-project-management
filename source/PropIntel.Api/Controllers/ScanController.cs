using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public class ScanController(AppDb db, ClaudeExtractor extractor, ILogger<ScanController> log) : ApiControllerBase(db)
{
    const int MaxPdf = 10 * 1024 * 1024, MaxPicture = 5 * 1024 * 1024;

    /// <summary>
    /// Reads a scanned document with an AI service so the Register property form can be filled. The file leaves
    /// this server, so the person must agree first; who sent it is logged. Nothing is saved.
    /// </summary>
    [HttpPost("scan-reading")]
    [Authorize(Roles = Roles.RegisterProperty)]
    [RequestSizeLimit(MaxPdf + 64 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = MaxPdf + 64 * 1024)]
    public async Task<IActionResult> Read(IFormFile? file, [FromForm] string? consent, CancellationToken cancel)
    {
        if (consent != "yes") return Fail(400, "Agree to send the file to the AI service first");
        if (file is null || file.Length == 0) return Fail(400, "Choose a file");
        using var memory = new MemoryStream();
        await file.CopyToAsync(memory, cancel);
        var content = memory.ToArray();
        var type = content.AsSpan().StartsWith("%PDF-"u8) ? "application/pdf"
            : content.AsSpan().StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47]) ? "image/png"
            : content.AsSpan().StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF]) ? "image/jpeg" : "";
        if (type.Length == 0) return Fail(400, "Upload a PDF, JPG or PNG file");
        if (content.Length > (type == "application/pdf" ? MaxPdf : MaxPicture)) return Fail(400, "The file is too large: 10 MB for a PDF, 5 MB for a picture");

        var connection = await Db.Integrations.AsNoTracking().FirstOrDefaultAsync(i => i.Key == ITextExtractor.Connection, cancel);
        try
        {
            var reading = await extractor.ReadScan(content, type, connection, cancel);
            log.LogInformation("{User} sent a {Type} scan of {Bytes} bytes to the AI service", Me, type, content.Length);
            return Ok(reading);
        }
        catch (ScanException e)
        {
            if (e.InnerException is not null) log.LogError(e.InnerException, "Scan reading failed");
            return Fail(e.Status, e.Message);
        }
    }
}
