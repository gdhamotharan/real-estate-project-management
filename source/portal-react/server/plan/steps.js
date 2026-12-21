// One workflow: the steps of a project (per property and for the whole project, done and approved on the project page)
// appear in its plan as activities under "Property verification steps". The step stays the one place where the work is
// done: its activity cannot be changed in the plan, and follows the step each time the plan is read: owner, dates,
// started, approved. So the schedule, health, load and reports include it, and nothing is counted twice.
// The .NET API has the same rules in Services/Plan/PlanSteps.cs. This file also runs in the browser.

const percent = { "Not started": 0, "In progress": 30, Returned: 30, "On hold": 30, "Waiting outside": 50, Submitted: 80, Approved: 100 };
const day = iso => (iso ? iso.slice(0, 10) : "");

// A step waits for earlier steps of its own property and of the whole project; a whole-project step waits for all.
const related = (a, b) => !a.propertyId || !b.propertyId || a.propertyId === b.propertyId;

/**
 * Brings the plan's step activities in line with the project's steps. Changes `plan` in place and says whether anything
 * changed. `log` is the project's history ({ step, action, at }); `nameOf(propertyId)` gives a property's name;
 * `next(prefix)` makes a new id in the plan.
 */
export function syncSteps(plan, project, log, nameOf, next) {
  const steps = [...(project.steps ?? [])].sort((a, b) => a.stage - b.stage), before = JSON.stringify([plan.activities, plan.links]);
  const isMirror = a => a.tkey === "step" || a.tkey === "steps-root" || a.tkey === "steps-property";
  if (!steps.length) {
    const gone = new Set(plan.activities.filter(isMirror).map(a => a.id));
    if (!gone.size) return false;
    plan.activities = plan.activities.filter(a => !gone.has(a.id));
    plan.links = plan.links.filter(l => !gone.has(l.from) && !gone.has(l.to));
    return true;
  }
  const order = () => (plan.counters.order = (plan.counters.order ?? 0) + 1);
  const make = fields => {
    const a = { id: next("ACT"), parent: "", order: order(), name: "", description: "", workstream: "Property verification", owner: "", start: "", duration: 1, milestone: false, gate: "",
      priority: "Medium", effort: 0, budget: 0, actualCost: 0, actualStart: "", actualFinish: "", progress: 0, criteria: [], approver: "", parcelIds: [], surveyIds: [], tkey: "", delayReason: "", note: "", ...fields };
    plan.activities.push(a);
    return a;
  };
  let root = plan.activities.find(a => a.tkey === "steps-root");
  root ??= make({ name: "Property verification steps", tkey: "steps-root", description: "Done and approved on the project page. Kept here so the schedule includes them." });
  const parcelsOf = propertyId => (propertyId ? plan.parcels.filter(p => p.propertyId === propertyId).map(p => p.id) : []);

  // A heading for each property, and one for the whole project.
  const groups = [...new Set(steps.map(s => s.propertyId ?? ""))];
  const headings = new Map();
  for (const g of groups) {
    let h = plan.activities.find(a => a.tkey === "steps-property" && a.stepGroup === g);
    h ??= make({ parent: root.id, tkey: "steps-property", stepGroup: g });
    Object.assign(h, { name: g ? `Property: ${nameOf(g) ?? g}` : "Whole project", parcelIds: parcelsOf(g) });
    headings.set(g, h);
  }

  // Each step, as it stands now.
  const keep = new Set([root.id, ...[...headings.values()].map(h => h.id)]), byKey = new Map();
  for (const s of steps) {
    const g = s.propertyId ?? "", own = log.filter(h => h.step === s.key);
    let a = plan.activities.find(x => x.tkey === "step" && x.stepKey === s.key);
    a ??= make({ tkey: "step", stepKey: s.key });
    const started = own.find(h => h.action === "Started")?.at ?? (s.status !== "Not started" ? own.at(-1)?.at : "");
    const approved = s.status === "Approved" ? own.findLast(h => h.action === "Approved")?.at ?? own.at(-1)?.at ?? "" : "";
    Object.assign(a, {
      parent: headings.get(g).id, name: s.title, owner: s.assignee ?? "", duration: Math.max(1, s.days || 1), start: s.startOn || "",
      parcelIds: parcelsOf(g), actualStart: day(started) || (approved ? day(approved) : ""), actualFinish: day(approved), progress: percent[s.status] ?? 0,
      stepStatus: s.status, stepStage: s.stage, propertyId: g, stepChecks: (s.checks ?? []).map(c => c.text),
    });
    keep.add(a.id); byKey.set(s.key, a);
  }
  // Steps that were removed from the project.
  const gone = new Set(plan.activities.filter(a => isMirror(a) && !keep.has(a.id)).map(a => a.id));
  plan.activities = plan.activities.filter(a => !gone.has(a.id));

  // The order of the steps, as links: each step follows the related steps of the nearest earlier stage.
  const wanted = [];
  for (const s of steps) {
    const earlier = steps.filter(x => x.stage < s.stage && related(x, s));
    if (!earlier.length) continue;
    const last = Math.max(...earlier.map(x => x.stage));
    for (const x of earlier.filter(e => e.stage === last)) wanted.push([byKey.get(x.key).id, byKey.get(s.key).id]);
  }
  plan.links = plan.links.filter(l => !(l.fromSteps && !wanted.some(([f, t]) => f === l.from && t === l.to)) && !gone.has(l.from) && !gone.has(l.to));
  for (const [from, to] of wanted) if (!plan.links.some(l => l.from === from && l.to === to)) plan.links.push({ id: next("LNK"), from, to, type: "FS", lag: 0, fromSteps: true });
  return JSON.stringify([plan.activities, plan.links]) !== before;
}

// An activity that comes from a step is changed on the project page, not in the plan.
export const fromStep = a => !!a && (a.tkey === "step" || a.tkey === "steps-root" || a.tkey === "steps-property");
