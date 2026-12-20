namespace PropIntel.Api.Services;

/// <summary>
/// When a step runs. Steps of one stage run in parallel; a later stage waits for the earlier ones.
/// The mock API has the same rules in server/stages.js.
/// </summary>
public static class StageRules
{
    public const int MaxStage = 20;

    /// <summary>
    /// "with" a stage: in parallel with it. "after" a stage: one after another, behind it. "first": before everything.
    /// Gives the stage and the new stage of any other step, or null if it cannot be done. The order of the other steps
    /// never changes; the stages behind only make room when the place is taken.
    /// </summary>
    public static (int Stage, Func<int, int> Move)? Place(string run, int at, IReadOnlyCollection<int> others)
    {
        if (run == "with") return others.Contains(at) ? (at, s => s) : null;
        if (run == "first") at = 0;
        else if (run != "after" || !others.Contains(at)) return null;
        var taken = others.Contains(at + 1);
        int Shift(int s) => taken && s > at ? s + 1 : s;
        var order = others.Select(Shift).Append(at + 1).Distinct().Order().ToList();
        if (order[^1] <= MaxStage) return (at + 1, Shift);
        // Out of numbers: close the gaps.
        return order.Count > MaxStage ? null : (order.IndexOf(at + 1) + 1, s => order.IndexOf(Shift(s)) + 1);
    }
}
