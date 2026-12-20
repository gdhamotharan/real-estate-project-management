using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using PropIntel.Api.Data;
using PropIntel.Api.Security;
using PropIntel.Api.Services;

namespace PropIntel.Api.Controllers;

public class EcController(AppDb db) : ApiControllerBase(db)
{
    const int MaxBytes = 5 * 1024 * 1024;

    /// <summary>Reads an Encumbrance Certificate so the Register property form can be filled. Nothing is kept or logged.</summary>
    [HttpPost("ec-reading")]
    [Authorize(Roles = Roles.RegisterProperty)]
    [RequestSizeLimit(MaxBytes + 64 * 1024)]
    [RequestFormLimits(MultipartBodyLengthLimit = MaxBytes + 64 * 1024)]
    public async Task<IActionResult> Read(IFormFile? file)
    {
        if (file is null || file.Length == 0) return Fail(400, "Choose a file");
        if (file.Length > MaxBytes) return Fail(400, "The file is larger than 5 MB");
        using var memory = new MemoryStream();
        await file.CopyToAsync(memory);
        var content = memory.ToArray();
        if (!content.AsSpan().StartsWith("%PDF-"u8)) return Fail(400, "Choose the PDF downloaded from TNREGINET");

        Encumbrance? ec = null;
        // A damaged or protected PDF is the file's fault, not the server's.
        try { ec = EcReader.Read(content); }
        catch (Exception) { }
        return ec is { Certificate: true, Entries.Count: > 0 }
            ? Ok(ec)
            : Fail(422, "No entries could be read. Use the certificate PDF as downloaded, not a scan or photo.");
    }
}
