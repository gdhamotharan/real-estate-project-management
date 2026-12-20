using PropIntel.Api.Data;

namespace PropIntel.Api.Services;

public record ReadinessItem(string Text, bool Done);

/// <summary>
/// What is still outstanding before a transaction, judged only from what has been recorded.
/// It is a checklist, not a clearance of title.
/// </summary>
public static class Readiness
{
    /// <summary>An encumbrance search older than this no longer counts as current.</summary>
    public const int SearchMonths = 6;

    public static List<ReadinessItem> Check(Property property, List<TitleInstrument> instruments, List<DocumentFile> files, List<LegalRecord> records, List<Report> reports)
    {
        var title = TitleChain.Analyse(property, instruments);
        var live = records.Where(r => r.Status != "Withdrawn").ToList();
        var verified = live.Where(r => r.Status == "Verified").ToList();
        var since = Clock.Today.AddMonths(-SearchMonths).ToString("yyyy-MM-dd");
        // An open item counts against readiness as soon as it is entered, verified or not.
        bool NoneOpen(string kind) => !live.Any(r => r.Kind == kind && r.Finding == "Open");
        bool Finalized(string template) => reports.Any(r => r.Template == template && r.Status == "Finalized");

        return
        [
            new("Ownership transfers are recorded", title.Chain.Count > 0),
            new("Every recorded transfer is verified", title.Chain.Count > 0 && title.Chain.All(i => i.Status == "Verified")),
            new("No serious title observation is open", title.Chain.Count > 0 && !title.Observations.Any(o => o.Severity == "High")),
            new("A document has been uploaded and verified", files.Any(f => f.Status == "Verified")),
            new("A verified encumbrance record covers the last six months", verified.Any(r => r.Kind == "Encumbrance" && string.CompareOrdinal(r.DateTo, since) >= 0)),
            new("No encumbrance is open", verified.Any(r => r.Kind == "Encumbrance") && NoneOpen("Encumbrance")),
            new("A court record search is verified", verified.Any(r => r.Kind == "Litigation")),
            new("No court case is open", verified.Any(r => r.Kind == "Litigation") && NoneOpen("Litigation")),
            new("Approvals are verified and none is outstanding", verified.Any(r => r.Kind == "Approval") && NoneOpen("Approval")),
            new("The legal due diligence report is finalized", Finalized("legal")),
            new("The valuation report is finalized", Finalized("valuation")),
        ];
    }
}
