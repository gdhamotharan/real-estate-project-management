// The land page (step 2): pricing queries kept as a history, and the parcels a pricing request covered.
// The .NET API has the same rules (PricingRules.RaiseQuery/AnswerQuery, PricingController) — PropIntel.Api.Tests/LandPageRulesTests.cs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { answerQuery, measureRequest, raiseQuery } from "../server/pricing.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());
const AC = 43560;

test("a query is raised and answered as the tracker records it, and turnaround starts again from the answer", () => {
  const r = { id: "PRQ-1", land: "L", receivedOn: "2026-11-02", recommendation: "", revertOn: "", queryReplyOn: "" };
  assert.equal(raiseQuery(r, { question: "", by: "A", on: "2026-11-03" }).error, "Write the question");
  assert.ok(raiseQuery(r, { question: "Q", by: "A", on: "2026-11-01" }).error, "not before the request");
  const { request: q1 } = raiseQuery(r, { question: "Which survey numbers?", by: "Analyst", on: "2026-11-04" });
  assert.equal(q1.recommendation, "QUERY"); assert.equal(q1.revertOn, "2026-11-04");
  assert.equal(measureRequest(q1, []).outcome, "Query");
  assert.ok(raiseQuery(q1, { question: "Another", by: "A", on: "2026-11-05" }).error, "one open query at a time");
  assert.ok(answerQuery(q1, { answer: "45/2", by: "Head", on: "2026-11-03" }).error, "not before the query");
  const { request: a1 } = answerQuery(q1, { answer: "45/2 and 46", by: "Head", on: "2026-11-06" });
  assert.equal(a1.queryReplyOn, "2026-11-06"); assert.equal(a1.recommendation, "");
  assert.equal(measureRequest(a1, []).outcome, "In progress");
  // Pricing shared later: turnaround counts from the answer, as the tracker's formula does.
  const shared = measureRequest({ ...a1, recommendation: "PRICING SHARED", price: 4500, revertOn: "2026-11-10" }, []);
  assert.equal(shared.startOn, "2026-11-06");
  assert.equal(shared.tat, 3, "6 Nov to 10 Nov 2026, Sunday 8 Nov off, minus one");
  assert.ok(answerQuery(a1, { answer: "x", by: "H", on: "2026-11-07" }).error, "nothing waiting");
  const { request: q2 } = raiseQuery(a1, { question: "Road width?", by: "Analyst", on: "2026-11-07" });
  assert.deepEqual(q2.queries.map(x => x.n), [1, 2], "both queries kept");
});

test("the routes keep the queries, name the parcels, and show each parcel's pricing", async () => {
  const [, r] = await post("/pricing-desk", { land: "Land page sample", receivedOn: "2026-11-02", landHead: "Head P" });
  let [code, out] = await post(`/pricing-desk/${r.id}/queries`, { question: "Share the survey numbers" });
  assert.equal(code, 201); assert.equal(out.outcome, "Query");
  [code] = await post(`/pricing-desk/${r.id}/queries`, { question: "Second" });
  assert.equal(code, 400);
  [code, out] = await post(`/pricing-desk/${r.id}/queries/answer`, { answer: "Sy. No. 12 and 13" });
  assert.equal(code, 200); assert.equal(out.outcome, "In progress");
  const [, one] = await get(`/pricing-desk/${r.id}`);
  assert.equal(one.queries.length, 1); assert.equal(one.queries[0].answer, "Sy. No. 12 and 13");
  assert.deepEqual(one.history.slice(0, 2).map(h => h.action), ["Query answered", "Query raised"]);

  const [, a] = await post(`/opportunities/${r.opportunityId}/parcels`, { name: "Land page north", village: "LP village", claimed: 2 * AC });
  const [, other] = await post("/opportunities", { name: "Land page other" });
  const [, c] = await post(`/opportunities/${other.id}/parcels`, { name: "Elsewhere", village: "Far LP village", claimed: AC, coordinates: "12.21,77.21" });
  assert.equal((await post(`/pricing-desk/${r.id}/parcels`, { parcelIds: [c.id] }))[0], 400, "a parcel of another land is refused");
  [code, out] = await post(`/pricing-desk/${r.id}/parcels`, { parcelIds: [a.id] });
  assert.equal(code, 200); assert.deepEqual(out.parcelIds, [a.id]);
  const [, land] = await get(`/opportunities/${r.opportunityId}/land`);
  assert.deepEqual(land.parcels.find(p => p.id === a.id).pricing.map(x => x.id), [r.id]);
});

test("a survey-number record names the parcel of the land it belongs to", async () => {
  const [, o] = await post("/opportunities", { name: "Survey record land" });
  const [, parcel] = await post(`/opportunities/${o.id}/parcels`, { name: "Record block", village: "Record village", claimed: AC, coordinates: "12.61,77.61" });
  const [, list] = await get("/land-parcels");
  assert.ok(list.items.some(x => x.id === parcel.id && x.opportunity === "Survey record land"));
  const record = { name: "Field by the lake", type: "Agricultural land", address: "Record village", owner: "R. Owner", survey: "45", subdivision: "2", area: "2 ac 10 gunta" };
  let [code, out] = await post("/properties", { ...record, parcelId: "LP-99999" });
  assert.equal(code, 400, "an unknown parcel is refused");
  [code, out] = await post("/properties", { ...record, parcelId: parcel.id });
  assert.equal(code, 201); assert.equal(out.parcelId, parcel.id);
  const [, again] = await get(`/properties/${out.id}`);
  assert.equal(again.parcelId, parcel.id);
});

test("a project and its land are one record: the project names its land in the list, on its page and in its plan", async () => {
  await post("/people", { name: "Unify Manager", account: true });
  const [, o] = await post("/opportunities", { name: "Unified land", manager: "Unify Manager" });
  const [, up] = await post(`/opportunities/${o.id}/parcels`, { name: "Unified block", claimed: 43560 });
  await post(`/land-parcels/${up.id}/surveys`, { number: "77", extent: 43560 });
  await post("/opportunities", { id: o.id, status: "Acquired" });
  const [pc, made] = await post(`/opportunities/${o.id}/project`, {});
  assert.equal(pc, 201, made.error);
  const mine = { id: o.id, name: "Unified land" };
  assert.deepEqual((await get(`/projects/${made.projectId}`))[1].opportunity, mine);
  assert.deepEqual((await get("/projects"))[1].items.find(p => p.id === made.projectId).opportunity, mine);
  assert.deepEqual((await get(`/projects/${made.projectId}/plan`))[1].project.opportunity, mine);
});

test("landowners are listed once with what they hold, without contact details; partners are the land kinds", async () => {
  const [, o] = await post("/opportunities", { name: "Owner list land" });
  const [, parcel] = await post(`/opportunities/${o.id}/parcels`, { name: "Owner block", village: "Owner village", claimed: 2 * AC, coordinates: "12.41,77.41" });
  const [, s1] = await post(`/land-parcels/${parcel.id}/surveys`, { number: "301", subdivision: "1", extent: AC });
  const [, s2] = await post(`/land-parcels/${parcel.id}/surveys`, { number: "302", extent: AC });
  const [, w] = await post(`/land-parcels/${parcel.id}/owners`, { surveyId: s1.id, name: "Listed Owner", relation: "S/o K", contact: "98450 11111", extent: AC });
  await post(`/land-parcels/${parcel.id}/owners`, { surveyId: s2.id, ownerId: w.ownerId, extent: AC / 2 });
  const [code, list] = await get("/land-owners");
  assert.equal(code, 200);
  const row = list.items.find(x => x.id === w.ownerId);
  assert.deepEqual(row.lands, [{ id: o.id, name: "Owner list land" }]);
  assert.deepEqual(row.surveys, ["301/1", "302"]);
  assert.equal(row.extent, AC * 1.5);
  assert.ok(!JSON.stringify(list).includes("98450"), "contact details are not in the list");
  const [, partners] = await get("/partners");
  assert.deepEqual(partners.segments, ["Broker", "Advocate", "Surveyor", "Liaison agent", "Bank", "Other"]);
  assert.equal((await post("/partners", { name: "Old kind firm", segment: "Customer" }))[0], 400, "an old kind is not offered for a new one");
  const [pc, made] = await post("/partners", { name: "Sample Land Brokers", segment: "Broker" });
  assert.equal(pc, 201, made.error);
});
