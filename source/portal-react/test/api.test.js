import { year } from "../server/clock.js";
import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { tabs } from "../server/data.js";

let server, base;
before(async () => {
  server = createApp().listen(0, "127.0.0.1");
  await new Promise(r => server.once("listening", r));
  base = `http://127.0.0.1:${server.address().port}/api`;
});
after(() => server.close());

const get = async path => { const r = await fetch(base + path); return [r.status, await r.json()]; };
const post = async (path, body) => {
  const r = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body });
  return [r.status, await r.json()];
};

test("every list endpoint answers", async () => {
  for (const path of ["/dashboard", "/properties", "/requests", "/tasks", "/partners", "/reports", "/report-center", "/service-types", "/admin"])
    assert.equal((await get(path))[0], 200, path);
});

test("search and status filter", async () => {
  assert.equal((await get("/properties?q=lakeview"))[1].items.length, 1);
  assert.equal((await get("/properties?status=Completed"))[1].items.length, 0);
  assert.equal((await get("/properties?status=Not%20in%20a%20project"))[1].items.length, 4, "nobody has begun work on them");
});

test("every workspace tab answers for every property", async () => {
  const [, { items }] = await get("/properties");
  for (const p of items)
    for (const tab of Object.keys(tabs)) assert.equal((await get(`/properties/${p.id}/${tab}`))[0], 200, `${p.id}/${tab}`);
});

test("unknown property or section is 404", async () => {
  assert.equal((await get("/properties/NOPE"))[0], 404);
  assert.equal((await get("/properties/PROP-2026-00245/constructor"))[0], 404);
});

test("document service requests are validated and show up on the property", async () => {
  assert.equal((await post("/service-requests", JSON.stringify({ propertyId: "PROP-2026-00245", service: "Anything" })))[0], 400);
  const [code, r] = await post("/service-requests", JSON.stringify({ propertyId: "PROP-2026-00245", service: "Partition deed" }));
  assert.equal(code, 201);
  assert.equal(r.id, `DOC-${year()}-0019`);
  const [, tab] = await get("/properties/PROP-2026-00245/reports-services");
  assert.equal(tab.requests[0].id, r.id);
  assert.equal(tab.stats[2][1], 3);
});

test("register a property, then raise a request for it", async () => {
  assert.equal((await post("/properties", "{}"))[0], 400);
  assert.equal((await post("/properties", "{bad"))[0], 400);
  const [code, p] = await post("/properties", JSON.stringify({ name: "Test", type: "Residential", address: "A", owner: "B", survey: "1/1" }));
  assert.equal(code, 201);
  assert.equal(p.id, `PROP-${year()}-00246`);
  assert.equal((await get(`/properties/${p.id}/documents`))[1].empty, true);
  assert.equal((await post("/requests", JSON.stringify({ propertyId: p.id, service: "Property valuation" })))[1].id, "REQ-0087");
});

test("field app: save a visit, then sync it", async () => {
  const job = async () => (await get("/field-app"))[1].jobs.find(j => j.id === "PROP-2026-00244");
  assert.equal((await job()).state, "Not visited");
  assert.equal((await post("/field-app/visits", JSON.stringify({ propertyId: "PROP-2026-00244" })))[0], 400);
  const visit = { propertyId: "PROP-2026-00244", stage: "Completed", occupancy: "Tenant", boundary: "Yes", photos: ["Front", "Nonsense"] };
  assert.equal((await post("/field-app/visits", JSON.stringify(visit)))[0], 201);
  assert.equal((await job()).state, "Saved, not synced");
  assert.deepEqual((await job()).visit.photos, ["Front"]);
  assert.equal((await post("/field-app/sync", "{}"))[0], 200);
  assert.equal((await job()).state, "Synced");
});
