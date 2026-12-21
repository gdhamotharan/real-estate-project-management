// The plan of a project: land aggregation, schedule, money, changes and handover, through the API.
// The .NET API has the same rules (Controllers/PlanController.cs, Services/Plan).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { schedule, findLoop } from "../server/plan/cpm.js";
import { join, split, shown } from "../server/plan/units.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());
const AC = 43560;
for (const name of ["Pia", "Lex", "Sur", "Fin", "Out"]) await post("/people", { name, account: true });

async function project(name) {
  const [code, p] = await post("/projects", { name, manager: "Pia", propertyIds: [] });
  assert.equal(code, 201);
  await post(`/projects/${p.id}/members`, { as: "Pia", name: "Lex", role: "Advocate" });
  return p.id;
}
const plan = id => post(`/projects/${id}/plan/charter`, { as: "Pia", targetExtent: 100 * AC }).then(() => get(`/projects/${id}/plan?as=Pia`)).then(([, v]) => v);

test("acres and guntas: 40 guntas make an acre", () => {
  assert.deepEqual(split(12 * AC + 20 * 1089, "acre-gunta"), [12, 20]);
  assert.equal(join([12, 20], "acre-gunta"), 12 * AC + 20 * 1089);
  assert.equal(join([1, 40], "acre-gunta"), null);
  assert.equal(shown(30 * AC, "acre-gunta"), "30 ac");
});

test("critical path: dates, floats, the critical chain, and loops refused", () => {
  const activities = [
    { id: "a", parent: "", duration: 5 }, { id: "b", parent: "", duration: 3 }, { id: "c", parent: "", duration: 2 }, { id: "m", parent: "", milestone: true, duration: 0 },
  ];
  const links = [{ from: "a", to: "c", type: "FS" }, { from: "b", to: "c", type: "FS" }, { from: "c", to: "m", type: "FS" }];
  const s = schedule({ activities, links, startOn: "2027-01-04", today: "2027-01-04" });
  assert.equal(s.rows.get("a").start, "2027-01-04");
  assert.equal(s.rows.get("a").finish, "2027-01-08");
  // Sunday the 10th is off: c starts on Saturday the 9th, two days.
  assert.equal(s.rows.get("c").start, "2027-01-09");
  assert.equal(s.rows.get("b").totalFloat, 2);
  assert.deepEqual(s.critical, ["a", "c", "m"]);
  assert.equal(s.rows.get("m").finish, s.rows.get("c").finish);
  assert.ok(findLoop(activities, [...links, { from: "m", to: "a" }]));
});

test("a 100 acre aggregation of three parcels keeps each state of the land apart", async () => {
  const id = await project("Three parcels"), v = await plan(id);
  assert.equal(v.land.totals.target, 100 * AC);
  const parcels = [];
  for (const [name, acres] of [["A", 30], ["B", 40], ["C", 30]]) {
    const [code, r] = await post(`/projects/${id}/plan/parcels`, { as: "Pia", name, claimed: acres * AC, rev: undefined });
    assert.equal(code, 201, r.error); parcels.push(r.made);
  }
  let [, r] = await get(`/projects/${id}/plan?as=Pia`);
  assert.equal(r.land.totals.identified, 100 * AC);
  const [, a] = await post(`/projects/${id}/plan/parcels/${parcels[0]}/surveys`, { as: "Pia", number: "45", extent: 18 * AC });
  await post(`/projects/${id}/plan/parcels/${parcels[0]}/surveys`, { as: "Pia", number: "46/1", extent: 12 * AC });
  // A title is not cleared while documents are missing.
  const s45 = a.parcels[0].surveys[0];
  let [code, x] = await post(`/projects/${id}/plan/parcels/${parcels[0]}/surveys`, { as: "Pia", id: s45.id, legal: "Cleared" });
  assert.equal(code, 409, x.error);
  // An owner cannot be registered before signing, nor sign before agreeing.
  [code, x] = await post(`/projects/${id}/plan/parcels/${parcels[0]}/owners`, { as: "Pia", name: "Owner A", extent: 30 * AC, commercial: "In negotiation", agreementOn: "2026-12-01", agreement: 100 });
  assert.equal(code, 409);
  [code, x] = await post(`/projects/${id}/plan/parcels/${parcels[0]}/owners`, { as: "Pia", name: "Owner A", extent: 30 * AC, commercial: "Agreed", agreementOn: "2026-12-01", agreement: 900000000 });
  assert.equal(code, 201, x.error);
  const t = x.land.totals;
  assert.equal(t.negotiated, 30 * AC); assert.equal(t.contracted, 30 * AC); assert.equal(t.registered, 0); assert.equal(t.cleared, 0); assert.equal(t.ready, 0);
  // Every task of the parcel done would still not make it cleared or registered: they are separate facts.
  assert.equal(x.parcels[0].readiness.legal, 0);
  assert.ok(x.parcels[0].work.total > 0);
});

test("the agreement of a parcel waits for a clear title on every survey number", async () => {
  const id = await project("Legal gate");
  await plan(id);
  const [, p] = await post(`/projects/${id}/plan/parcels`, { as: "Pia", name: "P", claimed: 10 * AC });
  const [, v] = await post(`/projects/${id}/plan/parcels/${p.made}/surveys`, { as: "Pia", number: "7", extent: 10 * AC });
  const agreement = v.activities.find(a => a.tkey === "agreement");
  assert.ok(agreement.blockedBy.some(b => /Title not cleared/.test(b)));
  // Started out of turn, it is refused.
  const [code] = await post(`/projects/${id}/plan/activities/${agreement.id}/progress`, { as: "Pia", action: "start" });
  assert.equal(code, 409);
});

test("a change request shows its effect, cannot be approved by its author, and keeps the earlier baseline", async () => {
  const id = await project("Change control");
  await plan(id);
  let [, v] = await post(`/projects/${id}/plan/template`, { as: "Pia", template: "land-aggregation" });
  [, v] = await post(`/projects/${id}/plan/baselines`, { as: "Pia", rule: "0-100" });
  const first = v.baselines[0], conversion = v.activities.find(a => a.tkey === "conversion");
  let [code, r] = await post(`/projects/${id}/plan/changes`, { as: "Pia", category: "Schedule change", title: "Longer conversion", reason: "Backlog", activityId: conversion.id, newDuration: 70 });
  assert.equal(code, 201, r.error);
  [, r] = await post(`/projects/${id}/plan/changes/${r.made}/submit`, { as: "Pia" });
  const change = r.changes.at(-1);
  assert.ok(change.impact.days > 0);
  [code] = await post(`/projects/${id}/plan/changes/${change.id}/approve`, { as: "Pia" });
  assert.equal(code, 403);
  [code, r] = await post(`/projects/${id}/plan/changes/${change.id}/approve`, {});
  assert.equal(code, 200, r.error);
  assert.equal(r.baselines.length, 2);
  assert.equal(r.baselines[0].finish, first.finish);
  assert.ok(r.baselines[1].finish > first.finish);
  // A second baseline is never set by hand.
  [code] = await post(`/projects/${id}/plan/baselines`, { as: "Pia" });
  assert.equal(code, 409);
});

test("links that make a loop are refused, and a stale page is told to reload", async () => {
  const id = await project("Loops");
  await plan(id);
  const [, v] = await post(`/projects/${id}/plan/template`, { as: "Pia", template: "land-aggregation" });
  const first = v.activities.find(a => a.tkey === "charter"), last = v.activities.find(a => a.tkey === "handover");
  let [code] = await post(`/projects/${id}/plan/links`, { as: "Pia", from: last.id, to: first.id });
  assert.equal(code, 409);
  [code] = await post(`/projects/${id}/plan/risks`, { as: "Pia", title: "x", rev: 0 });
  assert.equal(code, 409);
});

test("money and owners' details are not sent to a member without a money role", async () => {
  const id = await project("Restricted");
  await plan(id);
  await post(`/projects/${id}/plan/example`, { as: "Pia" });
  const [, lex] = await get(`/projects/${id}/plan?as=Lex`);
  assert.equal(lex.money, null);
  assert.equal(lex.charter.maxBudget, null);
  assert.ok(lex.parcels.flatMap(p => p.owners).every(o => o.restricted && o.agreement === undefined));
  const [code] = await post(`/projects/${id}/plan/budget`, { as: "Lex", category: "Legal", name: "x" });
  assert.equal(code, 403);
  // Someone not on the team sees nothing.
  const [none] = await get(`/projects/${id}/plan?as=Out`);
  assert.equal(none, 404);
});

test("a high risk is closed only with evidence, and handover waits for its conditions", async () => {
  const id = await project("Handover");
  await plan(id);
  const [, v] = await post(`/projects/${id}/plan/example`, { as: "Pia" });
  const risk = v.risks.find(r => r.band === "High");
  assert.ok(risk);
  assert.equal(v.health.lines.find(l => l.dimension === "Risk").status, "Red");
  let [code] = await post(`/projects/${id}/plan/risks`, { as: "Pia", ...risk, status: "Closed", evidence: "" });
  assert.equal(code, 409);
  [code] = await post(`/projects/${id}/plan/handover`, { as: "Pia", to: "Development" });
  assert.equal(code, 409);
});

// ---- Boundaries, approval routes, scopes, templates, leave, reminders ----
import { boundaryArea, overlap } from "../server/plan/extra.js";

test("a walked boundary gives an area, and overlapping boundaries are found", () => {
  // About 100 m by 100 m near Devanahalli: 10,000 square metres, 107,639 square feet.
  const square = [[13.2786, 77.7117], [13.2786, 77.71262], [13.27950, 77.71262], [13.27950, 77.7117]];
  const area = boundaryArea(square);
  assert.ok(Math.abs(area - 107639) / 107639 < 0.02, `area ${area}`);
  const shifted = square.map(([a, b]) => [a + 0.0004, b + 0.0004]), apart = square.map(([a, b]) => [a + 0.01, b]);
  assert.equal(overlap(square, shifted), true);
  assert.equal(overlap(square, apart), false);
});

test("a change request goes through each step of its route; a delegate can stand in; the author never decides", async () => {
  const id = await project("Routes");
  await plan(id);
  let [, v] = await post(`/projects/${id}/plan/template`, { as: "Pia", template: "land-aggregation" });
  for (const [name, role] of [["Fin", "Other worker"], ["Sur", "Surveyor"]]) await post(`/projects/${id}/members`, { as: "Pia", name, role });
  let [code, r] = await post(`/projects/${id}/plan/settings`, { as: "Pia", routes: { changes: [{ name: "Legal", role: "Advocate" }, { name: "Sponsor", person: "Fin" }] }, delegations: [{ from: "Fin", to: "Sur" }] });
  assert.equal(code, 200, r.error);
  const act = v.activities.find(a => a.tkey === "conversion");
  [, r] = await post(`/projects/${id}/plan/changes`, { as: "Pia", category: "Schedule change", title: "x", reason: "y", activityId: act.id, newDuration: 50 });
  const cr = r.made;
  await post(`/projects/${id}/plan/changes/${cr}/submit`, { as: "Pia" });
  [code] = await post(`/projects/${id}/plan/changes/${cr}/approve`, { as: "Sur" });
  assert.equal(code, 403, "the second step's delegate cannot take the first step");
  [code, r] = await post(`/projects/${id}/plan/changes/${cr}/approve`, { as: "Lex" });
  assert.equal(code, 200, r.error);
  assert.equal(r.changes.find(c => c.id === cr).status, "Submitted");
  [code, r] = await post(`/projects/${id}/plan/changes/${cr}/approve`, { as: "Sur" });
  assert.equal(code, 200, r.error);
  const done = r.changes.find(c => c.id === cr);
  assert.equal(done.status, "Approved");
  assert.equal(done.approvals.length, 2);
  assert.match(done.approvals[1].step, /for Fin/);
});

test("a person limited to one parcel sees only that parcel and its work", async () => {
  const id = await project("Scopes");
  await plan(id);
  const [, v] = await post(`/projects/${id}/plan/example`, { as: "Pia" });
  const a = v.parcels.find(p => p.name === "Parcel A");
  const [code, r] = await post(`/projects/${id}/plan/settings`, { as: "Pia", scopes: [{ person: "Lex", parcelIds: [a.id] }] });
  assert.equal(code, 200, r.error);
  const [, lex] = await get(`/projects/${id}/plan?as=Lex`);
  assert.deepEqual(lex.parcels.map(p => p.name), ["Parcel A"]);
  assert.ok(lex.activities.every(x => !x.parcelIds.length || x.parcelIds.includes(a.id)));
  assert.ok(lex.risks.every(x => !x.parcelId || x.parcelId === a.id));
  assert.equal(lex.land.totals.identified, 30 * AC);
});

test("parcel work follows the deal type and the manager's own lines; properties must exist; boundaries are checked", async () => {
  const id = await project("Deal types");
  await plan(id);
  await post(`/projects/${id}/plan/settings`, { as: "Pia", extraWork: "Check village map | 2 | Survey and Boundary\nMeet the panchayat | 1" });
  const [, r] = await post(`/projects/${id}/plan/parcels`, { as: "Pia", name: "JD land", claimed: 5 * AC, dealType: "Joint development" });
  const names = r.activities.filter(a => a.parcelIds.includes(r.made)).map(a => a.name);
  assert.ok(names.includes("Area sharing agreement"));
  assert.ok(names.includes("Check village map") && names.includes("Meet the panchayat"));
  let [code] = await post(`/projects/${id}/plan/parcels`, { as: "Pia", id: r.made, propertyId: "PROP-NOPE" });
  assert.equal(code, 400);
  [code] = await post(`/projects/${id}/plan/parcels`, { as: "Pia", id: r.made, propertyId: "PROP-2026-00245" });
  assert.equal(code, 200);
  [code] = await post(`/projects/${id}/plan/parcels`, { as: "Pia", id: r.made, boundary: "13.27, 77.71\n13.28, 77.71" });
  assert.equal(code, 400);
  const [, again] = await get(`/projects/${id}/plan?as=Pia`);
  assert.equal(again.parcels[0].property.id, "PROP-2026-00245");
});

test("leave lowers a person's capacity, reminders name what waits on a person, and the field app gets its list", async () => {
  const id = await project("Leave and reminders");
  await plan(id);
  const [, v] = await post(`/projects/${id}/plan/template`, { as: "Pia", template: "land-aggregation" });
  const weekStart = v.load.weeks?.[0] ?? v.today;
  await post(`/projects/${id}/plan/allocations`, { as: "Pia", person: "Sur", percent: 80, from: v.today, to: v.today.replace(/^(\d{4})/, y => String(Number(y) + 1)) });
  const [, r] = await post(`/projects/${id}/plan/leave`, { as: "Pia", person: "Sur", from: v.today, to: v.today.replace(/^(\d{4})/, y => String(Number(y) + 1)) });
  const sur = r.load.rows.find(x => x.person === "Sur");
  assert.ok(sur.weeks[1].capacity < 100 && sur.over > 0, JSON.stringify(sur.weeks[1]));
  const first = r.activities.find(a => a.tkey === "charter");
  await post(`/projects/${id}/plan/activities`, { as: "Pia", id: first.id, owner: "Lex", workstream: "Field Inspection" });
  const [, notes] = await get(`/plan-notices?as=Lex`);
  assert.ok(notes.items.some(n => n.projectId === id && n.id === first.id));
  const [, field] = await get(`/field-tasks?as=Lex`);
  assert.ok(field.items.some(f => f.activityId === first.id && f.photos.length > 0));
  assert.ok(weekStart);
  // Each change keeps a line for today, for the trends.
  assert.equal(r.snapshots.at(-1).day, r.today);
});

// ---- Site visits from the field app ----
test("a site visit is recorded once, starts its activity, sends its report for review, and its photos must match their fingerprints", async () => {
  const id = await project("Field visits");
  await plan(id);
  const [, v] = await post(`/projects/${id}/plan/parcels`, { as: "Pia", name: "Field parcel", claimed: 5 * AC, location: "13.278600, 77.711700" });
  const inspection = v.activities.find(a => a.tkey === "inspection");
  await post(`/projects/${id}/plan/activities`, { as: "Pia", id: inspection.id, owner: "Lex" });
  const [, tasks] = await get(`/field-tasks?as=Lex`);
  const task = tasks.items.find(x => x.activityId === inspection.id);
  assert.ok(task && task.parcel.pin && task.photos.length > 0);

  const bytes = new TextEncoder().encode("not really a jpeg, but bytes all the same");
  const hash = Buffer.from(await crypto.subtle.digest("SHA-256", bytes)).toString("hex");
  const visit = {
    as: "Lex", id: "visit-0001-abcd", activityId: inspection.id, checkIn: { at: new Date().toISOString(), lat: 13.2787, lng: 77.7118, accuracy: 6 },
    form: { roadWidth: 9, access: "Tar road", hazards: ["HT line"], observations: "HT line along the north edge" },
    boundary: [[13.2786, 77.7117], [13.2786, 77.7126], [13.2795, 77.7126], [13.2795, 77.7117]],
    photos: [{ id: "photo-0001-abcd", label: "Access road", at: new Date().toISOString(), lat: 13.2787, lng: 77.7118, accuracy: 6, heading: 90, hash, size: bytes.length }],
  };
  // Far from the parcel without a reason: refused.
  let [code, r] = await post(`/projects/${id}/plan/visits`, { ...visit, checkIn: { ...visit.checkIn, lat: 13.30 } });
  assert.equal(code, 400, r.error);
  [code, r] = await post(`/projects/${id}/plan/visits`, { ...visit, key: "visit-0001-abcd-1" });
  assert.equal(code, 201, r.error);
  assert.ok(r.visits[0].checkIn.distance < 50);
  assert.ok(r.activities.find(a => a.id === inspection.id).actualStart, "the inspection has begun");
  // Sent twice: the same visit, not two.
  [code, r] = await post(`/projects/${id}/plan/visits`, { ...visit, key: "visit-0001-abcd-1" });
  assert.equal(r.visits.length, 1);
  // Someone else cannot record a visit on Lex's activity.
  [code] = await post(`/projects/${id}/plan/visits`, { ...visit, as: "Sur", id: "visit-0002-abcd" });
  assert.ok([403, 404].includes(code));

  const send = async (content, photoId = "photo-0001-abcd") => {
    const form = new FormData();
    form.append("as", "Lex"); form.append("photoId", photoId); form.append("file", new Blob([content], { type: "image/jpeg" }), "p.jpg");
    const res = await fetch(`${base()}/projects/${id}/plan/visits/visit-0001-abcd/photos`, { method: "POST", headers: { "X-PropIntel": "upload" }, body: form });
    return [res.status, await res.json()];
  };
  [code, r] = await send(new TextEncoder().encode("a different photo"));
  assert.equal(code, 422, "a photo that does not match its fingerprint is refused");
  [code, r] = await send(bytes);
  assert.equal(code, 200, r.error);
  const img = await fetch(`${base()}/projects/${id}/plan/photos/photo-0001-abcd?as=Lex`);
  assert.equal(img.status, 200);
  assert.equal(Buffer.from(await img.arrayBuffer()).toString(), "not really a jpeg, but bytes all the same");

  // Checked out: the site visit report goes for review.
  [code, r] = await post(`/projects/${id}/plan/visits`, { ...visit, key: "visit-0001-abcd-2", checkOut: { at: new Date(Date.now() + 60000).toISOString() } });
  assert.equal(code, 200, r.error);
  const report = r.deliverables.find(d => d.activityId === inspection.id);
  assert.equal(report.status, "Submitted");
  assert.ok(r.visits[0].photos[0].uploaded);
  assert.ok(r.visits[0].completeness.score > 50);
});

test("one workflow: the project's steps are in the plan and follow it; Tasks & Approvals lists both", async () => {
  await post("/people", { name: "Stepper", account: true });
  const [, made] = await post("/projects", { name: "Steps and plan", manager: "Pia", propertyIds: [] });
  const id = made.id;
  await post(`/projects/${id}/members`, { as: "Pia", name: "Stepper", role: "Field worker" });
  let [, v] = await get(`/projects/${id}/plan?as=Pia`);
  const steps = v.activities.filter(a => a.tkey === "step");
  assert.ok(v.activities.some(a => a.tkey === "steps-root"), "a heading for the steps");
  const [, p] = await get(`/projects/${id}?as=Pia`);
  assert.equal(steps.length, p.steps.length);
  const first = p.steps.find(s => s.title === "Collect documents"), mirror = () => v.activities.find(a => a.stepKey === first.key);
  // The legal check (stage 2) follows the stage 1 step.
  const legal = v.activities.find(a => a.tkey === "step" && a.name === "Legal check");
  assert.ok(legal.predecessors.some(l => l.from === mirror().id));
  // Changed in the plan: refused; it is changed on the project page.
  let [code] = await post(`/projects/${id}/plan/activities`, { as: "Pia", id: mirror().id, name: "Renamed" });
  assert.equal(code, 409);
  [code] = await post(`/projects/${id}/plan/activities/${mirror().id}/progress`, { as: "Pia", action: "complete" });
  assert.equal(code, 409);
  // Done on the project page: the plan follows.
  await post(`/projects/${id}/steps/${first.key}`, { as: "Pia", action: "assign", assignee: "Stepper" });
  await post(`/projects/${id}/steps/${first.key}`, { as: "Stepper", action: "start" });
  [, v] = await get(`/projects/${id}/plan?as=Pia`);
  assert.equal(mirror().owner, "Stepper");
  assert.ok(mirror().actualStart);
  assert.equal(mirror().status, "In progress");
  await post(`/projects/${id}/steps/${first.key}`, { as: "Stepper", action: "submit", note: "All papers collected", done: (p.steps.find(s => s.key === first.key).checks ?? []).map((_, i) => i) });
  [code] = await post(`/projects/${id}/steps/${first.key}`, { as: "Pia", action: "approve" });
  assert.equal(code, 200);
  [, v] = await get(`/projects/${id}/plan?as=Pia`);
  assert.equal(mirror().status, "Completed");
  assert.equal(mirror().stepStatus, "Approved");
  // Plan work of one's own and a step, in one list; step activities are not listed twice.
  const [, added] = await post(`/projects/${id}/plan/activities`, { as: "Pia", name: "Meet the village accountant", owner: "Stepper", duration: 2 });
  assert.ok(added.made);
  const [, tasks] = await get("/tasks?as=Stepper");
  assert.ok(tasks.mine.some(r => r.source === "plan" && r.step.endsWith("Meet the village accountant") && r.link === `/projects/${id}/plan/wbs`));
  assert.ok(!tasks.mine.some(r => r.source === "plan" && r.step.endsWith("Collect documents")));
  const [, managed] = await get("/tasks?as=Pia");
  assert.ok(managed.team.some(r => r.source === "plan") && managed.team.some(r => r.source !== "plan"));
});
