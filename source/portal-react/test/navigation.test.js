// Navigation (docs/NAVIGATION-ARCHITECTURE.md): one search over land records, and pricing requests in My Work.
// The .NET API has the same rules (Services/SearchRules.cs, PricingRules.WorkStep) — PropIntel.Api.Tests/NavigationRulesTests.cs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { matches, searchAll } from "../server/search.js";
import { pricingWork } from "../server/pricing.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());

test("search matches every word, and survey numbers as written", () => {
  assert.ok(matches("Hoskote East land", "east hoskote"));
  assert.ok(!matches("Hoskote East land", "hoskote west"));
  assert.ok(matches("45/2 sy Hoskote", "45 / 2"));
  assert.ok(!matches("anything", " "));
  const r = searchAll({
    opportunities: [{ id: "OPP-00001", name: "Sample Land", village: "Hoskote" }],
    parcels: [{ id: "LP-00001", opportunityId: "OPP-00001", name: "Block A", village: "Hoskote", surveys: [{ id: "S1", number: "45", subdivision: "2", owners: [{ ownerId: "LO-00001", name: "R. Gowda", relation: "S/o K", contact: "98450 00000" }] }], owners: [] }],
  }, "45/2");
  assert.deepEqual(r.groups.map(g => g.type), ["Survey number"]);
  assert.equal(r.groups[0].items[0].link, "/land/OPP-00001/land");
  assert.equal(searchAll({}, "a").total, 0, "one letter finds nothing");
  // An owner is found by name; the contact is restricted and is neither searched nor shown.
  const w = searchAll({ parcels: [{ id: "LP-1", opportunityId: "OPP-1", name: "P", surveys: [{ id: "S", number: "1", owners: [{ ownerId: "LO-1", name: "R. Gowda", contact: "98450 00000" }] }] }] }, "gowda");
  assert.equal(w.groups[0].type, "Landowner");
  assert.ok(!JSON.stringify(w).includes("98450"));
  assert.equal(searchAll({ parcels: [{ id: "LP-1", opportunityId: "OPP-1", name: "P", surveys: [{ id: "S", number: "1", owners: [{ ownerId: "LO-1", name: "R", contact: "98450 00000" }] }] }] }, "98450").total, 0);
});

test("the search route finds a new opportunity and its pricing request", async () => {
  const [, r] = await post("/pricing-desk", { land: "Navigation sample land", location: "Devanahalli", receivedOn: "2026-11-02", landHead: "Head N" });
  const [status, found] = await get(`/search?q=${encodeURIComponent("navigation sample")}`);
  assert.equal(status, 200);
  const types = found.groups.map(g => g.type);
  assert.ok(types.includes("Land opportunity") && types.includes("Pricing request"));
  assert.equal(found.groups.find(g => g.type === "Pricing request").items[0].link, `/land/pricing?request=${r.id}`);
});

test("My Work holds the pricing requests waiting for a person", async () => {
  const rows = [
    { id: "PRQ-1", land: "A", outcome: "In progress", evaluator: "Priya", landHead: "Head" },
    { id: "PRQ-2", land: "B", outcome: "Query", evaluator: "Priya", landHead: "Head" },
    { id: "PRQ-3", land: "C", outcome: "Pricing shared", evaluator: "Priya", landHead: "Head" },
  ];
  assert.deepEqual(pricingWork(rows, " priya ").map(r => [r.key, r.step]), [["PRQ-1", "Record the pricing"]]);
  assert.deepEqual(pricingWork(rows, "Head").map(r => [r.key, r.step]), [["PRQ-2", "Answer the query"]]);
  assert.deepEqual(pricingWork(rows, ""), []);

  const [, r] = await post("/pricing-desk", { land: "Work sample", receivedOn: "2026-11-02", landHead: "Head W", evaluator: "Evaluator W" });
  const [, mine] = await get(`/tasks?as=${encodeURIComponent("Evaluator W")}`);
  const item = mine.mine.find(x => x.key === r.id);
  assert.equal(item?.step, "Record the pricing");
  assert.equal(item.link, `/land/pricing?request=${r.id}`);
  // Once the pricing is shared it leaves the list.
  await post("/pricing-desk", { id: r.id, recommendation: "PRICING SHARED", price: 4500, revertOn: "2026-11-05" });
  const [, after] = await get(`/tasks?as=${encodeURIComponent("Evaluator W")}`);
  assert.ok(!after.mine.some(x => x.key === r.id));
});
