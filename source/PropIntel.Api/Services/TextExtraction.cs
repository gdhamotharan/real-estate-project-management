using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

/// <summary>A value the software believes it found. It is a suggestion for a person to check, never a recorded fact.</summary>
public record ExtractedField(string Name, string Value, double? Confidence = null, int? Page = null);

/// <summary>The text of each page, and any values picked out of it.</summary>
public record ExtractedText(IReadOnlyList<string> Pages, IReadOnlyList<ExtractedField> Fields);

/// <summary>
/// Reads the text of an uploaded document (OCR). No provider has been chosen, so nothing implements this yet.
/// To connect one, write a class for it and add in Program.cs:
///     builder.Services.AddSingleton&lt;ITextExtractor, YourExtractor&gt;();
/// A provider reached over the internet takes its address and key from the "ocr" connection
/// (Administration, Connections) through <see cref="ExternalApi.Client"/>.
/// </summary>
public interface ITextExtractor
{
    /// <summary>The connection in settings that belongs to this feature.</summary>
    const string Connection = "ocr";

    /// <summary>Whether it can be used now. Software running on this server may not need the connection at all.</summary>
    bool Ready(Integration? connection) => connection is { Enabled: true };

    /// <param name="content">The file as uploaded: PDF, JPG or PNG.</param>
    Task<ExtractedText> Read(byte[] content, string contentType, Integration? connection, CancellationToken cancel);
}
