// What a plan says about itself: land, money, earned value, people's load and health. Every figure is counted from
// the records at the moment of asking; nothing is typed in and nothing is kept.
// The pages use this file too, so it uses nothing that only Node has.
import { acres } from "./units.js";

export const pipeline = ["Lead", "Initial evaluation", "Field inspection", "Commercial negotiation", "Legal due diligence", "Approved for pursuit", "Term sheet", "Agreement pending", "Agreement executed", "Registration pending", "Registered", "Legally cleared", "On hold", "Dropped"];
export const legalStates = ["Not started", "In review", "Cleared", "Cleared with conditions", "Not clear"];
export const commercialStates = ["Not approached", "In negotiation", "Agreed", "Withdrawn"];
export const technicalStates = ["Not assessed", "Feasible", "Feasible with conditions", "Not feasible"];
const feasible = p => ["Feasible", "Feasible with conditions"].includes(p.technical);
export const dealTypes = ["Outright purchase", "Joint venture", "Joint development", "Redevelopment"];

const sum = (rows, of) => rows.reduce((total, row) => total + (Number(of(row)) || 0), 0);
const live = plan => plan.parcels.filter(p => p.stage !== "Dropped");
// A parcel counts by its verified extent once it has been measured, and by the claimed extent until then.
export const extentOf = p => Number(p.verified) || Number(p.claimed) || 0;
export const kharabOf = p => (p.surveys.length ? sum(p.surveys, s => s.kharab) : Number(p.kharab) || 0);

// The separate states of the land. Each is measured on its own fact, so none can stand in for another:
// negotiated is owners who agreed terms, contracted is agreements signed, registered is deeds registered,
// legally cleared is survey numbers with a clear title opinion.
export function landTotals(plan) {
  const parcels = live(plan), owners = parcels.flatMap(p => p.owners), surveys = parcels.flatMap(p => p.surveys);
  const target = Number(plan.charter.targetExtent) || 0, identified = sum(parcels, extentOf), registered = sum(owners.filter(o => o.registeredOn), o => o.extent);
  return {
    target, identified,
    evaluated: sum(parcels.filter(p => p.evaluatedOn), extentOf),
    approved: sum(parcels.filter(p => p.approvedOn), extentOf),
    negotiated: sum(owners.filter(o => o.commercial === "Agreed"), o => o.extent),
    contracted: sum(owners.filter(o => o.agreementOn), o => o.extent),
    registered,
    cleared: sum(surveys.filter(s => s.legal === "Cleared"), s => s.extent),
    conditional: sum(surveys.filter(s => s.legal === "Cleared with conditions"), s => s.extent),
    usable: Math.max(0, identified - sum(parcels, kharabOf)),
    feasible: sum(parcels.filter(feasible), extentOf),
    // Ready for development: registered, with a clear title on every survey number of its parcel, on land found technically feasible.
    // This is the outcome the programme exists for; finishing tasks does not add to it.
    ready: sum(parcels.filter(p => feasible(p) && p.surveys.length && p.surveys.every(s => s.legal === "Cleared")).flatMap(p => p.owners.filter(o => o.registeredOn)), o => o.extent),
    // What is still to be registered to reach the target, and what has not even been found yet.
    remaining: Math.max(0, target - registered), unidentified: Math.max(0, target - identified),
    completion: target ? Math.min(100, Math.round((registered / target) * 1000) / 10) : null,
    dropped: sum(plan.parcels.filter(p => p.stage === "Dropped"), extentOf),
  };
}

const open = r => !["Closed", "Accepted"].includes(r.status);
export const scoreOf = r => (Number(r.probability) || 0) * (Number(r.impact) || 0);
// What is left of a risk once its mitigation is in place; the inherent score until that has been assessed.
export const residualOf = r => (r.residualProbability && r.residualImpact ? Number(r.residualProbability) * Number(r.residualImpact) : scoreOf(r));
export const bandOf = score => (score >= 15 ? "High" : score >= 8 ? "Medium" : "Low");

// How ready one parcel is for handover, out of 100, with the parts shown so the figure can be checked.
export function readiness(parcel, risks = []) {
  const extent = extentOf(parcel) || 1, share = rows => Math.min(1, sum(rows, r => r.extent) / extent);
  const high = risks.filter(r => open(r) && r.parcelId === parcel.id && residualOf(r) >= 15);
  const parts = [
    ["Evaluated", 10, parcel.evaluatedOn ? 1 : 0],
    ["Approved for pursuit", 10, parcel.approvedOn ? 1 : 0],
    ["Technically feasible", 10, feasible(parcel) ? 1 : 0],
    ["Owners agreed", 15, share(parcel.owners.filter(o => o.commercial === "Agreed"))],
    ["Title cleared", 25, share(parcel.surveys.filter(s => s.legal === "Cleared"))],
    ["Agreements signed", 10, share(parcel.owners.filter(o => o.agreementOn))],
    ["Registered", 20, share(parcel.owners.filter(o => o.registeredOn))],
  ].map(([label, weight, done]) => ({ label, weight, points: Math.round(weight * done) }));
  if (high.length) parts.push({ label: `Open high risk: ${high.map(r => r.id).join(", ")}`, weight: 0, points: -20 });
  // The three kinds of readiness stand apart: none is implied by another, or by the tasks being done.
  const percent = rows => Math.round(share(rows) * 100);
  return {
    score: Math.max(0, sum(parts, p => p.points)), parts, blockedBy: high.map(r => r.id),
    legal: percent(parcel.surveys.filter(s => s.legal === "Cleared")), commercial: percent(parcel.owners.filter(o => o.agreementOn)), registered: percent(parcel.owners.filter(o => o.registeredOn)), technical: parcel.technical || "Not assessed",
  };
}

// Parcels that touch each other, as a surveyor recorded them. This says nothing about the legal boundary: only a
// survey does. A group is a set of parcels that can be walked across without leaving them.
export function contiguity(plan) {
  const parcels = live(plan), byId = new Map(parcels.map(p => [p.id, p]));
  const touches = p => (p.adjoins ?? []).filter(id => byId.has(id) && (byId.get(id).adjoins ?? []).includes(p.id));
  const groupsOf = keep => {
    const seen = new Set(), groups = [];
    for (const p of parcels.filter(keep)) {
      if (seen.has(p.id)) continue;
      const group = [], queue = [p];
      seen.add(p.id);
      while (queue.length) { const at = queue.shift(); group.push(at); for (const id of touches(at)) { const n = byId.get(id); if (keep(n) && !seen.has(id)) { seen.add(id); queue.push(n); } } }
      groups.push({ parcelIds: group.map(x => x.id), extent: sum(group, extentOf) });
    }
    return groups.sort((a, b) => b.extent - a.extent);
  };
  const secured = p => p.owners.length > 0 && p.owners.every(o => o.agreementOn);
  const all = groupsOf(() => true), signed = groupsOf(secured);
  const groupOf = id => signed.findIndex(g => g.parcelIds.includes(id));
  // A parcel not yet under agreement that lies between two separate blocks of signed land.
  const connectors = parcels.filter(p => !secured(p) && new Set(touches(p).map(groupOf).filter(i => i >= 0)).size > 1).map(p => p.id);
  const identified = sum(parcels, extentOf), target = Number(plan.charter.targetExtent) || 0;
  return {
    recorded: parcels.some(p => (p.adjoins ?? []).length > 0),
    groups: all, signed, largest: all[0]?.extent ?? 0, largestSigned: signed[0]?.extent ?? 0,
    isolated: parcels.length > 1 ? parcels.filter(p => !touches(p).length).map(p => p.id) : [],
    connectors,
    // Without this parcel the land found so far no longer reaches the target.
    essential: target ? parcels.filter(p => identified >= target && identified - extentOf(p) < target).map(p => p.id) : [],
    minimum: Number(plan.charter.minContiguous) || 0,
  };
}

const key = (...parts) => parts.map(p => String(p ?? "").trim().toLowerCase().replace(/\s+/g, " ")).join("|");
// The same survey number entered twice, here or in another project of the organization.
// `others`: [{ projectId, project, parcels }].
export function duplicates(plan, others = []) {
  const seen = new Map(), found = [];
  const add = (where, p, s) => {
    for (const hissa of s.subdivisions?.length ? s.subdivisions.map(x => x.hissa) : [""]) {
      const k = key(s.village || p.village, s.number, hissa);
      if (!s.number) continue;
      if (seen.has(k) && seen.get(k).parcelId !== p.id) found.push({ survey: `${s.number}${hissa ? `/${hissa}` : ""}`, village: s.village || p.village || "", first: seen.get(k), second: { ...where, parcelId: p.id, parcel: p.name } });
      else seen.set(k, { ...where, parcelId: p.id, parcel: p.name });
    }
  };
  for (const o of others) for (const p of o.parcels.filter(x => x.stage !== "Dropped")) for (const s of p.surveys) add({ projectId: o.projectId, project: o.project }, p, s);
  const before = found.length;
  for (const p of live(plan)) for (const s of p.surveys) add({ projectId: "", project: "" }, p, s);
  return found.slice(before);
}

// Extents that do not agree with each other on one parcel.
export function mismatches(parcel) {
  const extent = extentOf(parcel), out = [], near = (a, b) => Math.abs(a - b) <= Math.max(11, extent * 0.001);
  const surveys = sum(parcel.surveys, s => s.extent), owners = sum(parcel.owners, o => o.extent);
  if (parcel.verified && parcel.claimed && !near(parcel.verified, parcel.claimed)) out.push({ kind: "Claimed and verified extent differ", a: parcel.claimed, b: parcel.verified });
  if (parcel.surveys.length && !near(surveys, extent)) out.push({ kind: "Survey numbers do not add up to the parcel", a: surveys, b: extent });
  if (parcel.owners.length && !near(owners, extent)) out.push({ kind: "Owners' extents do not add up to the parcel", a: owners, b: extent });
  for (const s of parcel.surveys) { const parts = sum(s.subdivisions ?? [], x => x.extent); if (s.subdivisions?.length && !near(parts, s.extent)) out.push({ kind: `Subdivisions of ${s.number} do not add up to it`, a: parts, b: s.extent }); }
  return out;
}

// ---- Money ----
export const budgetCategories = ["Land acquisition", "Legal", "Survey", "Consultants", "Government fees", "Registration and stamp duty", "Liaison", "Contingency", "Miscellaneous"];

// Acquisition is counted from the owners' records: agreements signed are commitments, payments made are actual cost.
export function acquisition(plan) {
  const parcels = live(plan), owners = parcels.flatMap(p => p.owners.map(o => ({ ...o, parcelId: p.id })));
  const paidOf = o => sum(o.payments ?? [], x => (x.paidOn ? x.amount : 0));
  const signed = owners.filter(o => o.agreementOn);
  const agreed = sum(signed, o => o.agreement), paid = sum(owners, paidOf);
  // Land not yet under agreement, priced at the best figure known for it: approved, negotiated, asking, then the target rate.
  const rate = Number(plan.charter.targetCostPerAcre) || 0;
  const expected = o => Number(o.approved) || Number(o.negotiated) || Number(o.asking) || Math.round(acres(o.extent) * rate);
  const unsigned = owners.filter(o => !o.agreementOn && o.commercial !== "Withdrawn");
  const unowned = sum(parcels, p => Math.max(0, extentOf(p) - sum(p.owners, o => o.extent)));
  const toCome = sum(unsigned, expected) + Math.round(acres(unowned) * rate);
  const day = plan.today;
  const dues = parcels.flatMap(p => p.owners.flatMap(o => (o.payments ?? []).filter(x => !x.paidOn).map(x => ({ parcelId: p.id, parcel: p.name, ownerId: o.id, owner: o.name, label: x.label, amount: Number(x.amount) || 0, dueOn: x.dueOn, overdue: !!x.dueOn && !!day && x.dueOn < day }))))
    .sort((a, b) => ((a.dueOn || "9999") < (b.dueOn || "9999") ? -1 : 1));
  return { agreed, paid, outstanding: Math.max(0, agreed - paid), toCome, forecast: Math.max(agreed, paid) + toCome, dues, contractedExtent: sum(signed, o => o.extent) };
}

// One line for each budget head. Committed is what is promised and not yet paid; remaining is what is neither.
// To complete: the figure entered, or else whatever is left of the budget, and never less than the commitments.
export function budget(plan) {
  const land = acquisition(plan);
  const lines = plan.budget.map(b => {
    const isLand = b.category === "Land acquisition" && !b.parcelId && b.derived !== false;
    const committed = isLand ? land.outstanding : Number(b.committed) || 0, actual = isLand ? land.paid : Number(b.actual) || 0, approved = Number(b.approved) || 0;
    const toComplete = isLand ? land.outstanding + land.toCome : b.toComplete !== "" && b.toComplete !== undefined && b.toComplete !== null ? Number(b.toComplete) || 0 : Math.max(approved - actual, committed);
    return { ...b, original: Number(b.original) || 0, approved, committed, actual, accrued: Number(b.accrued) || 0, remaining: approved - committed - actual, toComplete, atCompletion: actual + toComplete, variance: approved - (actual + toComplete), fromOwners: isLand };
  });
  const total = k => sum(lines, l => l[k]), totals = Object.fromEntries(["original", "approved", "committed", "actual", "accrued", "remaining", "toComplete", "atCompletion", "variance"].map(k => [k, total(k)]));
  const t = landTotals(plan), per = (amount, extent) => (extent > 0 ? Math.round(amount / acres(extent)) : null);
  return {
    lines, totals, land,
    ceiling: Number(plan.charter.maxBudget) || 0,
    perAcre: { committed: per(land.agreed, land.contractedExtent), forecast: per(land.forecast, t.identified), usable: per(land.forecast, t.usable), target: Number(plan.charter.targetCostPerAcre) || 0, sqft: land.contractedExtent ? Math.round((land.agreed / land.contractedExtent) * 100) / 100 : null },
  };
}

// ---- Earned value ----
// Measured only against an approved baseline, and by the rule fixed in that baseline:
//   "0-100"   an activity earns its budget when it is finished, and nothing before
//   "50-50"   half when it starts, the rest when it is finished
//   "percent" the progress reported on it
// Planned value spreads each activity's budget evenly over the working days of its baseline dates.
// Actual cost is the cost recorded on the activities. With no cost performance yet, the estimate at completion
// is what was spent plus the budget of the work left.
export const evmRules = { "0-100": "Earned when finished", "50-50": "Half at the start, half at the finish", percent: "By reported progress" };
export function earnedValue(plan, baseline, calendar, progress) {
  if (!baseline) return null;
  const now = calendar.index(plan.today) + 1, byId = new Map(plan.activities.map(a => [a.id, a]));
  let pv = 0, ev = 0, bac = 0;
  for (const b of baseline.activities) {
    const cost = Number(b.budget) || 0, a = byId.get(b.id);
    if (!cost) continue;
    bac += cost;
    const from = calendar.index(b.start), to = calendar.index(b.finish) + 1, span = Math.max(1, to - from);
    pv += cost * Math.min(1, Math.max(0, (now - from) / span));
    if (!a) continue;
    const earned = baseline.rule === "percent" ? (progress.get(a.id) ?? 0) / 100 : baseline.rule === "50-50" ? (a.actualFinish ? 1 : a.actualStart ? 0.5 : 0) : a.actualFinish ? 1 : 0;
    ev += cost * earned;
  }
  const ac = sum(plan.activities, a => a.actualCost), ratio = (a, b) => (b > 0 ? Math.round((a / b) * 100) / 100 : null);
  const cpi = ratio(ev, ac), spi = ratio(ev, pv), eac = cpi ? Math.round(bac / cpi) : Math.round(ac + (bac - ev));
  return { rule: baseline.rule, baseline: baseline.name, bac: Math.round(bac), pv: Math.round(pv), ev: Math.round(ev), ac: Math.round(ac), sv: Math.round(ev - pv), cv: Math.round(ev - ac), spi, cpi, eac, etc: Math.max(0, eac - Math.round(ac)), vac: Math.round(bac) - eac, measurable: bac > 0 };
}

// ---- People ----
const DAY = 864e5, mondayOf = day => { const d = new Date(day), back = (d.getUTCDay() + 6) % 7; return new Date(d.getTime() - back * DAY).toISOString().slice(0, 10); };
export const weeksFrom = (day, count) => Array.from({ length: count }, (_, i) => new Date(Date.parse(mondayOf(day)) + i * 7 * DAY).toISOString().slice(0, 10));

// Each person's load week by week: the shares of their time that are promised, added up over every plan given.
// `plans`: [{ projectId, project, allocations, profiles }]. More than 100 in a week is an over-allocation.
export function workload(plans, from, weeks = 12) {
  const starts = weeksFrom(from, weeks), people = new Map();
  for (const p of plans) {
    for (const a of p.allocations) {
      const row = people.get(a.person) ?? { person: a.person, weeks: starts.map(() => ({ percent: 0, items: [] })), profile: null };
      starts.forEach((start, i) => {
        const end = new Date(Date.parse(start) + 6 * DAY).toISOString().slice(0, 10);
        if ((a.from || "0000") <= end && (a.to || "9999") >= start) { row.weeks[i].percent += Number(a.percent) || 0; row.weeks[i].items.push({ projectId: p.projectId, project: p.project, what: a.what || a.workstream || "", percent: Number(a.percent) || 0 }); }
      });
      people.set(a.person, row);
    }
    // Working days away in a week lower what the person can take that week.
    for (const l of p.leave ?? []) {
      const row = people.get(l.person) ?? { person: l.person, weeks: starts.map(() => ({ percent: 0, items: [] })), profile: null };
      starts.forEach((start, i) => { let off = 0; for (let d = 0; d < 6; d++) { const day = new Date(Date.parse(start) + d * DAY).toISOString().slice(0, 10); if (day >= l.from && day <= l.to) off++; } if (off) row.weeks[i].leave = Math.min(6, (row.weeks[i].leave ?? 0) + off); });
      people.set(l.person, row);
    }
    for (const f of p.profiles) { const row = people.get(f.person) ?? { person: f.person, weeks: starts.map(() => ({ percent: 0, items: [] })), profile: null }; row.profile ??= f; people.set(f.person, row); }
  }
  const rows = [...people.values()].map(r => ({ ...r, weeks: r.weeks.map(w => ({ ...w, leave: w.leave ?? 0, capacity: Math.round(100 * (6 - (w.leave ?? 0)) / 6) })) }))
    .map(r => ({ ...r, peak: Math.max(0, ...r.weeks.map(w => w.percent)), average: Math.round(sum(r.weeks, w => w.percent) / r.weeks.length), over: r.weeks.filter(w => w.percent > w.capacity).length }))
    .sort((a, b) => b.peak - a.peak || (a.person < b.person ? -1 : 1));
  return { weeks: starts, rows };
}

// ---- Health ----
// Each line is Green, Amber or Red by a stated rule, with the figures it was judged on. "Not assessed" when the
// record it needs is not there yet. The worst line is the health of the project.
export const defaultThresholds = { scheduleAmber: 1, scheduleRed: 10, costAmber: 0, costRed: 5, loadAmber: 100, loadRed: 150 };
export function health({ plan, totals, money, variance, risks, load, legalOpen, link }) {
  const th = { ...defaultThresholds, ...plan.thresholds }, lines = [];
  const add = (dimension, status, reason, tab) => lines.push({ dimension, status, reason, tab });
  if (variance === null) add("Schedule", "Not assessed", "No target finish date or baseline to compare with.", "gantt");
  else add("Schedule", variance >= th.scheduleRed ? "Red" : variance >= th.scheduleAmber ? "Amber" : "Green", variance > 0 ? `Forecast finish is ${variance} working day${variance === 1 ? "" : "s"} after the ${link}.` : `Forecast finish is on or before the ${link}.`, "gantt");
  const base = money.totals.approved || money.ceiling;
  if (!base) add("Cost", "Not assessed", "No approved budget is recorded.", "budget");
  else { const over = Math.round(((money.totals.atCompletion - base) / base) * 1000) / 10; add("Cost", over > th.costRed ? "Red" : over > th.costAmber ? "Amber" : "Green", over > 0 ? `Forecast cost is ${over}% over the approved budget.` : "Forecast cost is within the approved budget.", "budget"); }
  const openRisks = risks.filter(open), high = openRisks.filter(r => residualOf(r) >= 15), medium = openRisks.filter(r => residualOf(r) >= 8);
  add("Risk", high.length ? "Red" : medium.length ? "Amber" : "Green", high.length ? `${high.length} open high risk${high.length === 1 ? "" : "s"}: ${high.map(r => r.id).join(", ")}.` : medium.length ? `${medium.length} open medium risk${medium.length === 1 ? "" : "s"}.` : "No open risk scored medium or high.", "risks");
  const notClear = plan.parcels.filter(p => p.stage !== "Dropped").flatMap(p => p.surveys.filter(s => s.legal === "Not clear").map(s => `${p.name} ${s.number}`));
  if (!totals.identified) add("Legal readiness", "Not assessed", "No land is recorded yet.", "land");
  else add("Legal readiness", notClear.length ? "Red" : legalOpen > 0 ? "Amber" : "Green", notClear.length ? `Title is not clear on ${notClear.join(", ")}.` : legalOpen > 0 ? "Land is under agreement whose survey numbers are not all cleared." : "No land is under agreement without a clear title.", "land");
  const notFeasible = plan.parcels.filter(p => p.stage !== "Dropped" && p.technical === "Not feasible").map(p => p.name);
  if (!totals.identified) add("Technical readiness", "Not assessed", "No land is recorded yet.", "land");
  else add("Technical readiness", notFeasible.length ? "Red" : totals.feasible < totals.identified ? "Amber" : "Green", notFeasible.length ? `Found not feasible: ${notFeasible.join(", ")}.` : totals.feasible < totals.identified ? `${Math.round((totals.feasible / totals.identified) * 100)}% of the land found is assessed as feasible.` : "All land found is assessed as feasible.", "land");
  if (!totals.target) add("Aggregation", "Not assessed", "No target extent is set in the charter.", "charter");
  else { const min = Number(plan.charter.minContiguous) || 0; add("Aggregation", totals.identified < (min || totals.target * 0.5) ? "Red" : totals.identified < totals.target ? "Amber" : "Green", totals.identified < totals.target ? `Land found so far covers ${Math.round((totals.identified / totals.target) * 100)}% of the target.` : "Land found so far covers the target.", "land"); }
  if (!load.rows.length) add("Resources", "Not assessed", "Nobody is allocated yet.", "resources");
  else { const peak = Math.max(...load.rows.map(r => r.peak)), over = load.rows.filter(r => r.peak > th.loadAmber); add("Resources", peak > th.loadRed ? "Red" : peak > th.loadAmber ? "Amber" : "Green", over.length ? `${over.map(r => `${r.person} ${r.peak}%`).join(", ")} in the coming weeks.` : "Nobody is allocated over 100%.", "resources"); }
  const pending = plan.changes.filter(c => c.status === "Submitted");
  add("Scope", pending.length ? "Amber" : "Green", pending.length ? `${pending.length} change request${pending.length === 1 ? "" : "s"} waiting for a decision.` : "No change request is waiting.", "changes");
  const rank = { Red: 3, Amber: 2, Green: 1, "Not assessed": 0 }, worst = lines.reduce((w, l) => (rank[l.status] > rank[w] ? l.status : w), "Not assessed");
  return { overall: worst, lines };
}
