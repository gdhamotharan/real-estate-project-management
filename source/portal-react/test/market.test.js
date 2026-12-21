// Competing projects, their dated surveys, the figures worked out from them, the workbook import, and the price
// recommended for each parcel. The .NET API has the same rules (Controllers/MarketController.cs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { measure } from "../server/market.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());

test("a survey's figures are worked out, not typed", () => {
  const c = { landAcres: 10, totalUnits: 200, startOn: "2026-01-01" };
  const m = measure(c, { on: "2026-11-01", launchedUnits: 100, soldUnits: 40, enquiredSize: 1000, quotedPrice: 8000, negotiatedPrice: 7600, variableCharges: 100000, fixedCharges: 50000, parking: 300000, gstPercent: 5 });
  assert.equal(m.soldPercent, 40);
  assert.equal(m.density, 20);
  assert.equal(m.baseCost, 7600000);
  // GST on base, variable charges and the car park; none on fixed charges.
  assert.equal(m.gst, Math.round(0.05 * (7600000 + 100000 + 300000)));
  assert.equal(m.allIn, 7600000 + 100000 + 50000 + 300000 + m.gst);
  assert.equal(m.allInPerSqft, Math.round(m.allIn / 1000));
  assert.equal(m.discount, 5);
  assert.ok(m.monthlySales > 3.9 && m.monthlySales < 4.1);
});

test("competitors: no duplicates, surveys checked and kept once, found by place", async () => {
  let [code, c] = await post("/competitors", { as: "Pia", name: "Lake View Villas", developer: "Acme", microMarket: "Hoskote", type: "Villa", location: "13.07,77.79", totalUnits: 120, landAcres: 15, startOn: "2025-06-01" });
  assert.equal(code, 201, c.error);
  [code] = await post("/competitors", { name: "lake view villas", microMarket: "hoskote" });
  assert.equal(code, 409);
  [code] = await post("/competitors", { name: "X", location: "north" });
  assert.equal(code, 400);
  for (const [body, why] of [[{ soldUnits: 10, launchedUnits: 5 }, "more sold than launched"], [{ quotedPrice: 7000, negotiatedPrice: 7500 }, "negotiated above quoted"], [{ note: "nothing" }, "no figures"], [{ quotedPrice: 7000, gstPercent: 40 }, "GST"], [{ quotedPrice: 7000, on: "2999-01-01" }, "future"]]) {
    const [bad] = await post(`/competitors/${c.id}/surveys`, { as: "Sur", ...body });
    assert.equal(bad, 400, why);
  }
  const survey = { as: "Sur", key: "phone-1", on: "2026-12-01", source: "Site visit", stage: "Structure", launchedUnits: 60, soldUnits: 30, enquiredSize: 2400, quotedPrice: 9000, negotiatedPrice: 8600, gstPercent: 5 };
  [code, c] = await post(`/competitors/${c.id}/surveys`, survey);
  assert.equal(code, 201, c.error);
  [code, c] = await post(`/competitors/${c.id}/surveys`, survey);
  assert.equal(code, 200);
  assert.equal(c.surveys.length, 1);
  assert.equal(c.latest.soldPercent, 50);
  assert.equal(c.latest.by, "Sur");
  let [, list] = await get("/competitors?near=13.08,77.80&radius=5");
  assert.ok(list.items.some(x => x.id === c.id && x.distanceKm < 5));
  [, list] = await get("/competitors?near=12.90,77.50&radius=5");
  assert.ok(!list.items.some(x => x.id === c.id));
  // A field visit gives a location only to a project that has none.
  await post("/competitors", { as: "Sur", id: c.id, location: "12.0,77.0", onlyIfMissing: true });
  [, c] = await get(`/competitors/${c.id}`);
  assert.equal(c.location, "13.07,77.79");
  [, list] = await get("/competitors?market=Hoskote");
  assert.ok(list.markets.includes("Hoskote") && list.items.length >= 1);
});

test("import: administrator only, merged by name and micro-market, a survey never twice", async () => {
  const items = [{ name: "Import Towers", microMarket: "Whitefield", type: "Apartment", totalUnits: 300, surveys: [{ on: "2026-10-01", quotedPrice: 7200, soldUnits: 100 }] }, { name: "", microMarket: "Whitefield" }];
  let [code] = await post("/competitors/import", { as: "Pia", items });
  assert.equal(code, 403);
  let [, out] = await post("/competitors/import", { items });
  assert.equal(out.added, 1); assert.equal(out.surveys, 1); assert.equal(out.skipped.length, 1);
  [, out] = await post("/competitors/import", { items: [items[0], { ...items[0], surveys: [{ on: "2026-11-01", quotedPrice: 7400, soldUnits: 140 }] }] });
  assert.equal(out.added, 0); assert.equal(out.surveys, 1);
  const [, list] = await get("/competitors?q=Import Towers");
  assert.equal(list.items.length, 1);
  assert.equal(list.items[0].surveys.length, 2);
  assert.equal(list.items[0].latest.quotedPrice, 7400);
  assert.equal(list.items[0].latest.source, "Imported");
});

test("a parcel's recommended price keeps every revision and its basis", async () => {
  for (const name of ["Pm"]) await post("/people", { name, account: true });
  const [, p] = await post("/projects", { name: "Priced land", manager: "Pm", propertyIds: [] });
  const [, made] = await post(`/projects/${p.id}/plan/parcels`, { as: "Pm", name: "North", claimed: 43560 * 5 });
  const at = `/projects/${p.id}/plan/parcels/${made.made}/pricing`;
  let [code, r] = await post(at, { as: "Pm", product: "Villa", price: 9000 });
  assert.equal(code, 400, "a price needs its basis");
  [code, r] = await post(at, { as: "Pm", product: "Castle", price: 9000, basis: "x" });
  assert.equal(code, 400);
  [code, r] = await post(at, { as: "Pm", product: "Villa", price: 9000, basis: "Villas within 10 km", competitors: ["CMP-0001"] });
  assert.equal(code, 200, r.error);
  [code, r] = await post(at, { as: "Pm", product: "Villa", price: 9400, basis: "Road widened" });
  const [, v] = await get(`/projects/${p.id}/plan?as=Pm`);
  const pricing = v.parcels.find(x => x.id === made.made).pricing;
  assert.equal(pricing.length, 2);
  assert.equal(pricing[1].revises, pricing[0].id);
  assert.deepEqual(pricing[0].competitors, ["CMP-0001"]);
});

test("the competition report comes as an Excel file in the team's workbook layout", async () => {
  const r = await fetch(`${base()}/competitors/report.xlsx?market=Hoskote`);
  assert.equal(r.status, 200);
  assert.match(r.headers.get("content-type"), /spreadsheetml/);
  const bytes = Buffer.from(await r.arrayBuffer());
  assert.equal(bytes.subarray(0, 2).toString(), "PK");
  const none = await fetch(`${base()}/competitors/report.xlsx?market=Nowhere`);
  assert.equal(none.status, 404);
  const [, one] = await get("/competitors/report.xlsx".replace("report.xlsx", "CMP-0001"));
  assert.ok(one.id, "a competitor by id still answers");
});

test("an entered GST amount is used, the rate only estimates; a re-import fills the amount without a second survey", async () => {
  const [, c] = await post("/competitors", { name: "GST sample", microMarket: "GST market", type: "Plot" });
  const [, a] = await post(`/competitors/${c.id}/surveys`, { on: "2026-11-01", enquiredSize: 6000, quotedPrice: 3799, negotiatedPrice: 3599, variableCharges: 972000, fixedCharges: 325000, gstAmount: 233460 });
  assert.equal(a.latest.gst, 233460);
  assert.equal(a.latest.gstEntered, true);
  assert.equal(a.latest.allIn, 21594000 + 972000 + 325000 + 233460, "the Nandi report's AMT Kadamba figure");
  const items = [{ name: "GST import", microMarket: "GST market", type: "Plot", surveys: [{ on: "2026-11-01", quotedPrice: 5000, soldUnits: 3 }] }];
  await post("/competitors/import", { items });
  const [, out] = await post("/competitors/import", { items: [{ ...items[0], surveys: [{ ...items[0].surveys[0], gstAmount: 1234 }] }] });
  assert.equal(out.surveys, 0); assert.equal(out.filled, 1);
  const [, list] = await get("/competitors?q=GST import");
  assert.equal(list.items[0].surveys.length, 1);
  assert.equal(list.items[0].surveys[0].gstAmount, 1234);
});
