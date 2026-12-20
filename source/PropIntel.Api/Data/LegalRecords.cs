using System.Text.Json.Serialization;

namespace PropIntel.Api.Data;

/// <summary>
/// An encumbrance, court case or approval entered by staff from a document. It is not edited:
/// a mistake is withdrawn and entered again.
/// </summary>
public class LegalRecord
{
    public string Id { get; set; } = "";
    public string PropertyId { get; set; } = "";
    public string Kind { get; set; } = "";
    public string Type { get; set; } = "";
    public string Reference { get; set; } = "";
    /// <summary>Registration office, court or approving authority.</summary>
    public string Authority { get; set; } = "";
    public string Party { get; set; } = "";
    public decimal? Amount { get; set; }
    /// <summary>ISO dates. For an encumbrance search, the period it covers ends at DateTo.</summary>
    public string Date { get; set; } = "";
    public string DateTo { get; set; } = "";
    public string Finding { get; set; } = "";
    public string Notes { get; set; } = "";
    /// <summary>The uploaded document this was taken from.</summary>
    public string FileId { get; set; } = "";
    public string Status { get; set; } = "Pending verification";
    public string RecordedBy { get; set; } = "";
    public DateTime RecordedAt { get; set; }
    public string VerifiedBy { get; set; } = "";
}

public class LegalEvent
{
    [JsonIgnore] public long Seq { get; set; }
    public string RecordId { get; set; } = "";
    [JsonIgnore] public string PropertyId { get; set; } = "";
    public DateTime At { get; set; }
    public string Actor { get; set; } = "";
    public string Action { get; set; } = "";
    public string Comment { get; set; } = "";
}

/// <summary>A certificate read by software. Its items wait for a person; nothing here is a record yet.</summary>
public class Extraction
{
    public long Id { get; set; }
    public string PropertyId { get; set; } = "";
    public string FileId { get; set; } = "";
    public string Reader { get; set; } = "";
    public string ReaderVersion { get; set; } = "";
    /// <summary>What the reader returned, as it returned it.</summary>
    public string Result { get; set; } = "";
    public string CreatedBy { get; set; } = "";
    public DateTime CreatedAt { get; set; }
    public List<ExtractionItem> Items { get; set; } = [];
}

/// <summary>One proposed record: what the reader proposed, what the person changed, and what they decided.</summary>
public class ExtractionItem
{
    public long ExtractionId { get; set; }
    public int N { get; set; }
    public string Target { get; set; } = "";
    /// <summary>"mine" when the entry names this property's plot, flat or sub-division; "related" when it may; "share" when it is
    /// about another person's undivided share of the same plot; "other" when it names another.</summary>
    public string Relation { get; set; } = "mine";
    public string Original { get; set; } = "";
    public string Corrected { get; set; } = "";
    /// <summary>Empty while waiting; "Accepted" or "Rejected".</summary>
    public string Decision { get; set; } = "";
    /// <summary>The title entry or legal record made from it, or the one that already had this document.</summary>
    public string RecordId { get; set; } = "";
    public string DecidedBy { get; set; } = "";
    public DateTime? DecidedAt { get; set; }
}
