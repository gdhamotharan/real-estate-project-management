// More of a plan's rules: boundaries on the ground, approval routes, trends over time, suggested people,
// templates by deal type, and what a person needs to know now. The .NET API has the same in Services/Plan.
// The pages use this file too, so it uses nothing that only Node has.

// ---- Boundaries ----
// A boundary is a list of points [latitude, longitude] walked or read off a map. Its area and overlaps are worked out on
// a flat projection around the parcel, which is close enough to compare with the extent on record. It is not a survey:
// only the survey sketch fixes the legal boundary.
const R = 6371008.8, SQM = 10.7639104;
const project = (points, lat0) => points.map(([lat, lng]) => [R * (lng * Math.PI / 180) * Math.cos(lat0 * Math.PI / 180), R * (lat * Math.PI / 180)]);
export function readBoundary(text) {
  if (!text) return { points: [] };
  const points = String(text).split(/[\n;]+/).map(l => l.trim()).filter(Boolean).map(l => l.split(/[\s,]+/).map(Number));
  if (points.some(p => p.length !== 2 || p.some(n => !Number.isFinite(n)) || Math.abs(p[0]) > 90 || Math.abs(p[1]) > 180)) return { error: "Write each corner as latitude, longitude on its own line" };
  if (points.length && points.length < 3) return { error: "A boundary needs at least three corners" };
  if (points.length > 500) return { error: "A boundary has at most 500 corners" };
  return { points: points.map(([a, b]) => [Math.round(a * 1e7) / 1e7, Math.round(b * 1e7) / 1e7]) };
}
// Square feet inside the boundary.
export function boundaryArea(points) {
  if (!points || points.length < 3) return 0;
  const xy = project(points, points.reduce((s, p) => s + p[0], 0) / points.length);
  let twice = 0;
  for (let i = 0; i < xy.length; i++) { const [x1, y1] = xy[i], [x2, y2] = xy[(i + 1) % xy.length]; twice += x1 * y2 - x2 * y1; }
  return Math.round(Math.abs(twice) / 2 * SQM);
}
const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
const segmentsCross = (p1, p2, q1, q2) => {
  const d1 = cross(q1, q2, p1), d2 = cross(q1, q2, p2), d3 = cross(p1, p2, q1), d4 = cross(p1, p2, q2);
  return ((d1 > 0 && d2 < 0) || (d1 < 0 && d2 > 0)) && ((d3 > 0 && d4 < 0) || (d3 < 0 && d4 > 0));
};
const inside = (pt, poly) => { let c = false; for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) { const [xi, yi] = poly[i], [xj, yj] = poly[j]; if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c; } return c; };
// Do two boundaries overlap? Touching along an edge is not an overlap; crossing edges or a corner inside the other is.
export function overlap(a, b) {
  if (a.length < 3 || b.length < 3) return false;
  const lat0 = (a[0][0] + b[0][0]) / 2, A = project(a, lat0), B = project(b, lat0);
  for (let i = 0; i < A.length; i++) for (let j = 0; j < B.length; j++) if (segmentsCross(A[i], A[(i + 1) % A.length], B[j], B[(j + 1) % B.length])) return true;
  return A.some(p => inside(p, B)) || B.some(p => inside(p, A));
}
export function overlaps(parcels) {
  const shown = parcels.filter(p => p.stage !== "Dropped" && (p.boundary?.length ?? 0) >= 3), out = [];
  for (let i = 0; i < shown.length; i++) for (let j = i + 1; j < shown.length; j++) if (overlap(shown[i].boundary, shown[j].boundary)) out.push({ a: shown[i].id, b: shown[j].id, names: `${shown[i].name} and ${shown[j].name}` });
  return out;
}

// ---- Approval routes ----
// A route is a list of steps; each step names a person or a project role. An item is approved when every step has
// approved it, in order. A step can be done by its person, by a holder of its role, by someone the approver delegated
// to for that period, or by an administrator (which the history says). With no route the project manager decides.
// Nobody decides what they asked for or submitted.
export const routeKinds = { changes: "Change requests", deliverables: "Deliverables", businessCase: "Business case" };
export function readRoute(list, people, roles) {
  if (!Array.isArray(list)) return { steps: [] };
  const steps = list.map(s => ({ name: String(s?.name ?? "").trim().slice(0, 80), person: String(s?.person ?? "").trim(), role: String(s?.role ?? "").trim() })).filter(s => s.name || s.person || s.role);
  if (steps.length > 6) return { error: "A route has at most six steps" };
  for (const s of steps) {
    if (!s.person && !s.role) return { error: `Step "${s.name}": name a person or a role` };
    if (s.person && !people.includes(s.person)) return { error: `${s.person} is not on the team of this project` };
    if (s.role && !roles.includes(s.role)) return { error: `${s.role} is not a role of the project` };
    if (!s.name) s.name = s.person || s.role;
  }
  return { steps };
}
const active = (d, day) => (!d.fromDay || d.fromDay <= day) && (!d.toDay || d.toDay >= day);
// Who may decide the current step of an item, and whether this person may.
export function decider({ plan, kind, item, actor, actorRoles, admin, manages, author, day }) {
  const steps = plan.routes?.[kind] ?? [], at = item.step ?? 0;
  if (author && author === actor) return { ok: false, error: "The person who asked for this cannot decide it" };
  if (!steps.length) return manages ? { ok: true, last: true, label: "Project manager" } : { ok: false, error: "Only the project manager or an administrator can decide this" };
  const step = steps[at];
  if (!step) return { ok: false, error: "This item has no step left to decide" };
  const fits = who => (step.person && step.person === who) || (step.role && plan.membersRoles?.[who]?.includes(step.role));
  const label = step.name;
  if ((step.person && step.person === actor) || (step.role && actorRoles.includes(step.role))) return { ok: true, last: at === steps.length - 1, label };
  const delegated = (plan.delegations ?? []).find(d => d.to === actor && active(d, day) && fits(d.from));
  if (delegated) return { ok: true, last: at === steps.length - 1, label: `${label} (for ${delegated.from})` };
  if (admin) return { ok: true, last: at === steps.length - 1, label: `${label} (by an administrator)` };
  return { ok: false, error: `This step is for ${step.person || `the ${step.role}`}` };
}
export const waitingOn = (plan, kind, item) => { const s = (plan.routes?.[kind] ?? [])[item.step ?? 0]; return s ? s.person || s.role : (plan.routes?.[kind]?.length ? "" : "Project manager"); };

// ---- Trends ----
// One line a day of what matters, kept with the plan, so progress can be compared over time.
export function snapshot(plan, { totals, health, scheduleFinish, progress, today }) {
  const row = {
    day: today, health, target: totals.target, identified: totals.identified, contracted: totals.contracted, registered: totals.registered, cleared: totals.cleared, ready: totals.ready,
    openRisks: plan.risks.filter(r => !["Closed", "Accepted"].includes(r.status)).length, highRisks: plan.risks.filter(r => r.status !== "Closed" && Math.max(r.probability * r.impact, 0) >= 15).length,
    openIssues: plan.issues.filter(i => !["Resolved", "Closed"].includes(i.status)).length, finish: scheduleFinish, progress,
  };
  const kept = (plan.snapshots ?? []).filter(s => s.day !== today);
  plan.snapshots = [...kept, row].slice(-730);
}

// ---- Suggested people ----
// Ranked by what they do (skills and department against the work), how free they are in the activity's weeks, and leave.
// Only a suggestion: nobody is assigned until the manager chooses.
export function suggest({ activity, people, profiles, load, leave, from, to }) {
  const words = `${activity.workstream} ${activity.name}`.toLowerCase().split(/[^a-z]+/).filter(w => w.length > 3);
  const weeks = load.weeks.map((w, i) => [w, i]).filter(([w]) => w <= (to || w) && new Date(Date.parse(w) + 6 * 864e5).toISOString().slice(0, 10) >= (from || w)).map(([, i]) => i);
  return people.map(person => {
    const profile = profiles.find(p => p.person === person), row = load.rows.find(r => r.person === person);
    const text = `${profile?.skill ?? ""} ${profile?.department ?? ""} ${profile?.designation ?? ""}`.toLowerCase();
    const fit = words.filter(w => text.includes(w)).length, busy = row && weeks.length ? Math.max(...weeks.map(i => row.weeks[i]?.percent ?? 0)) : 0;
    const away = leave.filter(l => l.person === person && l.from <= (to || l.from) && l.to >= (from || l.to));
    const reasons = [fit ? `skills match (${fit})` : "no matching skill recorded", `${busy}% allocated then`, ...(away.length ? [`on leave ${away.map(l => `${l.from} to ${l.to}`).join(", ")}`] : [])];
    return { person, score: fit * 30 - busy / 2 - (away.length ? 80 : 0) + (profile ? 5 : 0), busy, reasons };
  }).sort((a, b) => b.score - a.score).slice(0, 6);
}

// ---- Work by deal type ----
// Joint development and joint venture parcels sign different papers from an outright purchase.
export const dealWork = {
  "Joint development": [
    ["inspection", "Site inspection", 3, "Field Inspection", { deliverable: "Site visit report" }],
    ["boundary", "Boundary survey", 5, "Survey and Boundary", { after: ["inspection"], deliverable: "Boundary survey report" }],
    ["negotiation", "Agree area and revenue shares", 20, "Commercial Negotiation", { after: ["inspection"] }],
    ["termsheet", "Term sheet signed", 0, "Commercial Negotiation", { after: ["negotiation"], milestone: true }],
    ["agreement", "Joint development agreement and power of attorney", 7, "Finance and Acquisition", { after: ["termsheet"], gate: "legal", deliverable: "Sale agreement" }],
    ["sharing", "Area sharing agreement", 5, "Finance and Acquisition", { after: ["agreement"] }],
    ["registration", "Register the agreements", 7, "Registration", { after: ["sharing"], deliverable: "Registration document" }],
  ],
};
dealWork["Joint venture"] = dealWork["Joint development"];
dealWork.Redevelopment = [
  ["inspection", "Site and building inspection", 3, "Field Inspection", { deliverable: "Site visit report" }],
  ["boundary", "Boundary and building survey", 5, "Survey and Boundary", { after: ["inspection"], deliverable: "Boundary survey report" }],
  ["negotiation", "Agree terms with all owners and occupants", 25, "Commercial Negotiation", { after: ["inspection"] }],
  ["termsheet", "Term sheet signed", 0, "Commercial Negotiation", { after: ["negotiation"], milestone: true }],
  ["agreement", "Development agreement", 7, "Finance and Acquisition", { after: ["termsheet"], gate: "legal", deliverable: "Sale agreement" }],
  ["registration", "Registration", 7, "Registration", { after: ["agreement"], deliverable: "Registration document" }],
];
// Lines a manager adds to every new parcel: "name | days | workstream", each after the one before, after the inspection.
export function readExtraWork(text) {
  const lines = String(text ?? "").split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 30);
  const out = [];
  for (const [i, line] of lines.entries()) {
    const [name, days, stream] = line.split(/\s*\|\s*/), n = days === undefined || days === "" ? 1 : Number(days);
    if (!name || !Number.isInteger(n) || n < 0 || n > 500) return { error: `Line ${i + 1}: write "name | working days | workstream"` };
    out.push({ name: name.slice(0, 200), days: n, stream: (stream ?? "").slice(0, 80) });
  }
  return { lines: out };
}

export const defaultPhotos = ["Access road", "Site elevation", "Boundary corners", "Encroachments or structures", "Hazards (HT line, lake, drain)"];
