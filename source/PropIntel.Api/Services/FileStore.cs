using System.Security.Cryptography;

namespace PropIntel.Api.Services;

/// <summary>Keeps document files in a folder outside the website. Names on disk come from the server only.</summary>
public class FileStore(IConfiguration config, IHostEnvironment host)
{
    public const int MaxBytes = 10 * 1024 * 1024;
    private readonly string _folder = config["Storage:Path"] is { Length: > 0 } path ? path : Path.Combine(host.ContentRootPath, "App_Data", "documents");

    /// <summary>The type is read from the first bytes, not taken from the name or the browser.</summary>
    public static string? TypeOf(ReadOnlySpan<byte> content) =>
        content.StartsWith("%PDF-"u8) ? "application/pdf"
        : content.StartsWith((ReadOnlySpan<byte>)[0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]) ? "image/png"
        : content.StartsWith((ReadOnlySpan<byte>)[0xFF, 0xD8, 0xFF]) ? "image/jpeg"
        : null;

    public static string Fingerprint(byte[] content) => Convert.ToHexStringLower(SHA256.HashData(content));

    public async Task Save(string id, byte[] content)
    {
        Directory.CreateDirectory(_folder);
        await using var file = new FileStream(Path.Combine(_folder, id), FileMode.CreateNew);
        await file.WriteAsync(content);
    }

    /// <summary>Whether the stored file is there. A certificate read earlier may still be remembered after its file is lost.</summary>
    public bool Exists(string id) => File.Exists(Path.Combine(_folder, id));

    public async Task<byte[]?> Read(string id)
    {
        var path = Path.Combine(_folder, id);
        return File.Exists(path) ? await File.ReadAllBytesAsync(path) : null;
    }
}
