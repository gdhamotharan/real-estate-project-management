// The plan of a project: its charter, the land being put together, the work, the schedule, people, money, risks,
// changes and handover. A plan belongs to a project that already exists (projects.js) and never replaces it:
// the project keeps its team, its properties and its approval workflow, and the plan adds project management.
//
// The mock has no sign-in, so `as` says who is acting, as in projects.js. The project manager or an administrator
// changes the plan; a member of the team reads it, raises risks and issues, and reports on the activities they own.
// Prices, payments, budgets and owners' contact details are sent only to those who manage the project or hold a
// role in `moneyRoles`; hiding them on the page would protect nothing.
// This file also runs inside the browser (src/static-api.js), so it uses nothing that only Node has.
import { inTenant, owned } from "../tenants.js";
import { compose, decompose, storedWhole } from "./landLink.js";
import { today } from "../clock.js";
import { findLoop, leavesOf, linkTypes, numbering, progressOf, realDay, schedule } from "./cpm.js";
import { bandOf, budget, commercialStates, contiguity, dealTypes, duplicates, earnedValue, evmRules, extentOf, health, kharabOf, landTotals, legalStates, mismatches, pipeline, readiness, residualOf, scoreOf, technicalStates, workload } from "./measures.js";
import { readItem, registers, workstreams } from "./registers.js";
import { parcelWork, programme, surveyWork, templates } from "./templates.js";
import { readExtent, stateOf, states, unitSystems } from "./units.js";
import { fromStep, syncSteps } from "./steps.js";
import { accessTypes, completeness, hazards, pinOf, readVisit, SITE_RADIUS } from "./field.js";
import { boundaryArea, dealWork, decider, defaultPhotos, overlaps, readBoundary, readExtraWork, readRoute, routeKinds, snapshot as daySnapshot, suggest, waitingOn } from "./extra.js";

export const moneyRoles = ["Finance", "Project sponsor", "Programme manager", "PMO", "Management"];
const handoverRules = [
  ["registered", "The registered extent reaches the target"],
  ["cleared", "Every survey number of the land kept has a clear title"],
  ["technical", "Every parcel kept is technically feasible"],
  ["risks", "No high risk is open"],
  ["issues", "No high or critical issue is open"],
  ["deliverables", "Every mandatory deliverable is accepted"],
  ["activities", "Every activity before handover is completed"],
  ["payments", "No payment to an owner is overdue"],
];

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const day = v => { const d = text(v, 10); return d === "" ? "" : realDay(d) ? d : null; };
const money = v => { if (v === "" || v === null || v === undefined) return 0; const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= 1e13 ? Math.round(n) : null; };
const copy = v => JSON.parse(JSON.stringify(v));
const pad = n => String(n).padStart(3, "0");
const sum = (rows, of) => rows.reduce((total, row) => total + (Number(of(row)) || 0), 0);

const blank = projectId => ({
  projectId, rev: 0, counters: {}, keys: [],
  charter: { code: "", programme: "", sponsor: "", manager: "", businessUnit: "", region: "", state: "Karnataka", city: "", microMarket: "", location: "", developmentType: "", productType: "", unit: "acre-gunta", targetExtent: 0, minContiguous: 0, maxBudget: 0, targetCostPerAcre: 0, startOn: "", finishOn: "", objectives: "", justification: "", benefits: "", constraints: "", assumptions: "", dependencies: "", successCriteria: "" },
  businessCase: { alignment: "", acquisition: "", demand: "", potential: "", revenue: "", landCost: "", developmentCost: "", feasibility: "", alternatives: "", recommendation: "", status: "Draft", decidedBy: "", decidedOn: "", note: "" },
  governance: { steering: "", escalation: "", approvals: "", reviews: "" },
  calendar: { weekend: [], holidays: [] }, thresholds: {},
  // Approval routes for each kind of decision, who stands in for whom, who sees only some parcels, work added to every new parcel,
  // the photos a site visit must take, and one line a day for trends.
  routes: { changes: [], deliverables: [], businessCase: [] }, delegations: [], scopes: [], extraWork: [], photos: [...defaultPhotos], snapshots: [], leave: [],
  // Site visits from the field app (photos are kept apart), and how far from a parcel a check-in may be.
  visits: [], siteRadius: SITE_RADIUS, rules: { documentsBeforeClearance: true, riskEvidence: true, autoWork: true },
  handoverRules: Object.fromEntries(handoverRules.map(([k]) => [k, true])),
  parcels: [], activities: [], links: [], baselines: [], budget: [], risks: [], issues: [], changes: [], deliverables: [], stakeholders: [], raci: [], meetings: [], decisions: [], allocations: [], profiles: [], handover: null,
});
const nextId = (plan, prefix) => { plan.counters[prefix] = (plan.counters[prefix] ?? 0) + 1; return `${prefix}-${pad(plan.counters[prefix])}`; };

// ---- Activities made by the plan itself ----
function addActivity(plan, a) {
  const made = {
    id: nextId(plan, "ACT"), parent: a.parent ?? "", order: (plan.counters.order = (plan.counters.order ?? 0) + 1), name: a.name, description: a.description ?? "",
    workstream: a.workstream ?? "", owner: a.owner ?? "", start: a.start ?? "", duration: a.milestone ? 0 : Math.max(1, a.duration ?? 1), milestone: !!a.milestone, gate: a.gate ?? "",
    priority: a.priority ?? "Medium", effort: a.effort ?? 0, budget: a.budget ?? 0, actualCost: 0, actualStart: "", actualFinish: "", progress: 0,
    criteria: a.criteria ?? [], approver: a.approver ?? "", parcelIds: a.parcelIds ?? [], surveyIds: a.surveyIds ?? [], tkey: a.tkey ?? "", delayReason: "", note: "",
  };
  plan.activities.push(made);
  return made;
}
const addLink = (plan, from, to, type = "FS", lag = 0) => { if (from && to && from !== to && !plan.links.some(l => l.from === from && l.to === to)) plan.links.push({ id: nextId(plan, "LNK"), from, to, type, lag }); };
const addDeliverable = (plan, name, activityId, parcelId = "") => plan.deliverables.push({ id: nextId(plan, "DLV"), name, activityId, parcelId, owner: "", reviewer: "", dueOn: "", criteria: "", mandatory: true, status: "Not submitted", version: 0, submittedOn: "", submittedBy: "", decidedBy: "", decidedOn: "", comments: "" });

// Entries of a template under one heading. Returns key -> id, so the caller can tie them to other work.
function fromTemplate(plan, entries, { parent, parcelId = "", surveyId = "", prefix = "" }) {
  const ids = new Map();
  for (const [key, name, days, stream, more = {}] of entries) {
    const made = addActivity(plan, { parent, name: `${prefix}${name}`, duration: days, workstream: stream, milestone: more.milestone, gate: more.gate, tkey: key, parcelIds: parcelId ? [parcelId] : [], surveyIds: surveyId ? [surveyId] : [] });
    ids.set(key, made.id);
    if (more.deliverable) addDeliverable(plan, more.deliverable, made.id, parcelId);
  }
  for (const [key, , , , more = {}] of entries) for (const before of more.after ?? []) addLink(plan, ids.get(before), ids.get(key));
  return ids;
}
const programmeOf = (plan, key) => plan.activities.find(a => a.tkey === key && !a.parcelIds.length)?.id;
const parcelActivity = (plan, parcelId, key) => plan.activities.find(a => a.tkey === key && a.parcelIds.includes(parcelId) && !a.surveyIds.length)?.id;

function workForParcel(plan, parcel) {
  let root = plan.activities.find(a => a.tkey === "parcels-root");
  root ??= addActivity(plan, { name: "Land parcels", tkey: "parcels-root", workstream: "" });
  const heading = addActivity(plan, { parent: root.id, name: `Parcel: ${parcel.name}`, tkey: "parcel", parcelIds: [parcel.id] });
  const ids = fromTemplate(plan, dealWork[parcel.dealType] ?? parcelWork, { parent: heading.id, parcelId: parcel.id });
  // The manager's own lines for every new parcel, one after another, after the site inspection.
  let previous = ids.get("inspection");
  for (const line of plan.extraWork ?? []) { const made = addActivity(plan, { parent: heading.id, name: line.name, duration: line.days, milestone: line.days === 0, workstream: line.stream, parcelIds: [parcel.id] }); addLink(plan, previous, made.id); previous = made.id; }
  // Tied to the programme where it has those stages: negotiation follows the agreed approach, and the programme's
  // milestones wait for every parcel.
  addLink(plan, programmeOf(plan, "approach"), ids.get("negotiation"));
  addLink(plan, ids.get("agreement"), programmeOf(plan, "agreements"));
  addLink(plan, ids.get("registration"), programmeOf(plan, "registered"));
}
function workForSurvey(plan, parcel, survey) {
  const heading = plan.activities.find(a => a.tkey === "parcel" && a.parcelIds.includes(parcel.id));
  if (!heading) return;
  const ids = fromTemplate(plan, surveyWork, { parent: heading.id, parcelId: parcel.id, surveyId: survey.id, prefix: `Sy. No. ${survey.number}: ` });
  // The agreement of the parcel waits for the title opinion on each of its survey numbers.
  addLink(plan, ids.get("opinion"), parcelActivity(plan, parcel.id, "agreement"));
}

// ---- Changes ----
// What a change request asks for, applied to a plan. Used on a copy to work out the effect, and on the plan when approved.
function applyChange(plan, c) {
  const a = plan.activities.find(x => x.id === c.activityId);
  if (a) { if (c.newStart) a.start = c.newStart; if (c.newDuration && !a.milestone) a.duration = c.newDuration; }
  const line = plan.budget.find(b => b.id === c.budgetLineId);
  if (line && c.budgetDelta) { line.approved = Math.max(0, (Number(line.approved) || 0) + c.budgetDelta); (line.revisions ??= []).push({ change: c.id, delta: c.budgetDelta }); }
  if (c.extentDelta) plan.charter.targetExtent = Math.max(0, (Number(plan.charter.targetExtent) || 0) + c.extentDelta);
}

export function planRoutes(app, { store, projects, find = () => null, files = null }) {
  const fail = (res, code, error) => res.status(code).json({ error });
  // The land the project was made from.
  const opportunityOfProject = id => { const o = (store.opportunities?.() ?? []).filter(inTenant).find(x => x.projectId === id); return o ? { id: o.id, name: o.name } : null; };
  // The plan as stored, and then brought in line with the project's steps (server/plan/steps.js), saved when that changed it.
  // One copy of a parcel (server/plan/landLink.js): the plan is read with each registered parcel's facts from the land
  // register, and on saving the facts go to the register and the plan keeps only its own work on the parcel.
  const registerById = () => new Map(store.landParcels().map(x => [x.id, x]));
  const landOf = projectId => (store.opportunities?.() ?? []).find(o => o.projectId === projectId);
  function savePlan(plan, entry) {
    const reg = registerById(), now = new Date().toISOString(), actor = entry?.actor || "LandIntel";
    const newParcelId = () => `LP-${String(Math.max(0, ...[...reg.keys()].map(id => Number(id.slice(3)) || 0)) + 1).padStart(5, "0")}`;
    const { stored: kept, writes } = decompose(plan, reg, { opportunityId: landOf(plan.projectId)?.id ?? "", newParcelId, now, actor, projectId: plan.projectId });
    for (const w of writes) store.saveLandParcel(w.created ? owned(w.parcel) : w.parcel, { parcelId: w.parcel.id, at: now, actor, action: w.created ? "Registered from the project plan" : "Changed in the project plan", detail: [plan.projectId, ...w.changed].join(" · ").slice(0, 500) });
    store.savePlan(kept, entry);
  }
  const load = projectId => {
    const plan = stored(projectId), project = projects.all().find(p => p.id === projectId);
    // A plan stored by an older version, with parcel facts of its own: those move to the register now, the plan's values winning.
    if (plan.parcels.some(x => storedWhole(x) && (x.landParcelId || landOf(projectId))))
      savePlan(plan, { projectId, at: new Date().toISOString(), actor: "LandIntel", area: "Land", action: "Parcel facts moved to the land register", detail: "" });
    if (project && syncSteps(plan, project, store.projectLog(projectId), id => find(id)?.name, prefix => nextId(plan, prefix)))
      savePlan(plan, { projectId, at: new Date().toISOString(), actor: "LandIntel", area: "Steps", action: "Plan updated from the project's steps", detail: "" });
    return plan;
  };
  const stored = projectId => { const kept = store.plan(projectId), b = blank(projectId); return compose(kept ? { ...b, ...kept, charter: { ...b.charter, ...kept.charter }, rules: { ...b.rules, ...kept.rules }, calendar: { ...b.calendar, ...kept.calendar }, routes: { ...b.routes, ...kept.routes } } : b, registerById()); };
  // Who holds which role on the project, for approval steps given to a role.
  const withRoles = (plan, access) => ({ ...plan, membersRoles: Object.fromEntries([...new Set(access.project.members.map(m => m.name))].map(n => [n, access.project.members.filter(m => m.name === n).map(m => m.role)])) });
  const rights = access => ({ manage: access.manages, member: access.manages || access.roles.length > 0, money: access.manages || access.roles.some(r => moneyRoles.includes(r)) });
  // The organization's holidays and the project's own.
  const scheduleOf = (plan, access) => schedule({ activities: plan.activities, links: plan.links, startOn: plan.charter.startOn, today: today(), holidays: [...access.holidays, ...(plan.calendar.holidays ?? []).map(h => h.day)], weekend: plan.calendar.weekend ?? [] });
  // What is recorded on a property of the organization that a parcel is linked to.
  const propertyOf = id => { const p = id ? find(id) : null; return p ? { id: p.id, name: p.name, owner: p.owner, survey: [p.survey, p.subdivision].filter(Boolean).join("/"), village: p.village ?? "", area: p.area ?? "", titleEntries: store.titles?.().filter(t => t.propertyId === id && t.status !== "Withdrawn").length ?? 0, legalRecords: 0, documents: 0 } : null; };
  // Someone limited to some parcels sees those, and the work, risks and money of the whole project or of those parcels.
  const scopeOf = (plan, access, viewer) => (access.manages ? null : (plan.scopes ?? []).find(s => s.person === viewer.name) ?? null);
  function within(plan, ids) {
    const keep = x => !x.parcelId || ids.includes(x.parcelId), parents = new Set(plan.activities.map(a => a.parent).filter(Boolean));
    let acts = plan.activities.filter(a => !a.parcelIds.length || a.parcelIds.some(id => ids.includes(id)));
    for (let again = true; again;) { const kids = new Set(acts.map(a => a.parent)); const next = acts.filter(a => !parents.has(a.id) || kids.has(a.id)); again = next.length !== acts.length; acts = next; }
    const shown = new Set(acts.map(a => a.id));
    return { ...plan, parcels: plan.parcels.filter(x => ids.includes(x.id)), activities: acts, links: plan.links.filter(l => shown.has(l.from) && shown.has(l.to)),
      visits: (plan.visits ?? []).filter(keep), risks: plan.risks.filter(keep), issues: plan.issues.filter(keep), deliverables: plan.deliverables.filter(keep), allocations: plan.allocations.filter(keep), budget: plan.budget.filter(keep) };
  }
  // Every plan of the organization, for what is counted across projects: people's load and survey numbers entered twice.
  const allPlans = () => projects.all().map(p => ({ projectId: p.id, project: p.name, ...load(p.id) }));

  // ---- What the pages are sent ----
  function view(whole, access, viewer) {
    const scope = scopeOf(whole, access, viewer), plan = scope ? within(whole, scope.parcelIds) : whole;
    const can = rights(access), now = today(), p = { ...plan, today: now };
    const sch = scheduleOf(plan, access), rows = sch.rows, cal = sch.calendar, codes = numbering(plan.activities), progress = progressOf(plan.activities, rows);
    const baseline = plan.baselines.at(-1) ?? null, base = new Map((baseline?.activities ?? []).map(b => [b.id, b]));
    const parcelName = id => plan.parcels.find(x => x.id === id)?.name ?? id, byId = new Map(plan.activities.map(a => [a.id, a]));
    const label = id => `${codes.get(id) ?? ""} ${byId.get(id)?.name ?? id}`.trim();

    const gateReasons = a => (a.gate !== "legal" ? [] : a.parcelIds.flatMap(id => {
      const parcel = plan.parcels.find(x => x.id === id);
      if (!parcel) return [];
      if (!parcel.surveys.length) return [`No survey number is recorded for ${parcel.name}`];
      return parcel.surveys.filter(s => !["Cleared", "Cleared with conditions"].includes(s.legal)).map(s => `Title not cleared: ${parcel.name}, Sy. No. ${s.number} (${s.legal})`);
    }));
    const order = [], walk = (parent, depth) => plan.activities.filter(a => (a.parent || "") === parent).sort((a, b) => a.order - b.order).forEach(a => { order.push([a, depth]); walk(a.id, depth + 1); });
    walk("", 0);
    const activities = order.map(([a, depth]) => {
      const r = rows.get(a.id), b = base.get(a.id), kids = plan.activities.some(x => x.parent === a.id);
      const blockedBy = r && !r.done && !kids ? [...r.waitsFor.map(id => `Waits for ${label(id)}`), ...gateReasons(a)] : [];
      const waiting = plan.issues.some(i => i.kind === "Query" && i.activityId === a.id && !i.answeredOn && !["Resolved", "Closed"].includes(i.status));
      // Blocked: held by a gate, such as a title not cleared. Waiting: earlier work is not finished yet, as planned.
      const gated = r && !r.done && !kids ? gateReasons(a) : [];
      const status = !r ? "Not scheduled" : r.done ? "Completed" : gated.length && !r.begun ? "Blocked" : r.late ? "Delayed" : r.begun ? "In progress" : blockedBy.length ? "Waiting" : "Not started";
      const { budget: planned, actualCost, ...open } = a;
      return {
        ...open, ...(can.money ? { budget: planned, actualCost } : {}), notBefore: a.start, code: codes.get(a.id), depth, hasChildren: kids,
        start: r?.start ?? "", finish: r?.finish ?? "", lateStart: r?.lateStart ?? "", lateFinish: r?.lateFinish ?? "", days: r?.days ?? 0,
        totalFloat: r?.totalFloat ?? 0, freeFloat: r?.freeFloat ?? 0, critical: !!r?.critical, progress: progress.get(a.id) ?? 0, status, blockedBy, waiting,
        baselineStart: b?.start ?? "", baselineFinish: b?.finish ?? "", variance: b && r ? cal.between(b.finish, r.finish) : null,
        predecessors: plan.links.filter(l => l.to === a.id).map(l => ({ ...l, name: label(l.from) })), successors: plan.links.filter(l => l.from === a.id).map(l => ({ ...l, name: label(l.to) })),
        parcels: a.parcelIds.map(parcelName),
      };
    });

    // Land
    const risks = plan.risks.map(r => ({ ...r, score: scoreOf(r), residual: residualOf(r), band: bandOf(residualOf(r)), escalation: residualOf(r) >= 15 && r.status !== "Closed" ? "Steering committee" : residualOf(r) >= 8 && r.status !== "Closed" ? "Project manager" : "Risk owner", parcel: r.parcelId ? parcelName(r.parcelId) : "", age: cal && r.identifiedOn ? Math.max(0, cal.between(r.identifiedOn, now)) : 0 }));
    const ownerOut = (o, extent) => {
      const paid = sum(o.payments ?? [], x => (x.paidOn ? x.amount : 0));
      const open = { id: o.id, name: o.name, extent: o.extent, share: extent ? Math.round((o.extent / extent) * 1000) / 10 : null, commercial: o.commercial, agreementOn: o.agreementOn, registeredOn: o.registeredOn, registrationNo: o.registrationNo, note: o.note };
      return can.money ? { ...open, contact: o.contact, asking: o.asking, negotiated: o.negotiated, approved: o.approved, agreement: o.agreement, advance: o.advance, payments: o.payments ?? [], paid, outstanding: Math.max(0, (Number(o.agreement) || 0) - paid) } : { ...open, restricted: true };
    };
    const parcels = plan.parcels.map(x => {
      const extent = extentOf(x), ready = readiness(x, plan.risks);
      // Tasks done on the parcel: a measure of work, shown beside the state of the land and never instead of it.
      const tasks = activities.filter(a => !a.hasChildren && a.parcelIds.includes(x.id)), finished = tasks.filter(a => a.status === "Completed").length;
      const walked = boundaryArea(x.boundary), off = walked && extent && Math.abs(walked - extent) / extent > 0.05;
      const checks = [...mismatches(x), ...(off ? [{ kind: "Boundary walked differs from the extent on record by more than 5%", a: walked, b: extent }] : [])];
      return { ...x, boundary: x.boundary ?? [], boundaryArea: walked, property: propertyOf(x.propertyId), technical: x.technical || "Not assessed", work: { done: finished, total: tasks.length, percent: tasks.length ? Math.round((finished / tasks.length) * 100) : null }, owners: x.owners.map(o => ownerOut(o, extent)), extent, kharabTotal: kharabOf(x), usable: Math.max(0, extent - kharabOf(x)), readiness: ready, mismatches: checks, cleared: x.surveys.filter(s => s.legal === "Cleared").length, risks: risks.filter(r => r.parcelId === x.id && r.status !== "Closed").map(r => ({ id: r.id, title: r.title, band: r.band })) };
    });
    const totals = landTotals(p), together = contiguity(p);
    const others = allPlans().filter(o => o.projectId !== plan.projectId).map(o => ({ projectId: o.projectId, project: o.project, parcels: o.parcels }));
    const holders = new Map();
    for (const x of plan.parcels.filter(q => q.stage !== "Dropped")) for (const o of x.owners) holders.set(o.name, (holders.get(o.name) ?? 0) + (Number(o.extent) || 0));
    const land = {
      totals, contiguity: together, duplicates: duplicates(p, others), overlaps: overlaps(plan.parcels),
      byStage: pipeline.map(stage => { const inStage = plan.parcels.filter(x => x.stage === stage); return { stage, parcels: inStage.length, extent: sum(inStage, extentOf) }; }),
      holders: [...holders].map(([name, extent]) => ({ name, extent, share: totals.identified ? Math.round((extent / totals.identified) * 1000) / 10 : 0 })).sort((a, b) => b.extent - a.extent).slice(0, 10),
    };

    // Money, people, performance
    const figures = budget(p), load = workload(allPlans(), now, 12), mine = new Set([...plan.allocations.map(a => a.person), ...plan.profiles.map(f => f.person)]);
    const ownLoad = { weeks: load.weeks, rows: load.rows.filter(r => mine.has(r.person)) };
    const reference = baseline?.finish || plan.charter.finishOn || "", variance = reference && sch.finish && cal ? cal.between(reference, sch.finish) : null;
    const underAgreement = plan.parcels.filter(x => x.stage !== "Dropped" && (!x.surveys.length || x.surveys.some(s => !["Cleared", "Cleared with conditions"].includes(s.legal))));
    const legalOpen = sum(underAgreement.flatMap(x => x.owners.filter(o => o.agreementOn)), o => o.extent);
    const state = health({ plan: p, totals, money: figures, variance, risks: plan.risks, load: ownLoad, legalOpen, link: baseline ? "baseline" : "target date" });
    const evm = cal ? earnedValue(p, baseline, cal, progress) : null;
    const leaves = activities.filter(a => !a.hasChildren), done = leaves.filter(a => a.status === "Completed").length;
    const planned = baseline && cal ? (() => { const at = cal.index(now) + 1; let total = 0, due = 0; for (const b of baseline.activities.filter(x => !x.summary)) { const from = cal.index(b.start), to = cal.index(b.finish) + 1, span = Math.max(1, to - from); total += span; due += span * Math.min(1, Math.max(0, (at - from) / span)); } return total ? Math.round((due / total) * 100) : null; })() : null;
    const overall = (() => { const weights = leaves.map(a => [a.progress, Math.max(a.days, a.milestone ? 0 : 1)]), total = sum(weights, w => w[1]); return total ? Math.round(sum(weights, w => w[0] * w[1]) / total) : 0; })();

    // Handover: every enabled condition must hold.
    const kept = plan.parcels.filter(x => x.stage !== "Dropped"), overdue = figures.land.dues.filter(d => d.overdue);
    const before = leaves.filter(a => a.tkey !== "handover" && a.tkey !== "handoverreport");
    const facts = {
      registered: [totals.target > 0 && totals.registered >= totals.target, totals.target ? `${Math.round((totals.registered / totals.target) * 100)}% of the target is registered` : "No target extent is set"],
      cleared: [kept.length > 0 && kept.every(x => x.surveys.length && x.surveys.every(s => s.legal === "Cleared")), `${kept.flatMap(x => x.surveys).filter(s => s.legal !== "Cleared").length} survey number(s) not cleared${kept.some(x => !x.surveys.length) ? "; a parcel has no survey number recorded" : ""}`],
      technical: [kept.length > 0 && kept.every(x => ["Feasible", "Feasible with conditions"].includes(x.technical)), `${kept.filter(x => !["Feasible", "Feasible with conditions"].includes(x.technical)).length} parcel(s) not found feasible`],
      risks: [!risks.some(r => r.band === "High" && r.status !== "Closed"), `${risks.filter(r => r.band === "High" && r.status !== "Closed").length} open`],
      issues: [!plan.issues.some(i => ["High", "Critical"].includes(i.severity) && !["Resolved", "Closed"].includes(i.status)), `${plan.issues.filter(i => ["High", "Critical"].includes(i.severity) && !["Resolved", "Closed"].includes(i.status)).length} open`],
      deliverables: [plan.deliverables.filter(d => d.mandatory).every(d => d.status === "Accepted"), `${plan.deliverables.filter(d => d.mandatory && d.status !== "Accepted").length} not accepted`],
      activities: [before.length > 0 && before.every(a => a.status === "Completed"), `${before.filter(a => a.status !== "Completed").length} not completed`],
      payments: [!overdue.length, `${overdue.length} overdue`],
    };
    const conditions = handoverRules.map(([key, name]) => ({ key, label: name, enabled: plan.handoverRules[key] !== false, met: facts[key][0], detail: facts[key][1] }));
    const handover = { conditions, ready: conditions.filter(c => c.enabled).every(c => c.met), record: plan.handover };

    // What wants attention now, the most pressing first.
    const attention = [];
    const note = (tone, words, tab, id = "") => attention.push({ tone, text: words, tab, id });
    if (sch.error) note("red", sch.error, "wbs");
    for (const d of land.duplicates) note("red", `Survey number ${d.survey}${d.village ? `, ${d.village}` : ""} is entered twice: ${d.first.parcel}${d.first.project ? ` (${d.first.project})` : ""} and ${d.second.parcel}`, "land", d.second.parcelId);
    for (const o of land.overlaps) note("red", `Boundaries overlap: ${o.names}. Check with the survey sketches.`, "land", o.a);
    for (const r of risks.filter(x => x.band === "High" && x.status !== "Closed")) note("red", `High risk ${r.id}: ${r.title}`, "risks", r.id);
    for (const a of leaves.filter(x => x.status === "Delayed" && x.critical)) note("red", `Delayed on the critical path: ${a.code} ${a.name}`, "gantt", a.id);
    if (can.money) for (const d of figures.land.dues.filter(x => x.overdue)) note("red", `Payment overdue to ${d.owner}: ${d.label}`, "land", d.parcelId);
    for (const r of ownLoad.rows.filter(x => x.peak > 100)) note("amber", `${r.person} is allocated ${r.peak}% in a coming week`, "resources");
    for (const a of leaves.filter(x => x.status === "Blocked")) note("amber", `Blocked: ${a.code} ${a.name}. ${a.blockedBy.at(-1)}`, "wbs", a.id);
    for (const a of leaves.filter(x => x.status === "Delayed" && !x.critical)) note("amber", `Delayed: ${a.code} ${a.name}`, "gantt", a.id);
    for (const i of plan.issues.filter(x => !["Resolved", "Closed"].includes(x.status) && x.targetOn && x.targetOn < now)) note("amber", `Issue ${i.id} is past its target date: ${i.title}`, "issues", i.id);
    for (const i of plan.issues.filter(x => x.kind === "Query" && x.sentOn && !x.answeredOn && cal && cal.between(x.sentOn, now) > 5)) note("amber", `Query ${i.id} has waited ${cal.between(i.sentOn, now)} working days for ${i.responder || "an answer"}`, "issues", i.id);
    for (const c of plan.changes.filter(x => x.status === "Submitted")) note("blue", `Change request ${c.id} is waiting for a decision`, "changes", c.id);
    for (const d of plan.deliverables.filter(x => x.status === "Submitted")) note("blue", `Deliverable ${d.id} is waiting for review: ${d.name}`, "deliverables", d.id);
    if (can.money) for (const d of figures.land.dues.filter(x => !x.overdue && x.dueOn && cal && cal.between(now, x.dueOn) <= 10)) note("blue", `Payment due to ${d.owner} on ${d.dueOn}: ${d.label}`, "land", d.parcelId);
    for (const x of parcels.filter(q => q.stage !== "Dropped")) for (const m of x.mismatches) note("blue", `${x.name}: ${m.kind.toLowerCase()}`, "land", x.id);
    for (const m of activities.filter(a => a.milestone && a.status !== "Completed" && a.finish && cal && cal.between(now, a.finish) <= 10 && cal.between(now, a.finish) >= 0)) note("blue", `Milestone within 10 working days: ${m.name}`, "milestones", m.id);

    const changes = plan.changes.map(c => {
      if (["Approved", "Rejected", "Withdrawn"].includes(c.status)) return c;
      c = { ...c, waitingOn: c.status === "Submitted" ? waitingOn(plan, "changes", c) : "" };
      const trial = copy(plan); applyChange(trial, c);
      const after = scheduleOf(trial, access), moved = [...after.rows].filter(([id, r]) => !r.summary && rows.get(id)?.finish !== r.finish).map(([id]) => label(id));
      return { ...c, impact: { finishBefore: sch.finish, finishAfter: after.finish, days: sch.finish && after.finish && cal ? cal.between(sch.finish, after.finish) : 0, moved, cost: c.budgetDelta || 0, extent: c.extentDelta || 0, error: after.error } };
    });

    const hide = c => (c.confidential && !can.money ? { id: c.id, title: "Confidential decision", on: c.on, by: "", detail: "", reference: "", confidential: true, restricted: true } : c);
    const memberRoles = [...new Set([...access.project.members.map(m => m.role), ...moneyRoles])].sort();
    return {
      project: { id: access.project.id, name: access.project.name, client: access.project.client, properties: access.properties, opportunity: opportunityOfProject(access.project.id) }, rev: whole.rev, today: now, can,
      scope: scope ? { parcels: scope.parcelIds } : null,
      routes: plan.routes, delegations: plan.delegations, scopes: can.manage ? plan.scopes : [], extraWork: plan.extraWork, photos: plan.photos, snapshots: plan.snapshots ?? [], leave: plan.leave ?? [],
      empty: !plan.activities.some(a => !fromStep(a)) && !plan.parcels.length && !plan.charter.targetExtent,
      charter: can.money ? plan.charter : { ...plan.charter, maxBudget: null, targetCostPerAcre: null }, businessCase: can.money ? plan.businessCase : { ...plan.businessCase, revenue: "", landCost: "", developmentCost: "", restricted: true },
      governance: plan.governance, calendar: plan.calendar, rules: plan.rules, thresholds: plan.thresholds, handoverRules: plan.handoverRules,
      activities, links: plan.links,
      schedule: { start: activities.map(a => a.start).filter(Boolean).sort()[0] ?? "", finish: sch.finish, critical: sch.critical, error: sch.error, target: plan.charter.finishOn, baselineFinish: baseline?.finish ?? "", variance, reference: baseline ? "baseline" : plan.charter.finishOn ? "target date" : "", progress: overall, planned, done, total: leaves.length },
      baselines: plan.baselines.map(b => ({ id: b.id, name: b.name, at: b.at, by: b.by, changeId: b.changeId, rule: b.rule, finish: b.finish, activities: b.activities.length, budget: can.money ? sum(b.activities, x => x.budget) : null })),
      parcels, land, risks, issues: plan.issues.map(i => ({ ...i, age: cal && (i.sentOn || i.raisedOn) ? Math.max(0, cal.between(i.sentOn || i.raisedOn, i.answeredOn || now)) : 0 })), changes,
      deliverables: plan.deliverables.map(d => ({ ...d, waitingOn: d.status === "Submitted" ? waitingOn(plan, "deliverables", d) || d.reviewer || "Project manager" : "" })), stakeholders: plan.stakeholders, raci: plan.raci, meetings: plan.meetings, decisions: plan.decisions.map(hide),
      visits: (plan.visits ?? []).map(v => ({ ...v, activity: label(v.activityId), parcel: parcelName(v.parcelId) })).sort((a, b) => (a.checkIn.at < b.checkIn.at ? 1 : -1)), siteRadius: plan.siteRadius ?? SITE_RADIUS,
      allocations: plan.allocations, profiles: plan.profiles.map(f => (can.money ? f : { ...f, costRate: null })), load: ownLoad,
      money: can.money ? figures : null, evm: can.money ? evm : null, health: state, attention, handover,
      meta: {
        pipeline, technicalStates, legalStates, commercialStates, dealTypes, linkTypes, evmRules, workstreams, units: Object.entries(unitSystems).map(([code, u]) => ({ code, label: u.label })), states: Object.keys(states),
        documents: stateOf(plan.charter.state).documents, templates: templates.map(t => ({ code: t.code, name: t.name, description: t.description })),
        people: can.member ? access.people : [], members: access.project.members, holidays: access.holidays.length, roles: memberRoles, routeKinds,
        properties: can.manage ? (access.allProperties ?? []).map(x => ({ id: x.id, name: x.name, survey: [x.survey, x.subdivision].filter(Boolean).join("/"), village: x.village ?? "", taluk: x.taluk ?? "", district: x.district ?? "", owner: x.owner ?? "", location: x.location ?? "" })) : [],
      },
    };
  }

  const reader = (req, res, send) => {
    const viewer = projects.viewerOf(req.query.as), access = projects.access(req.params.projectId, viewer);
    if (!access) return fail(res, 404, "Project not found");
    send(access, viewer);
  };
  app.get("/api/projects/:projectId/plan", (req, res) => reader(req, res, (access, viewer) => {
    const plan = load(access.project.id), actor = viewer.name || "Administrator";
    // Who looked at prices, payments and budgets is recorded, once a day for each person.
    if (rights(access).money && !store.planLog(plan.projectId).some(h => h.area === "Access" && h.actor === actor && h.at.slice(0, 10) === new Date().toISOString().slice(0, 10)))
      store.logPlan({ projectId: plan.projectId, at: new Date().toISOString(), actor, area: "Access", action: "Viewed restricted figures", detail: "Prices, payments and budget" });
    res.json(view(plan, access, viewer));
  }));
  // People who could do an activity, best first, with the reasons. Nobody is assigned by this.
  app.get("/api/projects/:projectId/plan/recommend", (req, res) => reader(req, res, (access, viewer) => {
    const plan = load(access.project.id), v = view(plan, access, viewer), a = v.activities.find(x => x.id === req.query.activityId);
    if (!a) return fail(res, 404, "Activity not found");
    const all = allPlans(), load12 = workload(all, today(), 26);
    res.json({ items: suggest({ activity: a, people: access.people, profiles: all.flatMap(x => x.profiles), load: load12, leave: all.flatMap(x => x.leave ?? []), from: a.start, to: a.finish }) });
  }));
  // Who changed what, newest first. Entries about money are for those who may see it.
  app.get("/api/projects/:projectId/plan/history", (req, res) => reader(req, res, access => {
    const can = rights(access);
    res.json({ items: store.planLog(access.project.id).filter(h => can.money || !["Budget", "Owner"].includes(h.area)).reverse().slice(0, 500) });
  }));

  // One line for each project the person may open, for the portfolio.
  app.get("/api/portfolio", (req, res) => {
    const viewer = projects.viewerOf(req.query.as);
    const items = projects.seen(viewer).map(project => {
      const access = projects.access(project.id, viewer), v = view(load(project.id), access, viewer), high = v.risks.filter(r => r.band === "High" && r.status !== "Closed");
      return {
        id: project.id, name: project.name, client: project.client, planned: !v.empty, code: v.charter.code, programme: v.charter.programme ?? "", sponsor: v.charter.sponsor, manager: v.charter.manager || project.members.find(m => m.role === "Project manager")?.name || "",
        region: v.charter.region, city: v.charter.city, microMarket: v.charter.microMarket, unit: v.charter.unit, location: v.charter.location,
        health: v.health.overall, lines: v.health.lines, totals: v.land.totals, parcels: v.parcels.filter(x => x.stage !== "Dropped").length,
        start: v.schedule.start || v.charter.startOn, finish: v.schedule.finish, target: v.charter.finishOn, variance: v.schedule.variance, progress: v.schedule.progress, planned100: v.schedule.planned,
        approved: v.money ? v.money.totals.approved || v.money.ceiling : null, forecast: v.money ? v.money.totals.atCompletion : null,
        highRisks: high.map(r => ({ id: r.id, title: r.title })), pendingChanges: v.changes.filter(c => c.status === "Submitted").length, attention: v.attention.filter(a => a.tone === "red").length,
        critical: v.activities.filter(a => a.critical && !a.hasChildren && a.status !== "Completed").slice(0, 3).map(a => `${a.code} ${a.name}`),
        handover: v.handover.record ? "Handed over" : v.handover.ready ? "Ready for handover" : "",
      };
    });
    res.json({ items });
  });

  // People's load over every project the person may open.
  app.get("/api/resources", (req, res) => {
    const viewer = projects.viewerOf(req.query.as), open = new Set(projects.seen(viewer).map(p => p.id));
    const plans = allPlans().filter(p => open.has(p.projectId)), load = workload(plans, today(), 12);
    res.json({ ...load, allocations: plans.flatMap(p => p.allocations.map(a => ({ ...a, projectId: p.projectId, project: p.project }))) });
  });

  // What wants this person now, over every plan they may open: their activities due or overdue, decisions waiting on
  // them, their queries and risks past their dates, and payments due. Shown with the reminders in the top bar.
  // The plan's part of Tasks & Approvals, in the same rows as the steps: activities a person owns, and decisions
  // waiting for them; for a manager also the open activities of everyone on their projects. Step activities are left
  // out: the steps are listed as they are.
  function worklist(viewer) {
    const me = viewer.name, now = today(), mine = [], team = [];
    for (const project of projects.seen(viewer)) {
      const access = projects.access(project.id, viewer), plan = load(project.id);
      if (!plan.activities.length) continue;
      const v = view(plan, access, viewer), base = { projectId: project.id, project: project.name, propertyId: "", source: "plan" };
      for (const a of v.activities.filter(x => !x.hasChildren && !x.milestone && x.status !== "Completed" && !fromStep(x))) {
        const own = !!me && a.owner === me, waiting = ["Waiting", "Blocked"].includes(a.status);
        const row = { ...base, key: a.id, step: `${a.code} ${a.name}`, property: a.parcels.join(", "), status: a.status, assignee: a.owner, dueOn: a.finish, overdue: !!a.finish && a.finish < now, waiting,
          todo: own ? (waiting ? "" : "Do") : "", link: `/projects/${project.id}/plan/wbs` };
        if (own) mine.push(row);
        if (access.manages) team.push(row);
      }
      const decides = (kind, item, author) => decider({ plan: withRoles(plan, access), kind, item, actor: me || "Administrator", actorRoles: access.roles, admin: viewer.admin, manages: access.manages, author, day: now }).ok;
      const decision = (key, step, tab, author) => mine.push({ ...base, key, step, property: "", status: "Submitted", assignee: author, dueOn: "", overdue: false, waiting: false, todo: "Approve", link: `/projects/${project.id}/plan/${tab}` });
      for (const c of v.changes.filter(x => x.status === "Submitted" && decides("changes", x, x.requestedBy))) decision(c.id, `Change request ${c.id}: ${c.title}`, "changes", c.requestedBy);
      for (const d of v.deliverables.filter(x => x.status === "Submitted" && x.submittedBy !== (me || "Administrator") && (plan.routes.deliverables?.length ? decides("deliverables", x, x.submittedBy) : access.manages || x.reviewer === me))) decision(d.id, `Review: ${d.name}`, "deliverables", d.submittedBy);
      if (plan.businessCase.status === "Submitted" && decides("businessCase", plan.businessCase, plan.businessCase.submittedBy)) decision("business-case", "Business case", "charter", plan.businessCase.submittedBy);
    }
    return { mine, team };
  }

  app.get("/api/plan-notices", (req, res) => {
    const viewer = projects.viewerOf(req.query.as), me = viewer.name, now = today(), items = [];
    const soon = d => d && d >= now && Date.parse(d) - Date.parse(now) <= 3 * 864e5;
    for (const project of projects.seen(viewer)) {
      const access = projects.access(project.id, viewer), plan = load(project.id);
      if (!plan.activities.length && !plan.parcels.length) continue;
      const v = view(plan, access, viewer), add = (kind, tab, id, text, dueOn = "") => items.push({ kind, projectId: project.id, project: project.name, tab, id, text, dueOn });
      const mineOrManaged = a => (me ? a.owner === me : false);
      // Steps have their own reminders (/api/notices): not repeated here.
      for (const a of v.activities.filter(x => !x.hasChildren && x.status !== "Completed" && !fromStep(x) && mineOrManaged(x))) {
        if (a.finish && a.finish < now) add("Overdue", "wbs", a.id, `${a.code} ${a.name}`, a.finish);
        else if (a.status === "Blocked") add("Blocked", "wbs", a.id, `${a.code} ${a.name}: ${a.blockedBy.at(-1)}`, a.finish);
        else if (soon(a.finish)) add("Due soon", "wbs", a.id, `${a.code} ${a.name}`, a.finish);
        else if (a.status === "Not started" && (a.start <= now || soon(a.start))) add("Ready to start", "wbs", a.id, `${a.code} ${a.name}`, a.start);
      }
      const actorRoles = access.roles, decides = (kind, item, author) => decider({ plan: withRoles(plan, access), kind, item, actor: me || "Administrator", actorRoles, admin: viewer.admin, manages: access.manages, author, day: now }).ok;
      for (const c of v.changes.filter(x => x.status === "Submitted" && decides("changes", x, x.requestedBy))) add("Waiting for your decision", "changes", c.id, `${c.id} ${c.title}`);
      for (const d of v.deliverables.filter(x => x.status === "Submitted" && x.submittedBy !== (me || "Administrator") && (plan.routes.deliverables?.length ? decides("deliverables", x, x.submittedBy) : access.manages || x.reviewer === me))) add("Waiting for your decision", "deliverables", d.id, `${d.id} ${d.name}`);
      if (plan.businessCase.status === "Submitted" && decides("businessCase", plan.businessCase, plan.businessCase.submittedBy)) add("Waiting for your decision", "charter", "", "Business case");
      for (const i of v.issues.filter(x => !["Resolved", "Closed"].includes(x.status) && (x.owner === me || (access.manages && x.age > 10)) && ((x.targetOn && x.targetOn < now) || (x.kind === "Query" && x.age > 5)))) add("Overdue", "issues", i.id, `${i.id} ${i.title}`, i.targetOn);
      for (const r of v.risks.filter(x => x.status !== "Closed" && x.owner === me && x.targetOn && x.targetOn < now)) add("Overdue", "risks", r.id, `${r.id} ${r.title}`, r.targetOn);
      if (v.money) for (const d of v.money.land.dues.filter(x => x.dueOn && (x.overdue || soon(x.dueOn)))) add(d.overdue ? "Overdue" : "Due soon", "land", d.parcelId, `${d.owner}: ${d.label}`, d.dueOn);
    }
    const rank = ["Waiting for your decision", "Overdue", "Blocked", "Due soon", "Ready to start"];
    res.json({ items: items.sort((a, b) => rank.indexOf(a.kind) - rank.indexOf(b.kind) || ((a.dueOn || "9") < (b.dueOn || "9") ? -1 : 1)) });
  });

  // The field app's list for the day: site work owned by this person, where it is, and the photos it needs.
  // The field app reads this; its visits are saved through /api/field-app as before.
  app.get("/api/field-tasks", (req, res) => {
    const viewer = projects.viewerOf(req.query.as), me = viewer.name, items = [];
    for (const project of projects.seen(viewer)) {
      const access = projects.access(project.id, viewer), plan = load(project.id);
      if (!plan.activities.length) continue;
      const v = view(plan, access, viewer);
      for (const a of v.activities.filter(x => !x.hasChildren && x.status !== "Completed" && ["Field Inspection", "Survey and Boundary"].includes(x.workstream) && (!me || x.owner === me))) {
        const parcel = v.parcels.find(p => a.parcelIds.includes(p.id));
        items.push({ projectId: project.id, project: project.name, activityId: a.id, activity: `${a.code} ${a.name}`, status: a.status, start: a.start, finish: a.finish, owner: a.owner,
          parcel: parcel ? { id: parcel.id, name: parcel.name, village: parcel.village, location: parcel.location, pin: pinOf(parcel), boundary: parcel.boundary, surveys: parcel.surveys.map(s => s.number), extent: parcel.extent } : null,
          photos: plan.photos ?? [], radius: plan.siteRadius ?? SITE_RADIUS,
          visits: (plan.visits ?? []).filter(v => v.activityId === a.id).map(v => ({ id: v.id, at: v.checkIn.at, by: v.by, done: !!v.checkOut, score: v.completeness?.score ?? 0, photos: v.photos.length, uploaded: v.photos.filter(x => x.uploaded).length })) });
      }
    }
    res.json({ items: items.sort((a, b) => (a.start < b.start ? -1 : 1)), hazards, accessTypes });
  });

  // ---- Changing the plan ----
  // `needs`: "manage", "money" or "member". The handler changes `plan` and says what to log, or returns an error.
  const route = (path, needs, work) => app.post(`/api/projects/:projectId/plan${path}`, (req, res) => {
    const body = req.body ?? {}, viewer = projects.viewerOf(body.as ?? req.query.as), access = projects.access(req.params.projectId, viewer);
    if (!access) return fail(res, 404, "Project not found");
    const can = rights(access);
    if (needs === "manage" && !can.manage) return fail(res, 403, "Only the project manager or an administrator can do this");
    if (needs === "money" && !can.money) return fail(res, 403, "You do not have permission to see or change this");
    if (!can.member) return fail(res, 403, "You are not on the team of this project");
    const plan = load(access.project.id);
    // Sent twice (a retry on a poor connection): the first one counted.
    const key = text(body.key, 60);
    if (key && plan.keys.includes(key)) return res.json(view(plan, access, viewer));
    if (body.rev !== undefined && Number(body.rev) !== plan.rev) return fail(res, 409, "Someone else changed the plan. Reload the page and try again.");
    if (plan.handover && path !== "/handover/reopen") return fail(res, 409, "This project has been handed over. Reopen it to change the plan.");
    // The step activities follow the project's steps: they are changed on the project page.
    if (path.startsWith("/activities")) {
      const named = [req.params.activityId, body.id, body.parent, ...(Array.isArray(body.ids) ? body.ids : [])].filter(Boolean);
      if (named.some(id => fromStep(plan.activities.find(a => a.id === id)))) return fail(res, 409, "This comes from the project's steps: change it on the project page, where the step is done and approved");
    }
    if (path === "/links/:linkId/remove" && plan.links.find(l => l.id === req.params.linkId)?.fromSteps) return fail(res, 409, "This order comes from the stages of the project's steps: change the stages on the project page");
    const known = { people: access.people, parcels: plan.parcels.map(x => x.id), activities: plan.activities.map(a => a.id), lines: plan.budget.map(b => b.id), today: today() };
    const out = work({ body, params: req.params, plan, access, can, viewer, actor: viewer.name || "Administrator", today: today(), known });
    if (out?.error) return fail(res, out.code ?? 400, out.error);
    const after = scheduleOf(plan, access);
    if (after.error) return fail(res, 409, after.error);
    plan.rev++;
    if (key) plan.keys = [...plan.keys, key].slice(-50);
    // Today's line for the trends, worked out on the whole plan.
    const whole = view(plan, { ...access, manages: true, roles: access.roles }, { name: "", admin: true });
    daySnapshot(plan, { totals: whole.land.totals, health: whole.health.overall, scheduleFinish: whole.schedule.finish, progress: whole.schedule.progress, today: today() });
    savePlan(plan, { projectId: plan.projectId, at: new Date().toISOString(), actor: viewer.name || "Administrator", area: out.area, action: out.action, detail: text(out.detail ?? "", 500) });
    res.status(out.created ? 201 : 200).json({ ...view(plan, access, viewer), made: out.made ?? "" });
  });

  route("/charter", "manage", ({ body, plan, known }) => {
    const c = { ...plan.charter };
    for (const k of ["code", "programme", "businessUnit", "region", "city", "microMarket", "location", "developmentType", "productType"]) if (body[k] !== undefined) c[k] = text(body[k], 150);
    for (const k of ["objectives", "justification", "benefits", "constraints", "assumptions", "dependencies", "successCriteria"]) if (body[k] !== undefined) c[k] = text(body[k], 4000);
    for (const k of ["sponsor", "manager"]) if (body[k] !== undefined) { c[k] = text(body[k], 100); if (c[k] && !known.people.includes(c[k])) return { error: "Choose a person of the organization" }; }
    if (body.state !== undefined) { if (!Object.hasOwn(states, body.state)) return { error: "Choose the state" }; c.state = body.state; }
    if (body.unit !== undefined) { if (!Object.hasOwn(unitSystems, body.unit)) return { error: "Choose the unit of land" }; c.unit = body.unit; }
    for (const k of ["targetExtent", "minContiguous"]) if (body[k] !== undefined) { c[k] = readExtent(body[k]); if (c[k] === null) return { error: "Enter the extent as a number" }; }
    for (const k of ["maxBudget", "targetCostPerAcre"]) if (body[k] !== undefined) { c[k] = money(body[k]); if (c[k] === null) return { error: "Enter the amount in rupees" }; }
    for (const k of ["startOn", "finishOn"]) if (body[k] !== undefined) { c[k] = day(body[k]); if (c[k] === null) return { error: "Enter the date" }; }
    if (c.startOn && c.finishOn && c.finishOn < c.startOn) return { error: "The target completion date is before the start date" };
    if (c.minContiguous > c.targetExtent && c.targetExtent) return { error: "The minimum contiguous extent is more than the target extent" };
    // A date in an approved baseline is changed by a change request, not here.
    if (plan.baselines.length && (c.finishOn !== plan.charter.finishOn || c.targetExtent !== plan.charter.targetExtent)) return { code: 409, error: "The plan has an approved baseline. Change the target date or extent with a change request." };
    plan.charter = c;
    if (Array.isArray(body.weekend)) plan.calendar.weekend = [...new Set(body.weekend.map(Number).filter(n => Number.isInteger(n) && n >= 1 && n <= 6))];
    return { area: "Charter", action: "Charter saved" };
  });

  route("/business-case", "member", ({ body, plan, actor, access, viewer, today: now }) => {
    const b = { ...plan.businessCase };
    if (body.decide) {
      if (!["Approved", "Rejected", "Returned"].includes(body.decide)) return { error: "Choose the decision" };
      if (b.status !== "Submitted") return { code: 409, error: "The business case is not waiting for a decision" };
      const who = decider({ plan: withRoles(plan, access), kind: "businessCase", item: b, actor, actorRoles: access.roles, admin: viewer.admin, manages: access.manages, author: b.submittedBy, day: now });
      if (!who.ok) return { code: 403, error: who.error };
      const note = text(body.note, 1000);
      b.approvals = [...(b.approvals ?? []), { step: who.label, by: actor, on: now, decision: body.decide, note }];
      if (body.decide === "Approved" && !who.last) { b.step = (b.step ?? 0) + 1; plan.businessCase = b; return { area: "Business case", action: "Business case approved at a step", detail: who.label }; }
      Object.assign(b, { status: body.decide === "Returned" ? "Draft" : body.decide, step: 0, decidedBy: actor, decidedOn: now, note });
      plan.businessCase = b;
      return { area: "Business case", action: `Business case ${body.decide.toLowerCase()}`, detail: note };
    }
    if (!access.manages) return { code: 403, error: "Only the project manager or an administrator can do this" };
    if (b.status === "Approved") return { code: 409, error: "An approved business case is not edited. Raise a change request." };
    for (const k of ["alignment", "acquisition", "demand", "potential", "revenue", "landCost", "developmentCost", "feasibility", "alternatives", "recommendation"]) if (body[k] !== undefined) b[k] = text(body[k], 4000);
    if (body.submit) { if (!b.recommendation) return { error: "Write the management recommendation before submitting" }; Object.assign(b, { status: "Submitted", submittedBy: actor, submittedOn: now, step: 0 }); }
    plan.businessCase = b;
    return { area: "Business case", action: body.submit ? "Business case submitted" : "Business case saved" };
  });

  route("/settings", "manage", ({ body, plan, access, known }) => {
    for (const k of ["steering", "escalation", "approvals", "reviews"]) if (body[k] !== undefined) plan.governance[k] = text(body[k], 4000);
    if (body.handoverRules && typeof body.handoverRules === "object") for (const [k] of handoverRules) if (body.handoverRules[k] !== undefined) plan.handoverRules[k] = !!body.handoverRules[k];
    if (body.rules && typeof body.rules === "object") for (const k of Object.keys(plan.rules)) if (body.rules[k] !== undefined) plan.rules[k] = !!body.rules[k];
    if (body.thresholds && typeof body.thresholds === "object") for (const [k, v] of Object.entries(body.thresholds)) { const n = Number(v); if (Number.isFinite(n) && n >= 0) plan.thresholds[k] = n; }
    const roles = [...new Set([...access.project.members.map(m => m.role), ...moneyRoles])];
    if (body.routes && typeof body.routes === "object") for (const kind of Object.keys(routeKinds)) if (body.routes[kind] !== undefined) {
      // An approver must be able to open the project: a member of its team.
      const { steps, error } = readRoute(body.routes[kind], [...new Set(access.project.members.map(m => m.name))], roles);
      if (error) return { error: `${routeKinds[kind]}: ${error}` };
      if (kind === "changes" && plan.changes.some(c => c.status === "Submitted") || kind === "deliverables" && plan.deliverables.some(d => d.status === "Submitted") || kind === "businessCase" && plan.businessCase.status === "Submitted")
        if (JSON.stringify(steps) !== JSON.stringify(plan.routes[kind] ?? [])) return { code: 409, error: `${routeKinds[kind]}: decide what is waiting before changing its route` };
      plan.routes[kind] = steps;
    }
    if (Array.isArray(body.delegations)) {
      const list = body.delegations.map(d => ({ from: text(d?.from, 100), to: text(d?.to, 100), fromDay: day(d?.fromDay), toDay: day(d?.toDay) })).filter(d => d.from || d.to);
      const team = access.project.members.map(m => m.name);
      if (list.some(d => !team.includes(d.from) || !team.includes(d.to) || d.from === d.to)) return { error: "A delegation is from one member of the team to another" };
      if (list.some(d => d.fromDay === null || d.toDay === null || (d.fromDay && d.toDay && d.toDay < d.fromDay))) return { error: "Enter the dates of each delegation" };
      plan.delegations = list;
    }
    if (Array.isArray(body.scopes)) {
      const list = body.scopes.map(x => ({ person: text(x?.person, 100), parcelIds: Array.isArray(x?.parcelIds) ? x.parcelIds.filter(id => known.parcels.includes(id)) : [] })).filter(x => x.person);
      if (list.some(x => !known.people.includes(x.person) || !x.parcelIds.length)) return { error: "Limit each person to at least one parcel of this project" };
      if (new Set(list.map(x => x.person)).size !== list.length) return { error: "A person is listed twice" };
      plan.scopes = list;
    }
    if (body.extraWork !== undefined) { const { lines, error } = readExtraWork(body.extraWork); if (error) return { error }; plan.extraWork = lines; }
    if (Array.isArray(body.photos)) { const list = [...new Set(body.photos.map(x => text(x, 100)).filter(Boolean))].slice(0, 20); if (!list.length) return { error: "Keep at least one required photo" }; plan.photos = list; }
    if (Array.isArray(body.holidays)) {
      const list = body.holidays.map(h => ({ day: day(h?.day), name: text(h?.name, 80) })).filter(h => h.day !== "");
      if (list.some(h => h.day === null || !h.name)) return { error: "Each project holiday needs a date and a name" };
      plan.calendar.holidays = [...new Map(list.map(h => [h.day, h])).values()].sort((a, b) => (a.day < b.day ? -1 : 1));
    }
    return { area: "Governance", action: "Settings saved" };
  });

  // The stages of the programme, made once from a template.
  route("/template", "manage", ({ body, plan }) => {
    const template = templates.find(t => t.code === body.template);
    if (!template) return { error: "Choose a template" };
    if (plan.activities.some(a => a.tkey && !a.parcelIds.length && a.tkey !== "parcels-root" && !fromStep(a))) return { code: 409, error: "This plan was already started from a template" };
    const entries = [], headings = new Map();
    for (const [name, list] of template.groups) { const heading = addActivity(plan, { name }); for (const e of list) { entries.push(e); headings.set(e[0], heading.id); } }
    const ids = new Map();
    for (const [key, name, days, stream, more = {}] of entries) {
      const made = addActivity(plan, { parent: headings.get(key), name, duration: days, workstream: stream, milestone: more.milestone, tkey: key });
      ids.set(key, made.id);
      if (more.deliverable) addDeliverable(plan, more.deliverable, made.id);
    }
    for (const [key, , , , more = {}] of entries) for (const before of more.after ?? []) addLink(plan, ids.get(before), ids.get(key));
    // Parcels recorded before the template: their work is tied to it now.
    for (const x of plan.parcels) { addLink(plan, ids.get("approach"), parcelActivity(plan, x.id, "negotiation")); addLink(plan, parcelActivity(plan, x.id, "agreement"), ids.get("agreements")); addLink(plan, parcelActivity(plan, x.id, "registration"), ids.get("registered")); }
    // Headings keep the order of the template, before the parcels.
    return { area: "Plan", action: "Plan started from a template", detail: template.name };
  });

  // ---- Pricing: a recommended first-year base price for each product on a parcel ----
  // Kept as a history: a revision is a new line, and the latest line of each product is the recommendation.
  route("/parcels/:parcelId/pricing", "member", ({ body, params, plan, actor, today: now }) => {
    const parcel = plan.parcels.find(p => p.id === params.parcelId);
    if (!parcel) return { code: 404, error: "Parcel not found" };
    const product = text(body.product, 40), price = Number(body.price), basis = text(body.basis, 2000);
    if (!["Apartment", "Villa", "Row villa", "Plot", "Commercial"].includes(product)) return { error: "Choose the product" };
    if (!Number.isFinite(price) || price <= 0 || price > 1e6) return { error: "Enter the price in rupees a square foot" };
    if (!basis) return { error: "Say what the price is based on" };
    const comps = (Array.isArray(body.competitors) ? body.competitors : []).map(x => text(x, 20)).filter(Boolean).slice(0, 30);
    const before = [...(parcel.pricing ?? [])].reverse().find(x => x.product === product);
    parcel.pricing = [...(parcel.pricing ?? []), { id: nextId(plan, "PRC"), product, price: Math.round(price), basis, competitors: comps, on: now, by: actor, revises: before?.id ?? "" }];
    return { area: "Pricing", action: before ? "Price revised" : "Price recommended", detail: `${parcel.name} · ${product} ₹${Math.round(price)}${before ? ` (was ₹${before.price})` : ""}` };
  });

  // ---- Site visits from the field app ----
  route("/visits", "member", ({ body, plan, can, viewer, actor }) => {
    const a = plan.activities.find(x => x.id === text(body.activityId, 40));
    if (!a) return { code: 404, error: "Activity not found" };
    if (!can.manage && a.owner !== viewer.name) return { code: 403, error: "Only the owner of the activity or the project manager records its visit" };
    const parcel = plan.parcels.find(p => a.parcelIds.includes(p.id)), now = new Date().toISOString();
    const { visit, error } = readVisit(body, { parcel, radius: plan.siteRadius ?? SITE_RADIUS, now });
    if (error) return { error };
    plan.visits ??= [];
    const existing = plan.visits.find(v => v.id === visit.id);
    if (existing && existing.by !== actor) return { code: 409, error: "This visit was recorded by someone else" };
    const saved = { ...visit, activityId: a.id, parcelId: parcel?.id ?? "", by: actor, receivedAt: existing?.receivedAt ?? now, updatedAt: now,
      photos: visit.photos.map(x => ({ ...x, uploaded: existing?.photos.find(y => y.id === x.id)?.uploaded ?? false })) };
    saved.completeness = completeness(saved, plan.photos ?? defaultPhotos);
    if (existing) plan.visits[plan.visits.indexOf(existing)] = saved; else plan.visits.push(saved);
    // The activity has begun on the day of the check-in, when nothing holds it back.
    const startOn = today(new Date(saved.checkIn.at)), rows = scheduleOf(plan, { holidays: [] }).rows;
    const waits = plan.links.some(l => l.to === a.id && l.type === "FS" && !rows.get(l.from)?.done);
    const gated = a.gate === "legal" && a.parcelIds.some(id => { const p = plan.parcels.find(x => x.id === id); return !p?.surveys.length || p.surveys.some(x => !["Cleared", "Cleared with conditions"].includes(x.legal)); });
    if (!a.actualStart && !waits && !gated) a.actualStart = startOn;
    // Checked out: the site visit report of the activity goes for review.
    if (saved.checkOut) for (const d of plan.deliverables.filter(x => x.activityId === a.id && ["Not submitted", "Rejected"].includes(x.status)))
      Object.assign(d, { status: "Submitted", version: (d.version ?? 0) + 1, submittedOn: today(), submittedBy: actor, reference: `Site visit ${saved.id.slice(0, 8)}, ${saved.completeness.score}% complete`, comments: "", step: 0 });
    return { area: "Field", action: existing ? "Site visit updated" : "Site visit recorded", detail: `${a.name}${parcel ? ` · ${parcel.name}` : ""} · ${saved.completeness.score}%`, created: !existing, made: saved.id };
  });

  // Photos come after their visit, one at a time, each checked against the fingerprint the phone took.
  // Only the server has uploads; the files-only build has none of this.
  if (files) {
    const readPhoto = async (req, res, next) => {
      const sent = await files.formOf(req), file = sent?.get("file");
      if (file?.size) { const bytes = Buffer.from(await file.arrayBuffer()); req.photo = { fields: Object.fromEntries([...sent.entries()].filter(([, v]) => typeof v === "string")), bytes, type: file.type,
        hash: Buffer.from(await globalThis.crypto.subtle.digest("SHA-256", bytes)).toString("hex") }; }
      next();
    };
    app.post("/api/projects/:projectId/plan/visits/:visitId/photos", files.upload, readPhoto, (req, res) => {
      const p = req.photo;
      if (!p) return fail(res, 415, "Send the photo as a file");
      const viewer = projects.viewerOf(p.fields.as ?? req.query.as), access = projects.access(req.params.projectId, viewer);
      if (!access) return fail(res, 404, "Project not found");
      const plan = load(access.project.id), visit = (plan.visits ?? []).find(v => v.id === req.params.visitId);
      if (!visit) return fail(res, 404, "Send the visit before its photos");
      const actor = viewer.name || "Administrator";
      if (visit.by !== actor && !access.manages) return fail(res, 403, "Only the person who made the visit sends its photos");
      const meta = visit.photos.find(x => x.id === p.fields.photoId);
      if (!meta) return fail(res, 404, "This photo is not part of the visit");
      if (!/^image\/(jpeg|png|webp)$/.test(p.type)) return fail(res, 400, "Send a JPEG, PNG or WebP photo");
      if (p.hash !== meta.hash) return fail(res, 422, "The photo does not match the fingerprint taken when it was made");
      if (!store.photo(meta.id)) store.savePhoto({ id: meta.id, projectId: plan.projectId, visitId: visit.id, label: meta.label, type: p.type, size: p.bytes.length, hash: p.hash, by: actor }, p.bytes);
      if (!meta.uploaded) {
        meta.uploaded = true; plan.rev++;
        savePlan(plan, { projectId: plan.projectId, at: new Date().toISOString(), actor, area: "Field", action: "Site photo received", detail: `${meta.label} · ${visit.id.slice(0, 8)}` });
      }
      res.json({ uploaded: true, id: meta.id });
    });
    app.get("/api/projects/:projectId/plan/photos/:photoId", (req, res) => {
      const access = projects.access(req.params.projectId, projects.viewerOf(req.query.as)), kept = store.photo(req.params.photoId);
      if (!access || !kept || kept.meta.projectId !== access.project.id) return fail(res, 404, "Photo not found");
      res.set("Cache-Control", "private, max-age=86400").type(kept.meta.type).send(kept.content);
    });
  }

  // ---- Land ----
  const readParcel = (body, plan, existing) => {
    const p = existing ? { ...existing } : { id: "", name: "", village: "", taluk: "", district: "", stage: "Lead", dealType: dealTypes[0], claimed: 0, verified: 0, kharab: 0, location: "", adjoins: [], evaluatedOn: "", approvedOn: "", technical: "Not assessed", technicalNote: "", areaShare: "", revenueShare: "", propertyId: "", note: "", surveys: [], owners: [], history: [] };
    for (const k of ["name", "village", "taluk", "district", "areaShare", "revenueShare"]) if (body[k] !== undefined) p[k] = text(body[k], 150);
    if (body.note !== undefined) p.note = text(body.note, 2000);
    if (!p.name) return { error: "Name the parcel" };
    if (plan.parcels.some(x => x.id !== p.id && x.name.toLowerCase() === p.name.toLowerCase())) return { error: "Another parcel of this project has that name" };
    if (body.stage !== undefined) { if (!pipeline.includes(body.stage)) return { error: "Choose the stage" }; p.stage = body.stage; }
    if (body.dealType !== undefined) { if (!dealTypes.includes(body.dealType)) return { error: "Choose the deal type" }; p.dealType = body.dealType; }
    if (body.technicalNote !== undefined) p.technicalNote = text(body.technicalNote, 2000);
    if (body.technical !== undefined) { if (!technicalStates.includes(body.technical)) return { error: "Choose the technical feasibility" }; p.technical = body.technical; }
    if (["Feasible with conditions", "Not feasible"].includes(p.technical) && !p.technicalNote) return { error: "Write the conditions or the reason in the technical note" };
    for (const k of ["claimed", "verified", "kharab"]) if (body[k] !== undefined) { p[k] = readExtent(body[k]); if (p[k] === null) return { error: "Enter the extent as a number" }; }
    if (!p.claimed && !p.verified) return { error: "Enter the claimed or the verified extent" };
    for (const k of ["evaluatedOn", "approvedOn"]) if (body[k] !== undefined) { p[k] = day(body[k]); if (p[k] === null) return { error: "Enter the date" }; }
    if (p.approvedOn && !p.evaluatedOn) return { error: "A parcel is evaluated before it is approved for pursuit" };
    if (body.location !== undefined) { const m = /^\s*(-?\d{1,2}(?:\.\d+)?)\s*,\s*(-?\d{1,3}(?:\.\d+)?)\s*$/.exec(text(body.location, 60)); if (body.location && !m) return { error: "Enter the location as latitude, longitude" }; p.location = m ? `${m[1]},${m[2]}` : ""; }
    if (body.propertyId !== undefined) { p.propertyId = text(body.propertyId, 40); if (p.propertyId && !find(p.propertyId)) return { error: "Link a property registered in this organization" }; }
    if (body.boundary !== undefined) { const { points, error } = readBoundary(body.boundary); if (error) return { error }; p.boundary = points; }
    if (Array.isArray(body.adjoins)) p.adjoins = [...new Set(body.adjoins.map(x => text(x, 40)))].filter(id => id !== p.id && plan.parcels.some(x => x.id === id));
    // A stage that names a fact needs the fact.
    const owners = p.owners, all = test => owners.length > 0 && owners.every(test);
    if (["Agreement executed", "Registration pending"].includes(p.stage) && !all(o => o.agreementOn)) return { code: 409, error: "This stage needs a signed agreement with every owner of the parcel" };
    if (p.stage === "Registered" && !all(o => o.registeredOn)) return { code: 409, error: "This stage needs the registration of every owner's land" };
    if (p.stage === "Legally cleared" && !(p.surveys.length && p.surveys.every(s => s.legal === "Cleared"))) return { code: 409, error: "This stage needs a clear title on every survey number of the parcel" };
    if (p.stage === "Dropped" && !p.note) return { error: "Say in the note why the parcel is dropped" };
    return { parcel: p };
  };
  const touch = (plan, parcel) => { for (const x of plan.parcels) { const has = (x.adjoins ?? []).includes(parcel.id), should = parcel.adjoins.includes(x.id); if (x.id !== parcel.id && has !== should) x.adjoins = should ? [...(x.adjoins ?? []), parcel.id] : x.adjoins.filter(id => id !== parcel.id); } };

  route("/parcels", "manage", ({ body, plan, actor, today: now }) => {
    const existing = body.id ? plan.parcels.find(x => x.id === body.id) : null;
    if (body.id && !existing) return { code: 404, error: "Parcel not found" };
    const { parcel, error, code } = readParcel(body, plan, existing);
    if (error) return { error, code };
    if (existing) {
      if (existing.stage !== parcel.stage) parcel.history = [...(parcel.history ?? []), { at: now, by: actor, text: `${existing.stage} → ${parcel.stage}` }];
      plan.parcels[plan.parcels.indexOf(existing)] = parcel; touch(plan, parcel);
      return { area: "Land", action: "Parcel changed", detail: `${parcel.id} · ${parcel.name}${existing.stage !== parcel.stage ? ` · ${existing.stage} → ${parcel.stage}` : ""}` };
    }
    parcel.id = nextId(plan, "PCL"); parcel.history = [{ at: now, by: actor, text: "Added" }];
    plan.parcels.push(parcel); touch(plan, parcel);
    if (plan.rules.autoWork) workForParcel(plan, parcel);
    return { area: "Land", action: "Parcel added", detail: `${parcel.id} · ${parcel.name}`, created: true, made: parcel.id };
  });

  route("/parcels/:parcelId/surveys", "manage", ({ body, params, plan }) => {
    const parcel = plan.parcels.find(x => x.id === params.parcelId);
    if (!parcel) return { code: 404, error: "Parcel not found" };
    const existing = body.id ? parcel.surveys.find(s => s.id === body.id) : null;
    if (body.id && !existing) return { code: 404, error: "Survey number not found" };
    const s = existing ? { ...existing } : { id: "", number: "", village: parcel.village, hobli: "", taluk: parcel.taluk, extent: 0, kharab: 0, legal: "Not started", legalNote: "", documents: stateOf(plan.charter.state).documents.map(name => ({ name, received: false })), subdivisions: [] };
    for (const k of ["number", "village", "hobli", "taluk"]) if (body[k] !== undefined) s[k] = text(body[k], 80);
    if (body.legalNote !== undefined) s.legalNote = text(body.legalNote, 2000);
    if (!s.number) return { error: "Enter the survey number" };
    if (parcel.surveys.some(x => x.id !== s.id && x.number.toLowerCase() === s.number.toLowerCase() && (x.village || "").toLowerCase() === (s.village || "").toLowerCase())) return { error: "This parcel already has that survey number" };
    for (const k of ["extent", "kharab"]) if (body[k] !== undefined) { s[k] = readExtent(body[k]); if (s[k] === null) return { error: "Enter the extent as a number" }; }
    if (!s.extent) return { error: "Enter the extent of the survey number" };
    if (s.kharab > s.extent) return { error: "The kharab extent is more than the survey number" };
    if (Array.isArray(body.subdivisions)) {
      const parts = body.subdivisions.map(x => ({ id: text(x?.id, 40) || nextId(plan, "SUB"), hissa: text(x?.hissa, 30), extent: readExtent(x?.extent) })).filter(x => x.hissa);
      if (parts.some(x => x.extent === null)) return { error: "Enter the extent of each subdivision as a number" };
      if (new Set(parts.map(x => x.hissa.toLowerCase())).size !== parts.length) return { error: "A subdivision is entered twice" };
      s.subdivisions = parts;
    }
    if (Array.isArray(body.documents)) s.documents = s.documents.map(d => ({ ...d, received: body.documents.includes(d.name) }));
    if (body.legal !== undefined) {
      if (!legalStates.includes(body.legal)) return { error: "Choose the legal status" };
      const missing = s.documents.filter(d => !d.received).map(d => d.name);
      if (body.legal === "Cleared" && plan.rules.documentsBeforeClearance && missing.length) return { code: 409, error: `The title cannot be marked clear while documents are missing: ${missing.join(", ")}` };
      if (["Cleared with conditions", "Not clear"].includes(body.legal) && !s.legalNote) return { error: "Write the conditions or the defect in the legal note" };
      s.legal = body.legal;
    }
    if (existing) { parcel.surveys[parcel.surveys.indexOf(existing)] = s; return { area: "Land", action: "Survey number changed", detail: `${parcel.name} · Sy. No. ${s.number}${existing.legal !== s.legal ? ` · ${existing.legal} → ${s.legal}` : ""}` }; }
    s.id = nextId(plan, "SVY"); parcel.surveys.push(s);
    if (plan.rules.autoWork) workForSurvey(plan, parcel, s);
    return { area: "Land", action: "Survey number added", detail: `${parcel.name} · Sy. No. ${s.number}`, created: true, made: s.id };
  });

  route("/parcels/:parcelId/owners", "money", ({ body, params, plan, can }) => {
    if (!can.manage) return { code: 403, error: "Only the project manager or an administrator can do this" };
    const parcel = plan.parcels.find(x => x.id === params.parcelId);
    if (!parcel) return { code: 404, error: "Parcel not found" };
    const existing = body.id ? parcel.owners.find(o => o.id === body.id) : null;
    if (body.id && !existing) return { code: 404, error: "Owner not found" };
    const o = existing ? { ...existing } : { id: "", name: "", contact: "", extent: 0, commercial: "Not approached", asking: 0, negotiated: 0, approved: 0, agreement: 0, advance: 0, agreementOn: "", registeredOn: "", registrationNo: "", payments: [], note: "" };
    for (const k of ["name", "contact", "registrationNo"]) if (body[k] !== undefined) o[k] = text(body[k], 150);
    if (body.note !== undefined) o.note = text(body.note, 2000);
    if (!o.name) return { error: "Name the owner" };
    if (body.extent !== undefined) { o.extent = readExtent(body.extent); if (o.extent === null) return { error: "Enter the extent as a number" }; }
    if (!o.extent) return { error: "Enter the extent this owner holds" };
    if (body.commercial !== undefined) { if (!commercialStates.includes(body.commercial)) return { error: "Choose the commercial status" }; o.commercial = body.commercial; }
    for (const k of ["asking", "negotiated", "approved", "agreement", "advance"]) if (body[k] !== undefined) { o[k] = money(body[k]); if (o[k] === null) return { error: "Enter the amount in rupees" }; }
    for (const k of ["agreementOn", "registeredOn"]) if (body[k] !== undefined) { o[k] = day(body[k]); if (o[k] === null) return { error: "Enter the date" }; }
    if (Array.isArray(body.payments)) {
      const list = body.payments.map(x => ({ id: text(x?.id, 40) || nextId(plan, "PAY"), label: text(x?.label, 120), amount: money(x?.amount), dueOn: day(x?.dueOn), paidOn: day(x?.paidOn) })).filter(x => x.label);
      if (list.some(x => x.amount === null || x.dueOn === null || x.paidOn === null || !x.amount)) return { error: "Each payment needs an amount, and dates that are real" };
      o.payments = list;
    }
    // Each state of the land rests on its own fact, in order.
    if (o.agreementOn && o.commercial !== "Agreed") return { code: 409, error: "An agreement is signed only after the owner has agreed terms" };
    if (o.agreementOn && !o.agreement) return { error: "Enter the agreement amount" };
    if (o.registeredOn && !o.agreementOn) return { code: 409, error: "Land is registered only after its agreement is signed" };
    if (o.registeredOn && !o.registrationNo) return { error: "Enter the registration document number" };
    const paid = sum(o.payments, x => (x.paidOn ? x.amount : 0));
    if (o.agreement && paid > o.agreement) return { error: "The payments made are more than the agreement amount" };
    if (existing) parcel.owners[parcel.owners.indexOf(existing)] = o; else { o.id = nextId(plan, "OWN"); parcel.owners.push(o); }
    return { area: "Owner", action: existing ? "Owner changed" : "Owner added", detail: `${parcel.name} · ${o.name}`, created: !existing, made: o.id };
  });

  // Taking a survey number or an owner off a parcel: allowed only while nothing rests on it.
  route("/parcels/:parcelId/:list/:itemId/remove", "manage", ({ params, plan }) => {
    const parcel = plan.parcels.find(x => x.id === params.parcelId);
    if (!parcel || !["surveys", "owners"].includes(params.list)) return { code: 404, error: "Not found" };
    const item = parcel[params.list].find(x => x.id === params.itemId);
    if (!item) return { code: 404, error: "Not found" };
    if (params.list === "owners" && (item.agreementOn || (item.payments ?? []).some(x => x.paidOn))) return { code: 409, error: "An owner with a signed agreement or a payment made is kept. Mark the owner as withdrawn instead." };
    if (params.list === "surveys" && plan.activities.some(a => a.surveyIds.includes(item.id) && (a.actualStart || a.actualFinish))) return { code: 409, error: "Work has begun on this survey number, so it is kept" };
    parcel[params.list] = parcel[params.list].filter(x => x.id !== item.id);
    if (params.list === "surveys") { const gone = plan.activities.filter(a => a.surveyIds.includes(item.id)).map(a => a.id); plan.activities = plan.activities.filter(a => !gone.includes(a.id)); plan.links = plan.links.filter(l => !gone.includes(l.from) && !gone.includes(l.to)); plan.deliverables = plan.deliverables.filter(d => !gone.includes(d.activityId)); }
    return { area: params.list === "owners" ? "Owner" : "Land", action: params.list === "owners" ? "Owner removed" : "Survey number removed", detail: `${parcel.name} · ${item.name ?? item.number}` };
  });

  // Some survey numbers of a parcel become a parcel of their own. The first parcel keeps its history.
  route("/parcels/:parcelId/split", "manage", ({ body, params, plan, actor, today: now }) => {
    const parcel = plan.parcels.find(x => x.id === params.parcelId), name = text(body.name, 150), ids = Array.isArray(body.surveyIds) ? body.surveyIds : [];
    if (!parcel) return { code: 404, error: "Parcel not found" };
    const moved = parcel.surveys.filter(s => ids.includes(s.id));
    if (!name || plan.parcels.some(x => x.name.toLowerCase() === name.toLowerCase())) return { error: "Give the new parcel a name of its own" };
    if (!moved.length || moved.length === parcel.surveys.length) return { error: "Choose some of the survey numbers, not all of them" };
    const extent = sum(moved, s => s.extent);
    const made = { ...copy(parcel), id: nextId(plan, "PCL"), name, surveys: moved, owners: [], claimed: extent, verified: parcel.verified ? extent : 0, kharab: 0, adjoins: [parcel.id], history: [{ at: now, by: actor, text: `Split from ${parcel.name}` }] };
    parcel.surveys = parcel.surveys.filter(s => !ids.includes(s.id));
    parcel.claimed = Math.max(0, parcel.claimed - extent); if (parcel.verified) parcel.verified = Math.max(0, parcel.verified - extent);
    parcel.adjoins = [...new Set([...(parcel.adjoins ?? []), made.id])]; parcel.history = [...(parcel.history ?? []), { at: now, by: actor, text: `${moved.map(s => s.number).join(", ")} split off as ${name}` }];
    plan.parcels.push(made);
    // The work on those survey numbers goes with them.
    if (plan.rules.autoWork) workForParcel(plan, made);
    const heading = plan.activities.find(a => a.tkey === "parcel" && a.parcelIds.includes(made.id));
    for (const a of plan.activities.filter(x => x.surveyIds.some(id => ids.includes(id)))) { a.parcelIds = [made.id]; if (heading) a.parent = heading.id; }
    for (const s of moved) { const opinion = plan.activities.find(a => a.tkey === "opinion" && a.surveyIds.includes(s.id)); plan.links = plan.links.filter(l => !(l.from === opinion?.id && l.to === parcelActivity(plan, parcel.id, "agreement"))); addLink(plan, opinion?.id, parcelActivity(plan, made.id, "agreement")); }
    return { area: "Land", action: "Parcel split", detail: `${parcel.name} → ${name} (${moved.map(s => s.number).join(", ")})`, created: true, made: made.id };
  });

  // One parcel is taken into another. It stays in the record, marked as merged, with its history.
  route("/parcels/:parcelId/merge", "manage", ({ body, params, plan, actor, today: now }) => {
    const from = plan.parcels.find(x => x.id === params.parcelId), into = plan.parcels.find(x => x.id === body.into);
    if (!from || !into || from === into) return { error: "Choose the parcel to merge into" };
    if (from.stage === "Dropped" || into.stage === "Dropped") return { code: 409, error: "A dropped parcel is not merged" };
    into.surveys.push(...from.surveys); into.owners.push(...from.owners);
    into.claimed += from.claimed; into.verified = into.verified && from.verified ? into.verified + from.verified : 0; into.kharab += from.kharab;
    into.adjoins = [...new Set([...(into.adjoins ?? []), ...(from.adjoins ?? [])])].filter(id => id !== into.id && id !== from.id);
    into.history = [...(into.history ?? []), { at: now, by: actor, text: `${from.name} merged in` }];
    for (const a of plan.activities) if (a.parcelIds.includes(from.id) && a.tkey !== "parcel") a.parcelIds = [...new Set(a.parcelIds.map(id => (id === from.id ? into.id : id)))];
    for (const list of [plan.risks, plan.issues, plan.deliverables, plan.allocations]) for (const x of list) if (x.parcelId === from.id) x.parcelId = into.id;
    Object.assign(from, { surveys: [], owners: [], stage: "Dropped", mergedInto: into.id, adjoins: [], note: `Merged into ${into.name}`, history: [...(from.history ?? []), { at: now, by: actor, text: `Merged into ${into.name}` }] });
    touch(plan, into); touch(plan, from);
    return { area: "Land", action: "Parcels merged", detail: `${from.name} → ${into.name}` };
  });

  // ---- Work ----
  const priorities = ["Low", "Medium", "High"];
  const readActivity = (body, plan, a, known) => {
    for (const k of ["name"]) if (body[k] !== undefined) a[k] = text(body[k], 200);
    for (const k of ["description", "note", "delayReason"]) if (body[k] !== undefined) a[k] = text(body[k], 4000);
    if (!a.name) return "Name the activity";
    if (body.workstream !== undefined) a.workstream = text(body.workstream, 80);
    if (body.owner !== undefined) { a.owner = text(body.owner, 100); if (a.owner && !known.people.includes(a.owner)) return "Choose a person of the organization as the owner"; }
    if (body.approver !== undefined) { a.approver = text(body.approver, 100); if (a.approver && !known.people.includes(a.approver)) return "Choose a person of the organization as the approver"; }
    if (body.milestone !== undefined) a.milestone = body.milestone === true || body.milestone === "true";
    if (body.duration !== undefined) { const n = Number(body.duration); if (!Number.isInteger(n) || n < 0 || n > 1000) return "Enter the duration in working days, from 1 to 1000"; a.duration = a.milestone ? 0 : Math.max(1, n); }
    if (a.milestone) a.duration = 0; else if (!a.duration) a.duration = 1;
    if (body.start !== undefined) { const d = day(body.start); if (d === null) return "Enter the start date"; a.start = d; }
    if (body.priority !== undefined) { if (!priorities.includes(body.priority)) return "Choose the priority"; a.priority = body.priority; }
    if (body.effort !== undefined) { const n = Number(body.effort); if (!Number.isFinite(n) || n < 0) return "Enter the effort in hours"; a.effort = n; }
    if (body.budget !== undefined) { const n = money(body.budget); if (n === null) return "Enter the budget in rupees"; a.budget = n; }
    if (body.gate !== undefined) a.gate = body.gate === "legal" ? "legal" : "";
    if (Array.isArray(body.parcelIds)) a.parcelIds = body.parcelIds.filter(id => known.parcels.includes(id));
    if (Array.isArray(body.criteria)) a.criteria = body.criteria.map(c => ({ text: text(c?.text, 300), met: !!c?.met })).filter(c => c.text);
    return "";
  };
  const descends = (plan, id, from) => { for (let at = plan.activities.find(a => a.id === id); at; at = plan.activities.find(a => a.id === at.parent)) if (at.id === from) return true; return false; };
  const inBaseline = (plan, id) => plan.baselines.some(b => b.activities.some(x => x.id === id));

  route("/activities", "manage", ({ body, plan, known }) => {
    const existing = body.id ? plan.activities.find(a => a.id === body.id) : null;
    if (body.id && !existing) return { code: 404, error: "Activity not found" };
    if (existing) {
      const a = { ...existing }, error = readActivity(body, plan, a, known);
      if (error) return { error };
      // The dates of work in an approved baseline move the forecast, never the baseline: that stays as approved.
      Object.assign(existing, a);
      return { area: "Plan", action: "Activity changed", detail: a.name };
    }
    const parent = text(body.parent, 40);
    if (parent && !plan.activities.some(a => a.id === parent)) return { error: "The heading it goes under was not found" };
    const draft = { name: "", description: "", workstream: "", owner: "", approver: "", milestone: false, duration: 1, start: "", priority: "Medium", effort: 0, budget: 0, gate: "", parcelIds: [], criteria: [], note: "", delayReason: "" };
    const error = readActivity(body, plan, draft, known);
    if (error) return { error };
    // Work under a heading that had work of its own: the heading becomes a heading only.
    const above = plan.activities.find(a => a.id === parent);
    if (above && (above.actualStart || above.actualFinish)) return { code: 409, error: "That activity has begun. Add the new one beside it, not under it." };
    if (above) plan.links = plan.links.filter(l => l.from !== above.id && l.to !== above.id);
    const made = addActivity(plan, { ...draft, parent });
    Object.assign(made, { criteria: draft.criteria, approver: draft.approver });
    return { area: "Plan", action: "Activity added", detail: made.name, created: true, made: made.id };
  });

  // Several at once: one name on each line; spaces or dashes in front put a line under the one above.
  route("/activities/bulk", "manage", ({ body, plan }) => {
    const root = text(body.parent, 40), lines = String(body.text ?? "").split(/\r?\n/).filter(l => l.trim()).slice(0, 300);
    if (root && !plan.activities.some(a => a.id === root)) return { error: "The heading it goes under was not found" };
    if (!lines.length) return { error: "Write one activity on each line" };
    const stack = [{ depth: -1, id: root }];
    for (const line of lines) {
      const indent = /^[\s\-•*>]*/.exec(line)[0], depth = Math.floor(indent.replace(/\t/g, "  ").replace(/[^\s]/g, "  ").length / 2);
      const [name, days, stream] = line.slice(indent.length).split(/\s*[|;]\s*/), n = Number(days);
      while (stack.length > 1 && stack.at(-1).depth >= depth) stack.pop();
      const made = addActivity(plan, { parent: stack.at(-1).id, name: text(name, 200), duration: Number.isInteger(n) && n > 0 ? n : 1, milestone: days?.trim() === "0", workstream: text(stream, 80) });
      stack.push({ depth, id: made.id });
    }
    return { area: "Plan", action: "Activities added", detail: `${lines.length} activities`, created: true };
  });

  // The same change to several activities.
  route("/activities/update", "manage", ({ body, plan, known }) => {
    const ids = Array.isArray(body.ids) ? body.ids : [], chosen = plan.activities.filter(a => ids.includes(a.id));
    if (!chosen.length) return { error: "Choose the activities" };
    const owner = text(body.owner, 100), stream = text(body.workstream, 80), shift = Number(body.shift) || 0;
    if (owner && !known.people.includes(owner)) return { error: "Choose a person of the organization as the owner" };
    for (const a of chosen) {
      if (body.owner !== undefined && owner) a.owner = owner;
      if (body.workstream !== undefined && stream) a.workstream = stream;
      if (body.priority && priorities.includes(body.priority)) a.priority = body.priority;
      if (shift && a.start) a.start = new Date(Date.parse(a.start) + shift * 864e5).toISOString().slice(0, 10);
    }
    return { area: "Plan", action: "Activities changed", detail: `${chosen.length} activities` };
  });

  route("/activities/:activityId/move", "manage", ({ body, params, plan }) => {
    const a = plan.activities.find(x => x.id === params.activityId);
    if (!a) return { code: 404, error: "Activity not found" };
    const siblings = () => plan.activities.filter(x => (x.parent || "") === (a.parent || "")).sort((x, y) => x.order - y.order), at = siblings().indexOf(a);
    if (body.to === "up" || body.to === "down") {
      const other = siblings()[at + (body.to === "up" ? -1 : 1)];
      if (!other) return { error: "It is already at that end" };
      [a.order, other.order] = [other.order, a.order];
    } else if (body.to === "in") {
      // Under the activity just above it.
      const above = siblings()[at - 1];
      if (!above) return { error: "There is nothing above to put it under" };
      if (above.actualStart || above.actualFinish) return { code: 409, error: "The activity above has begun, so nothing goes under it" };
      plan.links = plan.links.filter(l => l.from !== above.id && l.to !== above.id);
      a.parent = above.id; a.order = (plan.counters.order = (plan.counters.order ?? 0) + 1);
    } else if (body.to === "out") {
      const parent = plan.activities.find(x => x.id === a.parent);
      if (!parent) return { error: "It is already at the top level" };
      a.parent = parent.parent || ""; a.order = parent.order + 0.5;
      siblings().forEach((x, i) => { x.order = i + 1 + (plan.counters.order ?? 0); }); plan.counters.order = (plan.counters.order ?? 0) + siblings().length;
    } else {
      const parent = text(body.parent, 40);
      if (parent && (!plan.activities.some(x => x.id === parent) || descends(plan, parent, a.id))) return { error: "It cannot go under itself" };
      a.parent = parent; a.order = (plan.counters.order = (plan.counters.order ?? 0) + 1);
    }
    return { area: "Plan", action: "Activity moved", detail: a.name };
  });

  // A copy of an activity and everything under it, not begun, with the links between the copies.
  route("/activities/:activityId/copy", "manage", ({ params, plan }) => {
    const source = plan.activities.find(x => x.id === params.activityId);
    if (!source) return { code: 404, error: "Activity not found" };
    const ids = new Map();
    const clone = (a, parent, top) => {
      const made = addActivity(plan, { ...a, parent, name: top ? `${a.name} (copy)` : a.name, tkey: "", criteria: a.criteria.map(c => ({ text: c.text, met: false })) });
      ids.set(a.id, made.id);
      plan.activities.filter(x => x.parent === a.id).sort((x, y) => x.order - y.order).forEach(k => clone(k, made.id, false));
    };
    clone(source, source.parent || "", true);
    for (const l of [...plan.links]) if (ids.has(l.from) && ids.has(l.to)) addLink(plan, ids.get(l.from), ids.get(l.to), l.type, l.lag);
    return { area: "Plan", action: "Activity copied", detail: source.name, created: true, made: ids.get(source.id) };
  });

  route("/activities/:activityId/remove", "manage", ({ params, plan }) => {
    const a = plan.activities.find(x => x.id === params.activityId);
    if (!a) return { code: 404, error: "Activity not found" };
    const gone = plan.activities.filter(x => descends(plan, x.id, a.id));
    if (gone.some(x => x.actualStart || x.actualFinish)) return { code: 409, error: "Work that has begun is not removed" };
    if (gone.some(x => inBaseline(plan, x.id))) return { code: 409, error: "This is part of an approved baseline. Raise a change request to take it out of scope." };
    const ids = gone.map(x => x.id);
    plan.activities = plan.activities.filter(x => !ids.includes(x.id)); plan.links = plan.links.filter(l => !ids.includes(l.from) && !ids.includes(l.to));
    plan.deliverables = plan.deliverables.filter(d => !ids.includes(d.activityId) || d.status !== "Not submitted");
    return { area: "Plan", action: "Activity removed", detail: `${a.name}${gone.length > 1 ? ` and ${gone.length - 1} under it` : ""}` };
  });

  // What happened on an activity. Its owner reports; the manager may report for anyone.
  route("/activities/:activityId/progress", "member", ({ body, params, plan, can, viewer, access, today: now }) => {
    const a = plan.activities.find(x => x.id === params.activityId);
    if (!a) return { code: 404, error: "Activity not found" };
    if (!can.manage && a.owner !== viewer.name) return { code: 403, error: "Only the owner of the activity or the project manager reports on it" };
    if (plan.activities.some(x => x.parent === a.id)) return { code: 409, error: "A heading follows the activities under it" };
    const rows = scheduleOf(plan, access).rows, r = rows.get(a.id), name = id => plan.activities.find(x => x.id === id)?.name ?? id;
    const on = body.on ? day(body.on) : now;
    if (on === null || on > now) return { error: "Enter the date; it cannot be in the future" };
    const gate = a.gate === "legal" ? a.parcelIds.flatMap(id => { const p = plan.parcels.find(x => x.id === id); return !p ? [] : !p.surveys.length ? [`no survey number is recorded for ${p.name}`] : p.surveys.filter(s => !["Cleared", "Cleared with conditions"].includes(s.legal)).map(s => `the title of ${p.name}, Sy. No. ${s.number} is not cleared`); }) : [];
    const before = plan.links.filter(l => l.to === a.id && l.type === "FS" && !rows.get(l.from)?.done).map(l => name(l.from));
    if (body.action === "start") {
      if (a.actualStart) return { code: 409, error: "This activity has already begun" };
      if (before.length) return { code: 409, error: `It waits for: ${before.join("; ")}` };
      if (gate.length) return { code: 409, error: `It cannot begin: ${gate.join("; ")}` };
      a.actualStart = on;
      return { area: "Plan", action: "Activity started", detail: a.name };
    }
    if (body.action === "complete") {
      if (a.actualFinish) return { code: 409, error: "This activity is already completed" };
      const waits = [...before, ...plan.links.filter(l => l.to === a.id && l.type === "FF" && !rows.get(l.from)?.done).map(l => name(l.from))];
      if (waits.length) return { code: 409, error: `It waits for: ${waits.join("; ")}` };
      if (gate.length) return { code: 409, error: `It cannot be completed: ${gate.join("; ")}` };
      const owed = plan.deliverables.filter(d => d.activityId === a.id && d.mandatory && d.status !== "Accepted").map(d => d.name);
      if (owed.length) return { code: 409, error: `Mandatory deliverables are not accepted yet: ${owed.join(", ")}` };
      const unmet = a.criteria.filter(c => !c.met).map(c => c.text);
      if (unmet.length) return { code: 409, error: `Completion criteria not met: ${unmet.join("; ")}` };
      if (a.actualStart && on < a.actualStart) return { error: "It cannot finish before it began" };
      a.actualStart ||= on; a.actualFinish = on; a.progress = 100;
      return { area: "Plan", action: a.milestone ? "Milestone reached" : "Activity completed", detail: a.name };
    }
    if (body.action === "reopen") {
      if (!can.manage) return { code: 403, error: "Only the project manager or an administrator reopens work" };
      if (!a.actualStart) return { code: 409, error: "This activity has not begun" };
      if (a.actualFinish) { a.actualFinish = ""; a.progress = Math.min(a.progress, 90); } else a.actualStart = "";
      return { area: "Plan", action: "Activity reopened", detail: a.name };
    }
    // A report: how far it is, what it has cost, and which criteria are met.
    if (body.progress !== undefined) { const n = Number(body.progress); if (!Number.isInteger(n) || n < 0 || n > 99) return { error: "Progress is a whole number from 0 to 99; complete the activity to reach 100" }; if (!a.actualStart) return { code: 409, error: "Start the activity before reporting progress" }; a.progress = n; }
    if (body.actualCost !== undefined) { if (!can.money) return { code: 403, error: "You do not have permission to see or change this" }; const n = money(body.actualCost); if (n === null) return { error: "Enter the cost in rupees" }; a.actualCost = n; }
    if (body.delayReason !== undefined) a.delayReason = text(body.delayReason, 1000);
    if (body.note !== undefined) a.note = text(body.note, 2000);
    if (Array.isArray(body.met)) a.criteria = a.criteria.map((c, i) => ({ ...c, met: body.met.includes(i) }));
    if (r?.late && !a.delayReason && body.progress !== undefined) return { error: "This activity is late: give the reason for the delay" };
    return { area: "Plan", action: "Progress reported", detail: `${a.name} · ${a.progress}%` };
  });

  route("/links", "manage", ({ body, plan }) => {
    const from = text(body.from, 40), to = text(body.to, 40), type = linkTypes.includes(body.type) ? body.type : "FS", lag = Number(body.lag) || 0;
    const leaves = leavesOf(plan.activities).map(a => a.id);
    if (!leaves.includes(from) || !leaves.includes(to)) return { error: "Link two activities; a heading takes its dates from what is under it" };
    if (from === to) return { error: "An activity cannot wait for itself" };
    if (!Number.isInteger(lag) || Math.abs(lag) > 500) return { error: "Enter the lag in whole working days" };
    const existing = plan.links.find(l => l.from === from && l.to === to);
    if (findLoop(plan.activities, [...plan.links.filter(l => l !== existing), { from, to }])) return { code: 409, error: "That link would make a loop: each activity would wait for the other" };
    if (existing) Object.assign(existing, { type, lag }); else plan.links.push({ id: nextId(plan, "LNK"), from, to, type, lag });
    return { area: "Plan", action: existing ? "Link changed" : "Link added", detail: `${plan.activities.find(a => a.id === from).name} → ${plan.activities.find(a => a.id === to).name} (${type}${lag ? `, ${lag > 0 ? "+" : ""}${lag}` : ""})` };
  });
  route("/links/:linkId/remove", "manage", ({ params, plan }) => {
    if (!plan.links.some(l => l.id === params.linkId)) return { code: 404, error: "Link not found" };
    plan.links = plan.links.filter(l => l.id !== params.linkId);
    return { area: "Plan", action: "Link removed" };
  });

  // The approved plan, kept as it was. The first is set by the manager; a later one comes only from an approved change.
  const snapshot = (plan, access, { name, by, changeId = "", rule }) => {
    const sch = scheduleOf(plan, access), heads = new Set(plan.activities.map(a => a.parent).filter(Boolean));
    const made = { id: nextId(plan, "BL"), name, at: new Date().toISOString(), by, changeId, rule, finish: sch.finish, targetExtent: plan.charter.targetExtent, finishOn: plan.charter.finishOn, activities: plan.activities.map(a => ({ id: a.id, start: sch.rows.get(a.id)?.start ?? "", finish: sch.rows.get(a.id)?.finish ?? "", budget: heads.has(a.id) ? 0 : a.budget, summary: heads.has(a.id) })) };
    plan.baselines.push(made);
    return made;
  };
  route("/baselines", "manage", ({ body, plan, access, actor }) => {
    if (plan.baselines.length) return { code: 409, error: "The plan already has an approved baseline. A new baseline comes from an approved change request, and the earlier one is kept." };
    if (!leavesOf(plan.activities).length) return { error: "Plan the activities before setting a baseline" };
    const rule = Object.hasOwn(evmRules, body.rule) ? body.rule : "0-100";
    const made = snapshot(plan, access, { name: text(body.name, 100) || "Original baseline", by: actor, rule });
    return { area: "Plan", action: "Baseline set", detail: `${made.name} · finish ${made.finish}`, created: true };
  });

  // ---- Registers ----
  route("/changes/:itemId/:action", "member", ({ body, params, plan, access, actor, viewer, today: now }) => {
    const c = plan.changes.find(x => x.id === params.itemId);
    if (!c) return { code: 404, error: "Change request not found" };
    if (["submit", "withdraw"].includes(params.action) && !access.manages && c.requestedBy !== actor) return { code: 403, error: "Only the person who asked or the project manager can do this" };
    if (params.action === "submit") { if (c.status !== "Draft") return { code: 409, error: "Only a draft is submitted" }; Object.assign(c, { status: "Submitted", submittedOn: now, step: 0 }); return { area: "Change", action: "Change request submitted", detail: `${c.id} · ${c.title}` }; }
    if (params.action === "withdraw") { if (!["Draft", "Submitted"].includes(c.status)) return { code: 409, error: "This request is already decided" }; c.status = "Withdrawn"; return { area: "Change", action: "Change request withdrawn", detail: c.id }; }
    if (!["approve", "reject"].includes(params.action)) return { code: 404, error: "Unknown endpoint" };
    if (c.status !== "Submitted") return { code: 409, error: "This request is not waiting for a decision" };
    const who = decider({ plan: withRoles(plan, access), kind: "changes", item: c, actor, actorRoles: access.roles, admin: viewer.admin, manages: access.manages, author: c.requestedBy, day: now });
    if (!who.ok) return { code: 403, error: who.error };
    const note = text(body.note, 1000);
    c.approvals = [...(c.approvals ?? []), { step: who.label, by: actor, on: now, decision: params.action === "approve" ? "Approved" : "Rejected", note }];
    if (params.action === "approve" && !who.last) { c.step = (c.step ?? 0) + 1; return { area: "Change", action: "Change request approved at a step", detail: `${c.id} · ${who.label}` }; }
    if (params.action === "reject") { if (!note) return { error: "Give the reason" }; Object.assign(c, { status: "Rejected", decidedBy: actor, decidedOn: now, note }); return { area: "Change", action: "Change request rejected", detail: `${c.id} · ${note}` }; }
    // Approved: the plan changes, and the plan as it now stands becomes the next baseline. The earlier baselines stay.
    applyChange(plan, c);
    const check = scheduleOf(plan, access);
    if (check.error) return { code: 409, error: check.error };
    Object.assign(c, { status: "Approved", decidedBy: actor, decidedOn: now, note });
    const rule = plan.baselines.at(-1)?.rule ?? "0-100", made = snapshot(plan, access, { name: `Baseline ${plan.baselines.length + 1} · ${c.id}`, by: actor, changeId: c.id, rule });
    c.baseline = made.id;
    return { area: "Change", action: "Change request approved", detail: `${c.id} · ${c.title} · ${made.name}` };
  });

  route("/deliverables/:itemId/:action", "member", ({ body, params, plan, can, viewer, actor, today: now }) => {
    // Removing goes the way of the other registers.
    if (params.action === "remove") return removeItem({ params: { register: "deliverables", itemId: params.itemId }, plan, can });
    const d = plan.deliverables.find(x => x.id === params.itemId);
    if (!d) return { code: 404, error: "Deliverable not found" };
    if (params.action === "submit") {
      if (!can.manage && d.owner !== viewer.name) return { code: 403, error: "Only the owner of the deliverable or the project manager submits it" };
      if (d.status === "Accepted") return { code: 409, error: "This deliverable is already accepted" };
      const reference = text(body.reference, 300);
      if (!reference) return { error: "Say where the document is: its name, number or link" };
      Object.assign(d, { status: "Submitted", version: (d.version ?? 0) + 1, submittedOn: now, submittedBy: actor, reference, comments: "", step: 0 });
      return { area: "Deliverable", action: "Deliverable submitted", detail: `${d.id} · ${d.name} · version ${d.version}` };
    }
    if (!["accept", "reject"].includes(params.action)) return { code: 404, error: "Unknown endpoint" };
    if (d.status !== "Submitted") return { code: 409, error: "This deliverable is not waiting for review" };
    if (d.submittedBy === actor) return { code: 403, error: "The person who submitted it cannot accept it" };
    const comments = text(body.comments, 1000);
    if (params.action === "reject" && !comments) return { error: "Give the reason" };
    let last = true, label = "Reviewer";
    if (plan.routes?.deliverables?.length) {
      const who = decider({ plan: withRoles(plan, access), kind: "deliverables", item: d, actor, actorRoles: access.roles, admin: viewer.admin, manages: false, author: d.submittedBy, day: now });
      if (!who.ok) return { code: 403, error: who.error };
      ({ last, label } = who);
    } else if (!can.manage && d.reviewer !== viewer.name) return { code: 403, error: "Only the reviewer or the project manager decides" };
    d.approvals = [...(d.approvals ?? []), { step: label, by: actor, on: now, decision: params.action === "accept" ? "Accepted" : "Rejected", note: comments }];
    if (params.action === "accept" && !last) { d.step = (d.step ?? 0) + 1; return { area: "Deliverable", action: "Deliverable accepted at a step", detail: `${d.id} · ${label}` }; }
    d.step = 0;
    Object.assign(d, { status: params.action === "accept" ? "Accepted" : "Rejected", decidedBy: actor, decidedOn: now, comments });
    return { area: "Deliverable", action: `Deliverable ${params.action === "accept" ? "accepted" : "rejected"}`, detail: `${d.id} · ${d.name}` };
  });

  // Actions of a meeting, and making one into an activity or an issue.
  route("/meetings/:itemId/actions", "manage", ({ body, params, plan, known }) => {
    const m = plan.meetings.find(x => x.id === params.itemId), words = text(body.text, 300), owner = text(body.owner, 100), due = day(body.dueOn);
    if (!m) return { code: 404, error: "Meeting not found" };
    if (!words) return { error: "Write the action" };
    if (owner && !known.people.includes(owner)) return { error: "Choose a person of the organization" };
    if (due === null) return { error: "Enter the date" };
    (m.actions ??= []).push({ id: nextId(plan, "MA"), text: words, owner, dueOn: due, madeInto: "" });
    return { area: "Governance", action: "Meeting action added", detail: `${m.id} · ${words}` };
  });
  route("/meetings/:itemId/actions/:actionId/convert", "manage", ({ body, params, plan, actor, today: now }) => {
    const m = plan.meetings.find(x => x.id === params.itemId), x = m?.actions?.find(k => k.id === params.actionId);
    if (!x) return { code: 404, error: "Action not found" };
    if (x.madeInto) return { code: 409, error: `This action is already ${x.madeInto}` };
    if (body.to === "issue") {
      const id = nextId(plan, "ISS");
      plan.issues.push({ id, kind: "Issue", title: x.text, description: `From ${m.id}: ${m.title}`, rootCause: "", severity: "Medium", priority: "Medium", owner: x.owner, activityId: "", parcelId: "", targetOn: x.dueOn, plan: "", responder: "", sentOn: "", answeredOn: "", status: "Open", resolution: "", raisedBy: actor, raisedOn: now });
      x.madeInto = id;
    } else {
      let root = plan.activities.find(a => a.tkey === "meeting-actions");
      root ??= addActivity(plan, { name: "Meeting actions", tkey: "meeting-actions" });
      x.madeInto = addActivity(plan, { parent: root.id, name: x.text, owner: x.owner, description: `From ${m.id}: ${m.title}`, duration: 1 }).id;
    }
    return { area: "Governance", action: "Meeting action converted", detail: `${x.text} → ${x.madeInto}` };
  });

  // ---- Handover ----
  app.post("/api/projects/:projectId/plan/handover", (req, res) => {
    const body = req.body ?? {}, viewer = projects.viewerOf(body.as ?? req.query.as), access = projects.access(req.params.projectId, viewer);
    if (!access) return fail(res, 404, "Project not found");
    if (!rights(access).manage) return fail(res, 403, "Only the project manager or an administrator can do this");
    const plan = load(access.project.id), v = view(plan, access, viewer), actor = viewer.name || "Administrator";
    if (body.reopen) {
      if (!viewer.admin) return fail(res, 403, "Only an administrator reopens a project that was handed over");
      if (!plan.handover) return fail(res, 409, "This project has not been handed over");
      plan.handover = null;
    } else {
      if (plan.handover) return fail(res, 409, "This project has already been handed over");
      const unmet = v.handover.conditions.filter(c => c.enabled && !c.met);
      if (unmet.length) return fail(res, 409, `The project cannot be handed over yet. ${unmet.map(c => `${c.label}: ${c.detail}`).join(". ")}.`);
      const to = text(body.to, 150);
      if (!to) return fail(res, 400, "Say who receives the land for development");
      plan.handover = { on: today(), by: actor, to, note: text(body.note, 2000), totals: v.land.totals };
    }
    plan.rev++;
    savePlan(plan, { projectId: plan.projectId, at: new Date().toISOString(), actor, area: "Handover", action: body.reopen ? "Handover reopened" : "Project handed over", detail: plan.handover?.to ?? "" });
    res.json(view(plan, access, viewer));
  });

  // A filled-in plan to look at: 100 acres from three parcels. Made only in an empty plan, and said to be an example.
  route("/example", "manage", ({ plan, known, access, today: now }) => {
    if (plan.activities.some(a => !fromStep(a)) || plan.parcels.length) return { code: 409, error: "The example is made only in an empty plan" };
    const ago = n => new Date(Date.parse(now) - n * 864e5).toISOString().slice(0, 10), ahead = n => ago(-n);
    const who = i => known.people[i % Math.max(1, known.people.length)] ?? "", ac = n => Math.round(n * 43560);
    Object.assign(plan.charter, { code: "EXAMPLE-100", sponsor: who(0), manager: access.project.members.find(m => m.role === "Project manager")?.name ?? who(1), businessUnit: "Example data", region: "North Bengaluru", state: "Karnataka", city: "Bengaluru", microMarket: "Devanahalli", location: "13.2786,77.7117", developmentType: "Plotted and villa development", productType: "Villas", unit: "acre-gunta", targetExtent: ac(100), minContiguous: ac(60), maxBudget: 4200000000, targetCostPerAcre: 35000000, startOn: ago(40), finishOn: ahead(300), objectives: "EXAMPLE DATA, not a real project. Put together 100 acres of contiguous land for a villa development.", successCriteria: "100 acres registered and legally cleared within budget." });
    const template = programme; const entries = [], headings = new Map(), ids = new Map();
    for (const [name, list] of template.groups) { const heading = addActivity(plan, { name }); for (const e of list) { entries.push(e); headings.set(e[0], heading.id); } }
    for (const [key, name, days, stream, more = {}] of entries) { const made = addActivity(plan, { parent: headings.get(key), name, duration: days, workstream: stream, milestone: more.milestone, tkey: key, owner: who(entries.findIndex(e => e[0] === key)), budget: more.milestone ? 0 : days * 40000 }); ids.set(key, made.id); if (more.deliverable) addDeliverable(plan, more.deliverable, made.id); }
    for (const [key, , , , more = {}] of entries) for (const before of more.after ?? []) addLink(plan, ids.get(before), ids.get(key));
    const finish = (key, from, to) => Object.assign(plan.activities.find(a => a.id === ids.get(key)), { actualStart: ago(from), actualFinish: ago(to), progress: 100 });
    finish("charter", 40, 35); finish("team", 34, 31); finish("target", 31, 31); finish("sourcing", 30, 14); Object.assign(plan.activities.find(a => a.id === ids.get("identify")), { actualStart: ago(13), progress: 60 });
    const parcel = (name, acresOf, stage, more = {}) => { const p = { id: nextId(plan, "PCL"), name, village: "Example village", taluk: "Devanahalli", district: "Bengaluru Rural", stage, dealType: "Outright purchase", claimed: ac(acresOf), verified: 0, kharab: 0, location: "", adjoins: [], evaluatedOn: "", approvedOn: "", technical: "Not assessed", technicalNote: "", areaShare: "", revenueShare: "", propertyId: "", note: "", surveys: [], owners: [], history: [{ at: now, by: "Example", text: "Added" }], ...more }; plan.parcels.push(p); workForParcel(plan, p); return p; };
    const survey = (p, number, acresOf, legal, kharab = 0) => { const s = { id: nextId(plan, "SVY"), number, village: p.village, hobli: "Kasaba", taluk: p.taluk, extent: ac(acresOf), kharab: ac(kharab), legal, legalNote: legal === "Not clear" ? "A sale agreement of 2011 with a third party is not cancelled." : "", documents: stateOf("Karnataka").documents.map(n => ({ name: n, received: legal === "Cleared" })), subdivisions: [] }; p.surveys.push(s); workForSurvey(plan, p, s); return s; };
    const owner = (p, name, acresOf, commercial, more = {}) => p.owners.push({ id: nextId(plan, "OWN"), name, contact: "", extent: ac(acresOf), commercial, asking: Math.round(acresOf * 40000000), negotiated: commercial === "Agreed" ? Math.round(acresOf * 36000000) : 0, approved: commercial === "Agreed" ? Math.round(acresOf * 36000000) : 0, agreement: 0, advance: 0, agreementOn: "", registeredOn: "", registrationNo: "", payments: [], note: "", ...more });
    const a = parcel("Parcel A", 30, "Agreement executed", { verified: ac(30), evaluatedOn: ago(25), approvedOn: ago(20), technical: "Feasible" }), b = parcel("Parcel B", 40, "Legal due diligence", { evaluatedOn: ago(18), approvedOn: ago(12) }), c = parcel("Parcel C", 30, "Commercial negotiation", { evaluatedOn: ago(10) });
    a.adjoins = [b.id]; b.adjoins = [a.id, c.id]; c.adjoins = [b.id];
    survey(a, "45", 18, "Cleared", 0.5); survey(a, "46/1", 12, "Cleared"); const disputed = survey(b, "51", 25, "Not clear"); survey(b, "52/2A", 15, "In review"); survey(c, "60", 30, "Not started", 1);
    owner(a, "Example Owner One", 30, "Agreed", { agreement: 1080000000, advance: 108000000, agreementOn: ago(8), payments: [{ id: nextId(plan, "PAY"), label: "Advance", amount: 108000000, dueOn: ago(8), paidOn: ago(8) }, { id: nextId(plan, "PAY"), label: "On registration", amount: 972000000, dueOn: ahead(45), paidOn: "" }] });
    owner(b, "Example Owner Two", 25, "Agreed"); owner(b, "Example Owner Three", 15, "In negotiation"); owner(c, "Example Owner Four", 30, "In negotiation");
    for (const [category, name, approved] of [["Land acquisition", "Purchase of land", 3600000000], ["Legal", "Title search and opinions", 12000000], ["Survey", "Boundary surveys", 4000000], ["Registration and stamp duty", "Stamp duty and registration", 240000000], ["Contingency", "Contingency", 100000000]]) plan.budget.push({ id: nextId(plan, "BUD"), category, name, parcelId: "", original: approved, approved, committed: 0, actual: category === "Legal" ? 1800000 : 0, accrued: 0, toComplete: "" });
    plan.risks.push({ id: nextId(plan, "RSK"), title: "Earlier sale agreement on Sy. No. 51", category: "Land title risk", description: "A 2011 agreement with a third party is not cancelled.", parcelId: b.id, surveyNumber: disputed.number, owner: who(2), identifiedOn: ago(6), probability: 4, impact: 5, mitigation: "Obtain a registered cancellation deed from the earlier buyer.", contingency: "Drop Sy. No. 51 and source 25 acres elsewhere.", residualProbability: 0, residualImpact: 0, targetOn: ahead(30), status: "Open", evidence: "", raisedBy: "Example", raisedOn: ago(6) });
    if (known.people.length) for (const [i, [stream, percent]] of [["Legal Due Diligence", 80], ["Survey and Boundary", 60], ["Commercial Negotiation", 70], ["Legal Due Diligence", 50]].entries()) plan.allocations.push({ id: nextId(plan, "ALC"), person: who(i === 3 ? 0 : i), workstream: stream, activityId: "", parcelId: "", percent, from: ago(10), to: ahead(60), plannedHours: 0, actualHours: 0 });
    return { area: "Plan", action: "Example plan made", detail: "EXAMPLE DATA: 100 acres from three parcels", created: true };
  });

  // Registered last, so the named routes above are matched first.
  // Risks, issues, change requests, deliverables, stakeholders, responsibilities, meetings, decisions, budget lines,
  // allocations and resources are saved the same way, each by its fields in registers.js.
  route("/:register", "member", ({ body, params, plan, can, actor, known, today: now }) => {
    const name = params.register, spec = Object.hasOwn(registers, name) ? registers[name] : null;
    if (!spec) return { code: 404, error: "Unknown endpoint" };
    if (spec.money && !can.money) return { code: 403, error: "You do not have permission to see or change this" };
    const existing = body.id ? plan[name].find(x => x.id === body.id) : null;
    if (body.id && !existing) return { code: 404, error: `${spec.label} not found` };
    // The team raises risks and issues; the rest is the manager's.
    if (!can.manage && (spec.open !== "members" || existing)) return { code: 403, error: "Only the project manager or an administrator can do this" };
    const { item, error } = readItem(name, body, known);
    if (error) return { error };
    if (spec.unique && plan[name].some(x => x.id !== body.id && x[spec.unique] === item[spec.unique])) return { error: `${item[spec.unique]} is already in the list` };
    if (name === "risks") {
      if (item.status === "Closed" && plan.rules.riskEvidence && !item.evidence) return { code: 409, error: "A risk is closed only with evidence that it is resolved" };
      if (item.status === "Accepted" && !can.manage) return { code: 403, error: "Only the project manager or an administrator accepts a risk" };
      if (item.status === "Accepted") Object.assign(item, { acceptedBy: actor, acceptedOn: now });
    }
    if (name === "issues") {
      if (["Resolved", "Closed"].includes(item.status) && !item.resolution) return { code: 409, error: "Write how the issue was resolved before closing it" };
      if (item.kind === "Query" && !item.responder) return { error: "Say who must answer the query" };
      if (item.answeredOn && item.sentOn && item.answeredOn < item.sentOn) return { error: "The answer cannot come before the query" };
    }
    if (name === "changes") {
      if (existing && existing.status !== "Draft") return { code: 409, error: "Only a draft change request is edited" };
      if (!item.activityId && !item.budgetDelta && !item.extentDelta) return { error: "Say what the change moves: an activity, a budget line or the target extent" };
      if (item.activityId && !item.newStart && !item.newDuration) return { error: "Give the new start or the new duration of the activity" };
      if (item.budgetDelta && !item.budgetLineId) return { error: "Choose the budget line to change" };
    }
    if (name === "allocations" && item.to < item.from) return { error: "The allocation ends before it begins" };
    if (name === "raci" && item.consulted.split(",").map(x => x.trim()).includes(item.accountable)) return { error: "The accountable person is not also consulted" };
    if (name === "budget" && existing && item.approved !== existing.approved && plan.baselines.length) return { code: 409, error: "The plan has an approved baseline. Change an approved budget with a change request." };
    if (existing) { Object.assign(existing, item); return { area: spec.money ? "Budget" : spec.label, action: `${spec.label} changed`, detail: `${existing.id} · ${item.title ?? item.name ?? item.outcome ?? item.person ?? ""}` }; }
    const made = { id: nextId(plan, spec.prefix), ...item };
    if (name === "risks" || name === "issues") Object.assign(made, { raisedBy: actor, raisedOn: now });
    if (name === "changes") Object.assign(made, { status: "Draft", requestedBy: actor, requestedOn: now, decidedBy: "", decidedOn: "", note: "" });
    if (name === "deliverables") Object.assign(made, { status: "Not submitted", version: 0, submittedOn: "", submittedBy: "", decidedBy: "", decidedOn: "", comments: "", reference: "" });
    if (name === "meetings") made.actions = [];
    if (name === "budget" && !made.original) made.original = made.approved;
    plan[name].push(made);
    return { area: spec.money ? "Budget" : spec.label, action: `${spec.label} added`, detail: `${made.id} · ${item.title ?? item.name ?? item.outcome ?? item.person ?? ""}`, created: true, made: made.id };
  });

  route("/:register/:itemId/remove", "manage", ({ params, plan, can }) => removeItem({ params, plan, can }));
  function removeItem({ params, plan, can }) {
    if (!can.manage) return { code: 403, error: "Only the project manager or an administrator can do this" };
    const name = params.register, spec = Object.hasOwn(registers, name) ? registers[name] : null;
    if (!spec) return { code: 404, error: "Unknown endpoint" };
    if (spec.money && !can.money) return { code: 403, error: "You do not have permission to see or change this" };
    if (spec.never) return { code: 409, error: `A ${spec.label.toLowerCase()} is kept in the record; close or withdraw it instead` };
    const item = plan[name].find(x => x.id === params.itemId);
    if (!item) return { code: 404, error: `${spec.label} not found` };
    if (name === "deliverables" && item.status !== "Not submitted") return { code: 409, error: "A deliverable that was submitted is kept" };
    if (name === "budget" && (item.actual || item.committed || item.revisions?.length)) return { code: 409, error: "A budget line with cost or commitments on it is kept" };
    plan[name] = plan[name].filter(x => x.id !== item.id);
    return { area: spec.money ? "Budget" : spec.label, action: `${spec.label} removed`, detail: item.id };
  }
  // ---- The land register (server/landRegisterRoutes.js) ----
  // A plan's parcels as they stand, for the register to show the status of parcels linked to them.
  const planParcels = projectId => (store.plan(projectId) ? stored(projectId).parcels : []).map(p => ({ id: p.id, name: p.name, stage: p.stage, landParcelId: p.landParcelId ?? "", claimed: p.claimed, village: p.village, taluk: p.taluk, district: p.district, location: p.location, boundary: p.boundary ?? [], adjoins: p.adjoins ?? [], surveys: p.surveys ?? [], owners: p.owners ?? [] }));
  const dealOf = code => ({ OR: "Outright purchase", JD: "Joint development", JV: "Joint venture", "JD REDEVELOPMENT": "Redevelopment" })[String(code ?? "").toUpperCase()] ?? dealTypes[0];
  /** A new project's plan gets the opportunity's parcels, with their survey numbers and owners, linked to the register. */
  function seedParcels(projectId, parcels, { dealType = "", actor = "LandIntel" } = {}) {
    const plan = load(projectId), made = {};
    for (const r of parcels) {
      const p = { id: nextId(plan, "PCL"), name: r.name, village: r.village, taluk: r.taluk, district: r.district, stage: r.status, dealType: dealOf(dealType), claimed: r.claimed, verified: 0, kharab: r.kharab ?? 0, location: r.coordinates, adjoins: [], evaluatedOn: "", approvedOn: "", technical: "Not assessed", technicalNote: "", areaShare: "", revenueShare: "", propertyId: "", note: r.note ?? "", boundary: r.boundary ?? [], landParcelId: r.id, surveys: [], owners: [], history: [{ at: new Date().toISOString(), by: actor, text: `From the land register (${r.id})` }] };
      for (const sv of r.surveys ?? []) p.surveys.push({ id: nextId(plan, "SVY"), number: sv.subdivision ? `${sv.number}/${sv.subdivision}` : sv.number, village: sv.village || r.village, hobli: r.hobli ?? "", taluk: r.taluk, extent: sv.extent, kharab: sv.kharab ?? 0, legal: sv.legal, legalNote: sv.note ?? "", documents: stateOf(plan.charter.state).documents.map(name => ({ name, received: false })), subdivisions: [] });
      for (const o of [...(r.owners ?? []), ...(r.surveys ?? []).flatMap(sv => sv.owners ?? [])].filter((o, i, a) => a.findIndex(x => (x.ownerId || x.name) === (o.ownerId || o.name)) === i))
        p.owners.push({ id: nextId(plan, "OWN"), name: o.name, contact: o.contact ?? "", extent: [...(r.owners ?? []), ...(r.surveys ?? []).flatMap(sv => sv.owners ?? [])].filter(x => (x.ownerId || x.name) === (o.ownerId || o.name)).reduce((n, x) => n + (x.extent || 0), 0), commercial: "Not approached", asking: 0, negotiated: 0, approved: 0, agreement: 0, advance: 0, agreementOn: "", registeredOn: "", registrationNo: "", payments: [], note: o.share ? `Share ${o.share}` : "" });
      plan.parcels.push(p); made[r.id] = p.id;
      p.adjoins = (r.adjoins ?? []).map(id => made[id]).filter(Boolean);
      if (plan.rules.autoWork) { workForParcel(plan, p); for (const sv of p.surveys) workForSurvey(plan, p, sv); }
    }
    for (const r of parcels) { const p = plan.parcels.find(x => x.landParcelId === r.id); if (p) p.adjoins = (r.adjoins ?? []).map(id => made[id]).filter(Boolean); }
    plan.rev++;
    savePlan(plan, { projectId, at: new Date().toISOString(), actor, area: "Land", action: "Parcels from the land register", detail: `${parcels.length} parcels` });
    return made;
  }
  /** A plan parcel registered: its link to the register is kept on it. */
  function linkPlanParcel(projectId, planParcelId, landParcelId) {
    const plan = load(projectId), p = plan.parcels.find(x => x.id === planParcelId);
    if (!p || p.landParcelId) return;
    p.landParcelId = landParcelId;
    savePlan(plan, { projectId, at: new Date().toISOString(), actor: "LandIntel", area: "Land", action: "Parcel registered", detail: landParcelId });
  }

  return { worklist, planParcels, seedParcels, linkPlanParcel, refresh: projectId => { load(projectId); } };
}
