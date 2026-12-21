// The land register of opportunities (review §1, §7). The .NET API has the same rules (Controllers/LandRegisterController.cs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { assembly, duplicateReasons } from "../server/landRegister.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());
const AC = 43560;

test("assembly counts each acre once by status, owners, fragmentation and contiguity; duplicates by survey number, distance, boundary", () => {
  const parcels = [
    { id: "A", name: "A", claimed: 10 * AC, status: "Registered", adjoins: ["B"], surveys: [{ number: "45", subdivision: "1", extent: 10 * AC, owners: [{ name: "Owner 1", extent: 6 * AC }, { name: "Owner 2", extent: 4 * AC }] }] },
    { id: "B", name: "B", claimed: 20 * AC, status: "Term sheet", adjoins: [], surveys: [{ number: "46", extent: 20 * AC, owners: [{ name: "Owner 1", extent: 20 * AC }] }] },
    { id: "C", name: "C", claimed: 5 * AC, status: "On hold", adjoins: [], surveys: [], owners: [{ name: "Owner 3", extent: 5 * AC }] },
    { id: "D", name: "D", claimed: 7 * AC, status: "Dropped", adjoins: [], surveys: [] },
  ];
  const a = assembly(parcels);
  assert.equal(a.total, 35 * AC); assert.equal(a.acquired, 10 * AC); assert.equal(a.onHold, 5 * AC); assert.equal(a.pending, 20 * AC);
  assert.equal(a.ownerCount, 3, "an owner of a parcel without a known survey number counts too"); assert.equal(a.owners[0].name, "Owner 1"); assert.equal(a.owners[0].extent, 26 * AC);
  assert.equal(a.largestContiguous, 30 * AC);
  const s = { number: "45", subdivision: "1", village: "V" }, all = [{ id: "X", name: "X", village: "V", surveys: [{ number: "45", subdivision: "1" }], coordinates: "13.0,77.0", boundary: [] }];
  assert.equal(duplicateReasons({ parcel: { id: "N", village: "V" }, survey: s }, all).length, 1);
  assert.equal(duplicateReasons({ parcel: { id: "N", village: "V" }, survey: { ...s, subdivision: "2" } }, all).length, 0);
  assert.equal(duplicateReasons({ parcel: { id: "N", coordinates: "13.0005,77.0" } }, all).length, 1, "within 100 m");
});

test("the register: parcels, survey numbers and owners; duplicates refused unless a reason is given; moves kept", async () => {
  const [, o1] = await post("/opportunities", { name: "Register sample A" });
  const [, o2] = await post("/opportunities", { name: "Register sample B" });
  let [code, p1] = await post(`/opportunities/${o1.id}/parcels`, { name: "North block", village: "Sample village", claimed: 12 * AC, coordinates: "13.10,77.60" });
  assert.equal(code, 201, p1.error);
  [code] = await post(`/land-parcels/${p1.id}/surveys`, { number: "45", subdivision: "1A", extent: 7 * AC, legal: "In review" });
  assert.equal(code, 201);
  const [, s2] = await post(`/land-parcels/${p1.id}/surveys`, { number: "46", extent: 5 * AC });
  [code] = await post(`/land-parcels/${p1.id}/owners`, { surveyId: s2.id, name: "Sample owner", share: "1/2", extent: 3 * AC });
  assert.equal(code, 201);
  [code] = await post(`/land-parcels/${p1.id}/owners`, { surveyId: s2.id, name: "Second owner", extent: 3 * AC });
  assert.equal(code, 400, "owners' extents beyond the survey number");
  // The same survey number in another opportunity: refused, then accepted with a reason.
  const [, p2] = await post(`/opportunities/${o2.id}/parcels`, { name: "Offered again", village: "Sample village", claimed: 7 * AC });
  let [dc, dup] = await post(`/land-parcels/${p2.id}/surveys`, { number: "45", subdivision: "1a", extent: 7 * AC });
  assert.equal(dc, 409); assert.equal(dup.code, "DUPLICATE"); assert.equal(dup.duplicates[0].parcelId, p1.id);
  [dc] = await post(`/land-parcels/${p2.id}/surveys`, { number: "45", subdivision: "1A", extent: 7 * AC, allowDuplicate: true, reason: "Broker's offer of the same survey number; kept to compare terms" });
  assert.equal(dc, 201);
  [dc, dup] = await post(`/opportunities/${o2.id}/parcels`, { name: "Next door", claimed: AC, coordinates: "13.1003,77.6001" });
  assert.equal(dc, 409, "within 100 m of North block");
  const [mc, moved] = await post(`/land-parcels/${p2.id}/move`, { opportunityId: o1.id, reason: "The same land as A" });
  assert.equal(mc, 200); assert.equal(moved.opportunityId, o1.id); assert.equal(moved.links.length, 2);
  const [, land] = await get(`/opportunities/${o1.id}/land`);
  assert.equal(land.parcels.length, 2);
  assert.equal(land.summary.total, 19 * AC);
  assert.equal(land.summary.ownerCount, 1);
  assert.ok(land.parcels.find(p => p.id === p2.id).history.some(h => h.detail.includes("Not a duplicate")));
  [code] = await post("/land-settings", { as: "Someone", withinMetres: 10 });
  assert.equal(code, 403);
  [code] = await post("/land-settings", { sameSurveyNumber: true, withinMetres: 10, boundaryOverlap: true });
  assert.equal(code, 200);
  [dc] = await post(`/opportunities/${o2.id}/parcels`, { name: "Next door", claimed: AC, coordinates: "13.1003,77.6001" });
  assert.equal(dc, 201, "with 10 m the 33 m neighbour is not a duplicate");
  await post("/land-settings", { sameSurveyNumber: true, withinMetres: 100, boundaryOverlap: true });
});

test("a project made from an opportunity starts with its parcels; they are then changed in the plan, and existing plan parcels are registered", async () => {
  await post("/people", { name: "Reg Manager", account: true });
  const [, o] = await post("/opportunities", { name: "Register to project", manager: "Reg Manager", dealType: "OR" });
  const [, p] = await post(`/opportunities/${o.id}/parcels`, { name: "East block", village: "Sample village 2", claimed: 8 * AC, status: "Approved for pursuit" });
  const [, sv] = await post(`/land-parcels/${p.id}/surveys`, { number: "120", subdivision: "2", extent: 8 * AC });
  await post(`/land-parcels/${p.id}/owners`, { surveyId: sv.id, name: "East owner", extent: 8 * AC });
  await post("/opportunities", { id: o.id, status: "Approved for pursuit" });
  const [pc, made] = await post(`/opportunities/${o.id}/project`, {});
  assert.equal(pc, 201, made.error); assert.equal(made.parcels, 1);
  const [, plan] = await get(`/projects/${made.projectId}/plan?as=Reg Manager`);
  const pp = plan.parcels.find(x => x.landParcelId === p.id);
  assert.ok(pp, "the plan has the parcel, linked to the register");
  assert.equal(pp.surveys[0].number, "120/2"); assert.equal(pp.owners[0].name, "East owner");
  // Changed in the plan: the register shows it; the register refuses to change it.
  await post(`/projects/${made.projectId}/plan/parcels`, { as: "Reg Manager", id: pp.id, stage: "Term sheet" });
  const [, land] = await get(`/opportunities/${o.id}/land`);
  assert.equal(land.parcels[0].status, "Term sheet"); assert.equal(land.parcels[0].managedIn, made.projectId);
  const [rc] = await post(`/land-parcels/${p.id}/surveys`, { number: "121", extent: AC });
  assert.equal(rc, 409);
  // A project whose plan had parcels before the register: they are registered under an opportunity of the project.
  const [, old] = await post("/projects", { name: "Older project", manager: "Reg Manager", propertyIds: [] });
  await post(`/projects/${old.id}/plan/parcels`, { as: "Reg Manager", name: "Old parcel", claimed: 3 * AC });
  const [, list] = await get("/opportunities?q=Older project");
  const oo = list.items.find(x => x.projectId === old.id);
  assert.ok(oo, "an opportunity for the older project");
  const [, oland] = await get(`/opportunities/${oo.id}/land`);
  assert.equal(oland.parcels[0].name, "Old parcel"); assert.equal(oland.parcels[0].managedIn, old.id);
  const [, oplan] = await get(`/projects/${old.id}/plan?as=Reg Manager`);
  assert.equal(oplan.parcels[0].landParcelId, oland.parcels[0].id);
});
