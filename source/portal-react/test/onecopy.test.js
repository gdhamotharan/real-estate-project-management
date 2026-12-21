// One copy of a parcel (server/plan/landLink.js): the land register holds a parcel's facts, the project plan only its
// own work on the parcel. The .NET API has the same rules in Services/Plan/PlanLand.cs (PlanLandTests.cs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { compose, decompose, splitNumber } from "../server/plan/landLink.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());
const AC = 43560;

const register = () => new Map([["LP-00001", { id: "LP-00001", opportunityId: "OPP-1", name: "North", village: "V", taluk: "T", district: "D", claimed: 2 * AC, kharab: 0, coordinates: "13.1,77.1", boundary: [], adjoins: [], status: "Lead", note: "",
  surveys: [{ id: "LP-00001-S1", number: "45", subdivision: "2", village: "V", extent: AC, kharab: 0, legal: "Not started", note: "", owners: [{ ownerId: "LO-1", name: "Owner A", share: "1/1", extent: AC }] },
    { id: "LP-00001-S2", number: "46", subdivision: "", village: "V", extent: AC, kharab: 0, legal: "Cleared", note: "", owners: [] }], owners: [], planProjectId: "PRJ-1", planParcelId: "PCL-1" }]]);
const make = reg => ({ opportunityId: "OPP-1", newParcelId: () => `LP-${String(Math.max(...[...reg.keys()].map(k => Number(k.slice(3)))) + 1).padStart(5, "0")}`, now: "2026-12-21T00:00:00Z", actor: "Tester", projectId: "PRJ-1" });

test("the plan reads parcel facts from the register and stores only its own work", () => {
  assert.deepEqual(splitNumber("45/2A"), { number: "45", subdivision: "2A" });
  const reg = register();
  const stored = { projectId: "PRJ-1", parcels: [{ id: "PCL-1", landParcelId: "LP-00001", dealType: "Outright purchase", owners: [{ id: "OWN-1", name: "Owner A", payments: [] }], surveys: [{ id: "SVY-1", landSurveyId: "LP-00001-S1", documents: [{ name: "RTC", received: true }], subdivisions: [] }], history: [] }] };
  const plan = compose(stored, reg);
  const p = plan.parcels[0];
  assert.equal(p.name, "North"); assert.equal(p.stage, "Lead"); assert.equal(p.surveys.length, 2, "a survey number added in the register shows in the plan");
  assert.equal(p.surveys[0].id, "SVY-1"); assert.equal(p.surveys[0].number, "45/2"); assert.equal(p.surveys[0].documents[0].received, true);
  // Changed in the plan: name, status, a survey's legal status.
  p.name = "North block"; p.stage = "Term sheet"; p.surveys[0].legal = "Cleared";
  const { stored: kept, writes } = decompose(plan, reg, make(reg));
  assert.equal(kept.parcels[0].name, undefined, "the plan keeps no copy of the facts");
  assert.equal(kept.parcels[0].stage, undefined);
  assert.equal(kept.parcels[0].dealType, "Outright purchase", "the plan keeps its own work");
  assert.equal(kept.parcels[0].surveys[0].number, undefined); assert.equal(kept.parcels[0].surveys[0].documents[0].name, "RTC");
  assert.equal(writes.length, 1);
  const r = reg.get("LP-00001");
  assert.equal(r.name, "North block"); assert.equal(r.status, "Term sheet"); assert.equal(r.surveys[0].legal, "Cleared");
  assert.equal(r.surveys[0].owners[0].name, "Owner A", "ownership shares are kept");
});

test("a split moves survey numbers with their ownership shares to a new register parcel", () => {
  const reg = register();
  const plan = compose({ projectId: "PRJ-1", parcels: [{ id: "PCL-1", landParcelId: "LP-00001", owners: [], surveys: [], history: [] }] }, reg);
  const moved = plan.parcels[0].surveys.splice(0, 1);
  plan.parcels.push({ id: "PCL-2", name: "North split", village: "V", stage: "Lead", claimed: AC, kharab: 0, location: "", boundary: [], adjoins: [], note: "", owners: [], surveys: moved, history: [] });
  const { stored: kept, writes } = decompose(plan, reg, make(reg));
  assert.equal(kept.parcels[1].landParcelId, "LP-00002");
  assert.deepEqual(reg.get("LP-00001").surveys.map(s => s.id), ["LP-00001-S2"]);
  assert.deepEqual(reg.get("LP-00002").surveys.map(s => [s.id, s.owners[0]?.name]), [["LP-00001-S1", "Owner A"]]);
  assert.ok(writes.some(w => w.created && w.parcel.id === "LP-00002"));
});

test("a plan stored whole by an older version moves its facts to the register, the plan's values winning", () => {
  const reg = register();
  const old = { projectId: "PRJ-1", parcels: [{ id: "PCL-1", landParcelId: "LP-00001", name: "North (from plan)", village: "V", taluk: "T", district: "D", stage: "Agreement", claimed: 3 * AC, kharab: 0, location: "13.1,77.1", boundary: [], adjoins: [], note: "", owners: [], history: [],
    surveys: [{ id: "SVY-9", number: "45/2", village: "V", extent: AC, kharab: 0, legal: "Cleared", legalNote: "", documents: [], subdivisions: [] }] }] };
  const plan = compose(old, reg);
  assert.equal(plan.parcels[0].name, "North (from plan)", "shown as stored until it moves");
  decompose(plan, reg, make(reg));
  const r = reg.get("LP-00001");
  assert.equal(r.name, "North (from plan)"); assert.equal(r.status, "Agreement"); assert.equal(r.claimed, 3 * AC);
  assert.deepEqual(r.surveys.map(s => [s.id, s.legal, s.owners.length]), [["LP-00001-S1", "Cleared", 1]], "the register's own record of 45/2 is kept, with its owners");
});

test("through the API: a change in the plan is the register's change, and the register shows it", async () => {
  await post("/people", { name: "Copy Manager", account: true });
  const [, o] = await post("/opportunities", { name: "One copy land", manager: "Copy Manager" });
  const [, p] = await post(`/opportunities/${o.id}/parcels`, { name: "West block", village: "Copy village", claimed: 4 * AC, coordinates: "12.81,77.81" });
  await post(`/land-parcels/${p.id}/surveys`, { number: "77", subdivision: "1", extent: 4 * AC });
  await post("/opportunities", { id: o.id, status: "Acquired" });
  const [, made] = await post(`/opportunities/${o.id}/project`, {});
  const [, plan] = await get(`/projects/${made.projectId}/plan?as=Copy Manager`);
  const pp = plan.parcels.find(x => x.landParcelId === p.id);
  await post(`/projects/${made.projectId}/plan/parcels`, { as: "Copy Manager", id: pp.id, name: "West block (renamed)", stage: "Term sheet" });
  const [, land] = await get(`/opportunities/${o.id}/land`);
  const r = land.parcels.find(x => x.id === p.id);
  assert.equal(r.name, "West block (renamed)"); assert.equal(r.status, "Term sheet");
  assert.equal(r.history[0].action, "Changed in the project plan");
  const [, again] = await get(`/projects/${made.projectId}/plan?as=Copy Manager`);
  assert.equal(again.parcels.find(x => x.id === pp.id).surveys[0].number, "77/1");
});
