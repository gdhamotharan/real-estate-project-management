// Land opportunities (review §1): every pricing request belongs to one; several evaluations, brokers, history,
// possible duplicates shown but never refused, and a project made only once the opportunity is approved for pursuit.
// The .NET API has the same rules (Controllers/OpportunitiesController.cs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { duplicatesOf, readOpportunity } from "../server/opportunities.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());

test("opportunity fields are checked; duplicates are found by name and village or by distance", () => {
  assert.equal(readOpportunity({ name: "" }).error, "Name the land");
  assert.ok(readOpportunity({ name: "X", pinCode: "5601" }).error);
  assert.ok(readOpportunity({ name: "X", status: "Bought" }).error);
  const { opportunity } = readOpportunity({ name: "Sample Land", village: "Hoskote", coordinates: "13.07, 77.79", dealType: "or / jv" });
  assert.equal(opportunity.coordinates, "13.07,77.79"); assert.equal(opportunity.dealType, "OR/JV"); assert.equal(opportunity.status, "Lead");
  const d = duplicatesOf({ ...opportunity, id: "A" }, [{ id: "B", name: "sample-land", village: "HOSKOTE", coordinates: "" }, { id: "C", name: "Other", village: "", coordinates: "13.0705,77.7905" }, { id: "D", name: "Far", village: "", coordinates: "13.2,77.9" }]);
  assert.deepEqual(d.map(x => x.id), ["B", "C"]);
});

test("every pricing request belongs to an opportunity; a second evaluation joins the same one", async () => {
  const [, r1] = await post("/pricing-desk", { land: "Opportunity sample", coordinates: "13.30,77.70", receivedOn: "2026-11-02", landHead: "Head B" });
  assert.ok(r1.opportunityId?.startsWith("OPP-"), "a new request gets its opportunity");
  const [, o] = await get(`/opportunities/${r1.opportunityId}`);
  assert.equal(o.opportunity.name, "Opportunity sample"); assert.equal(o.opportunity.status, "Pricing"); assert.equal(o.evaluations.length, 1);
  let [code] = await post("/pricing-desk", { land: "Second look", opportunityId: "OPP-99999" });
  assert.equal(code, 400);
  const oid = o.opportunity.id;
  const [, r2] = await post("/pricing-desk", { land: "Opportunity sample (revisit)", opportunityId: oid, receivedOn: "2026-12-01" });
  assert.equal(r2.opportunityId, oid);
  const [, again] = await get(`/opportunities/${oid}`);
  assert.equal(again.evaluations.length, 2);
  const [, list] = await get("/opportunities?q=Opportunity sample");
  assert.equal(list.items.find(x => x.id === oid).evaluations, 2);
});

test("an opportunity is changed with history, gets brokers, and becomes a project only when approved for pursuit", async () => {
  await post("/people", { name: "Opp Manager", account: true });
  let [code, o] = await post("/opportunities", { name: "Sample 30-acre land", village: "Sample village", coordinates: "13.40,77.60", extentAcres: 30, dealType: "OR", manager: "Opp Manager" });
  assert.equal(code, 201);
  const [, dup] = await post("/opportunities", { name: "Sample 30 acre land", village: "Sample Village" });
  assert.ok(dup.duplicates.some(x => x.id === o.id), "a possible duplicate is shown, not refused");
  [code] = await post(`/opportunities/${o.id}/project`, {});
  assert.equal(code, 409, "not yet approved for pursuit");
  let refused;
  [code, refused] = await post("/opportunities", { id: o.id, status: "Approved for pursuit" });
  assert.equal(code, 400, "no survey numbers on record yet");
  assert.match(refused.error, /survey numbers/);
  const [, parcel] = await post(`/opportunities/${o.id}/parcels`, { name: "Main block", claimed: 30 * 43560 });
  await post(`/land-parcels/${parcel.id}/surveys`, { number: "12", extent: 30 * 43560 });
  [code] = await post("/opportunities", { id: o.id, status: "Approved for pursuit" });
  assert.equal(code, 200);
  [code] = await post(`/opportunities/${o.id}/brokers`, { name: "Sample Broker", firm: "Sample Realty", terms: "1% on registration" });
  assert.equal(code, 201);
  [code] = await post(`/opportunities/${o.id}/project`, { as: "Opp Manager" });
  assert.equal(code, 403, "only an administrator makes a project");
  const [pc, made] = await post(`/opportunities/${o.id}/project`, {});
  assert.equal(pc, 201, made.error);
  [code] = await post(`/opportunities/${o.id}/project`, {});
  assert.equal(code, 409, "only once");
  const [, full] = await get(`/opportunities/${o.id}`);
  assert.equal(full.project.id, made.projectId);
  assert.equal(full.brokers[0].name, "Sample Broker");
  assert.deepEqual(full.history.map(h => h.action).slice(0, 3), ["Project made", "Broker added", "Status: Lead → Approved for pursuit"]);
  const [, p] = await get(`/projects/${made.projectId}`);
  assert.equal(p.name, "Acquisition of Sample 30-acre land");
});

test("the dashboard counts each land once at its stage, in acres, and says how many have no extent", async () => {
  const { landByStage } = await import("../server/opportunities.js");
  const d = landByStage([{ status: "Lead", extentAcres: 10 }, { status: "Lead", extentAcres: 2.5 }, { status: "Pricing", extentAcres: null }, { status: "Acquired", extentAcres: 30 }]);
  assert.deepEqual(d.stages.find(x => x.status === "Lead"), { status: "Lead", lands: 2, acres: 12.5, withoutExtent: 0 });
  assert.equal(d.stages.find(x => x.status === "Pricing").withoutExtent, 1);
  assert.equal(d.lands, 4); assert.equal(d.acres, 42.5); assert.equal(d.withoutExtent, 1);
  const [code, board] = await get("/dashboard");
  assert.equal(code, 200);
  assert.equal(board.land.lands, board.land.stages.reduce((n, x) => n + x.lands, 0), "every land is in exactly one stage");
});

test("a price for land with no survey numbers on record is indicative, and counted on the dashboard", async () => {
  const [, r] = await post("/pricing-desk", { land: "Indicative sample land", receivedOn: "2026-11-03", landHead: "Head I" });
  let [, one] = await get(`/pricing-desk/${r.id}`);
  assert.equal(one.indicative, true); assert.equal(one.surveys, 0);
  let [, desk] = await get("/pricing-desk?surveys=none");
  assert.ok(desk.items.some(x => x.id === r.id), "listed among those without survey numbers");
  assert.ok(desk.summary.withoutSurveys >= 1);
  const [, parcel] = await post(`/opportunities/${one.opportunityId}/parcels`, { name: "Block I", claimed: 43560 });
  await post(`/land-parcels/${parcel.id}/surveys`, { number: "9", extent: 43560 });
  [, one] = await get(`/pricing-desk/${r.id}`);
  assert.equal(one.indicative, false); assert.equal(one.surveys, 1);
  [, desk] = await get("/pricing-desk?surveys=none");
  assert.ok(!desk.items.some(x => x.id === r.id));
  const [, land] = await get(`/opportunities/${one.opportunityId}`);
  assert.equal(land.evaluations[0].indicative, false);
});
