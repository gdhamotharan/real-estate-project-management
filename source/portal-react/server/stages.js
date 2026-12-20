// When a step runs. Steps of one stage run in parallel; a later stage waits for the earlier ones.
// The .NET API has the same rules in Services/StageRules.cs. The pages use this file too.
export const MAX_STAGE = 20;

// run "with" (at = a stage): in parallel with that stage. run "after": one after another, behind that stage.
// run "first": before everything. `others` are the stages of the other steps.
// Returns { stage, move } where move gives the new stage of any other step, or null if it cannot be done.
// The order of the other steps never changes; the stages behind only make room when the place is taken.
export function placeStage(run, at, others) {
  const after = run === "first" ? 0 : Number(at);
  if (run === "with") return others.includes(after) ? { stage: after, move: s => s } : null;
  if (!["first", "after"].includes(run) || !Number.isInteger(after) || (run === "after" && !others.includes(after))) return null;
  const taken = others.includes(after + 1), shift = s => (taken && s > after ? s + 1 : s), used = [after + 1, ...others.map(shift)];
  if (Math.max(...used) <= MAX_STAGE) return { stage: after + 1, move: shift };
  // Out of numbers: close the gaps.
  const order = [...new Set(used)].sort((a, b) => a - b);
  return order.length > MAX_STAGE ? null : { stage: order.indexOf(after + 1) + 1, move: s => order.indexOf(shift(s)) + 1 };
}

// How a step runs now, in the words above.
export function runOf(stage, others) {
  if (others.includes(stage)) return { run: "with", at: stage };
  const before = others.filter(s => s < stage);
  return before.length ? { run: "after", at: Math.max(...before) } : { run: "first", at: 0 };
}
