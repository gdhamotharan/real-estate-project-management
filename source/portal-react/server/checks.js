// Checklists, approvers and outside offices of steps. The .NET API has the same rules in Services/StepRules.cs.
export const MAX_CHECKS = 15;
const clean = (v, max) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// What a type or a step asks to be done before it is submitted. Returns { checks } or { error }.
export function readChecks(given) {
  const list = Array.isArray(given) ? given : [];
  if (list.length > MAX_CHECKS) return { error: "A checklist can have 15 items" };
  const checks = list.map(c => ({ text: clean(c?.text, 150), required: c?.required !== false }));
  if (checks.some(c => !c.text)) return { error: "Write each checklist item" };
  if (new Set(checks.map(c => c.text.toLowerCase())).size < checks.length) return { error: "List each checklist item once" };
  return { checks };
}

// The role that approves a step; empty means the project manager.
export const readApprover = (given, roles) => { const role = clean(given, 60); return !role || (roles.includes(role) && role !== "Project manager") ? { approver: role } : { error: "Choose who approves this step" }; };

// The items ticked when the step is submitted. `done` lists their positions.
export function tick(checks, done, by, day) {
  const set = new Set((Array.isArray(done) ? done : []).map(Number));
  if ([...set].some(i => !Number.isInteger(i) || i < 0 || i >= checks.length)) return { error: "Choose items of the checklist" };
  const next = checks.map((c, i) => ({ ...c, doneBy: set.has(i) ? c.doneBy || by : "", doneOn: set.has(i) ? c.doneOn || day : "" }));
  return next.some(c => c.required && !c.doneBy) ? { error: "Tick every required item of the checklist first" } : { checks: next };
}

// Filed with an outside office, such as a patta application at the taluk office.
export function readOutside(body, day, real) {
  const office = clean(body?.office, 150), reference = clean(body?.reference, 80), filedOn = clean(body?.filedOn, 10), expectedOn = clean(body?.expectedOn, 10);
  if (!office) return { error: "Name the office" };
  if (!real(filedOn) || filedOn > day) return { error: "Enter the date it was filed; it cannot be in the future" };
  if (expectedOn && (!real(expectedOn) || expectedOn < filedOn)) return { error: "The expected date is before the filing date" };
  return { outside: { office, reference, filedOn, expectedOn } };
}
export const officeLate = (step, day) => step.status === "Waiting outside" && !!step.outside?.expectedOn && step.outside.expectedOn < day;

// What the pre-defined types ask for. Kept short: what a careful advocate in Tamil Nadu would not skip.
const r = text => ({ text, required: true }), o = text => ({ text, required: false });
export const standardChecks = {
  "Collect documents": [r("Sale deed and the parent documents for 30 years"), r("Encumbrance certificate for 30 years"), r("Patta, chitta and adangal extracts"), r("Identity proof of the owner"), o("Latest property tax receipt"), o("Approved plan or layout approval")],
  "Legal check": [r("Every encumbrance entry matches the title chain"), r("No case found against the property or the owner"), o("Power of attorney and its registration checked")],
  "File the patta application": [r("Application signed by the owner"), r("Copies of the sale deed and the encumbrance certificate attached"), r("Fee paid and receipt number noted")],
  "Charge registration": [r("Memorandum of deposit of title deeds registered"), o("Charge shown in the encumbrance certificate")],
};
