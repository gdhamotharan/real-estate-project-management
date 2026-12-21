// The pricing desk: the tracker's turnaround rule, outcomes, the register, its history, and the workbook import.
// The .NET API has the same rules (Services/PricingRules.cs, Controllers/PricingController.cs).
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { bucketOf, deskSummary, measureRequest, outcomeOf, startOf, tatDays, ticketSize } from "../server/pricing.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());

test("turnaround: working days minus one, Sunday and holidays off, as the tracker's NETWORKDAYS.INTL", () => {
  // Monday 2 Nov 2026 to Friday 6 Nov: 5 working days, TAT 4.
  assert.equal(tatDays("2026-11-02", "2026-11-06"), 4);
  // Saturday is a working day; Sunday 8 Nov is not: Fri 6 → Mon 9 counts Fri, Sat, Mon = 3, TAT 2.
  assert.equal(tatDays("2026-11-06", "2026-11-09"), 2);
  // A holiday on Saturday 7 Nov: Fri, Mon = 2, TAT 1.
  assert.equal(tatDays("2026-11-06", "2026-11-09", ["2026-11-07"]), 1);
  assert.equal(tatDays("2026-11-06", "2026-11-06"), 0);
  assert.equal(tatDays("2026-11-09", "2026-11-06"), -1);
  assert.equal(tatDays("", "2026-11-06"), null);
});

test("ticket size is cut to two decimals, as the Nandi Hills report shows", () => {
  assert.equal(ticketSize(83944284, 5400), "8.39 Cr for 5400 sft");
  assert.equal(ticketSize(5927527, 1200), "59.27 L for 1200 sft");
  assert.equal(ticketSize(16084920, 1800), "1.60 Cr for 1800 sft");
  assert.equal(ticketSize(67384600, 6804), "6.73 Cr for 6804 sft");
  assert.equal(ticketSize(null, 1200), "");
});

test("outcome, start date and bucket follow the tracker", () => {
  assert.equal(outcomeOf("PRICING SHARED"), "Pricing shared");
  assert.equal(outcomeOf("PRICFING SHARED"), "Pricing shared");
  assert.equal(outcomeOf("Pricing verbally shared"), "Pricing shared");
  assert.equal(outcomeOf("QUERY"), "Query");
  assert.equal(outcomeOf("HOLD/DELETE"), "Hold/Delete");
  assert.equal(outcomeOf(""), "In progress");
  assert.equal(outcomeOf("OPINION SHARED"), "Others");
  // A query answered after the request and before the revert restarts the clock.
  assert.equal(startOf({ receivedOn: "2026-11-02", queryReplyOn: "2026-11-05", revertOn: "2026-11-10" }), "2026-11-05");
  assert.equal(startOf({ receivedOn: "2026-11-02", queryReplyOn: "2026-11-12", revertOn: "2026-11-10" }), "2026-11-02");
  assert.equal(bucketOf({ receivedOn: "2026-11-02", revertOn: "2026-11-10" }, 7), "5 to 7 days");
  assert.equal(bucketOf({ receivedOn: "", revertOn: "2026-11-10" }, null), "No request date");
  assert.equal(bucketOf({ receivedOn: "2026-11-02", revertOn: "" }, null), "");
  const list = [["2026-11-02", "2026-11-04", "PRICING SHARED"], ["2026-11-02", "2026-11-20", "PRICING SHARED"], ["2026-11-03", "", ""], ["2026-12-01", "2026-12-02", "QUERY"]]
    .map(([receivedOn, revertOn, recommendation]) => measureRequest({ receivedOn, revertOn, recommendation, landHead: "A", evaluator: "E" }, []));
  const s = deskSummary(list);
  assert.equal(s.received, 4);
  assert.equal(s["Pricing shared"], 2);
  assert.equal(s["In progress"], 1);
  assert.deepEqual(s.buckets, { "Up to 4 days": 1, "5 to 7 days": 0, "More than 7 days": 1 });
  assert.equal(s.withinSeven, 50);
  assert.equal(s.byMonth.length, 2);
});

test("the register: a parcel is received, assigned, priced, and its history kept", async () => {
  let [code, r] = await post("/pricing-desk", { land: "Sample Hoskote parcel", coordinates: "13.07,77.79", extentAcres: 12, roadWidth: "40 feet", dealType: "or", landHead: "Head A", receivedOn: "2026-11-02" });
  assert.equal(code, 201, r.error);
  assert.equal(r.outcome, "In progress");
  assert.equal(r.dealType, "OR");
  [code] = await post("/pricing-desk", { land: "X", coordinates: "north" });
  assert.equal(code, 400);
  [code] = await post("/pricing-desk", { id: r.id, recommendation: "PRICING SHARED" });
  assert.equal(code, 400, "shared pricing needs its price");
  [code] = await post("/pricing-desk", { id: r.id, revertOn: "2026-10-01" });
  assert.equal(code, 400, "revert before request");
  [code, r] = await post("/pricing-desk", { id: r.id, as: "Evaluator One", evaluator: "Evaluator One", visitStatus: "Visited", recommendation: "PRICING SHARED", price: 6200, revertOn: "2026-11-06" });
  assert.equal(code, 200, r.error);
  assert.equal(r.tat, 4);
  assert.equal(r.bucket, "Up to 4 days");
  const [, one] = await get(`/pricing-desk/${r.id}`);
  assert.ok(one.history.length >= 2);
  assert.equal(one.history[0].actor, "Evaluator One");
  const [, desk] = await get("/pricing-desk?from=2026-11-01&to=2026-11-30");
  assert.ok(desk.items.some(x => x.id === r.id));
  assert.equal(desk.summary["Pricing shared"] >= 1, true);
  assert.ok(desk.landHeads.includes("Head A"));
});

test("import: kept with its problems, never twice, and a row changed here is not overwritten", async () => {
  const row = { importKey: "sample land|2026-11-02", land: "Sample land", coordinates: "", location: "https://maps.app.goo.gl/x", receivedOn: "2026-11-02", revertOn: "2026-10-30", recommendation: "PRICING SHARED", price: null, priceText: "A- 5300, V- 6800", problems: ["Only a map link, not coordinates: https://maps.app.goo.gl/x"] };
  let [code] = await post("/pricing-desk/import", { as: "Someone", items: [row] });
  assert.equal(code, 403);
  let [, out] = await post("/pricing-desk/import", { items: [row, { land: "No key" }], holidays: [{ day: "2026-11-07", name: "Sample holiday" }] });
  assert.equal(out.added, 1); assert.equal(out.refused.length, 1); assert.equal(out.withProblems, 1); assert.equal(out.holidaysAdded, 1);
  [, out] = await post("/pricing-desk/import", { items: [row] });
  assert.equal(out.unchanged, 1);
  const [, desk] = await get("/pricing-desk?q=Sample land");
  const kept = desk.items.find(x => x.land === "Sample land");
  assert.ok(kept.problems.some(p => p.startsWith("Revert date before")));
  assert.ok(kept.problems.some(p => p.startsWith("Pricing shared without")));
  assert.equal(kept.bucket, "Check dates");
  await post("/pricing-desk", { id: kept.id, comments: "Checked with the land head" });
  [, out] = await post("/pricing-desk/import", { items: [{ ...row, comments: "changed in the workbook" }] });
  assert.equal(out.conflicts.length, 1);
  assert.equal(out.updated, 0);
});

test("statuses come from the organization's mapping; the source wording is kept; imports are recorded as batches", async () => {
  const [, made] = await post("/pricing-desk", { land: "Mapping sample", receivedOn: "2026-11-02", recommendation: "Pricfing shared", price: 5000, revertOn: "2026-11-03" });
  assert.equal(made.recommendation, "Pricfing shared", "the wording is kept as written");
  assert.equal(made.outcome, "Pricing shared");
  let [, st] = await get("/pricing-desk/statuses");
  assert.ok(st.items.some(i => i.text === "PRICFING SHARED" && i.status === "Pricing shared" && i.seen >= 1));
  let [code] = await post("/pricing-desk/statuses", { as: "Someone", items: [] });
  assert.equal(code, 403);
  [code] = await post("/pricing-desk/statuses", { items: [{ text: "Opinion shared", status: "Nonsense" }] });
  assert.equal(code, 400);
  [code] = await post("/pricing-desk/statuses", { items: [...st.items.filter(i => i.mapped).map(i => ({ text: i.text, status: i.status })), { text: "Opinion shared", status: "Pricing shared" }] });
  assert.equal(code, 200);
  const [, op] = await post("/pricing-desk", { land: "Opinion sample", receivedOn: "2026-11-02", recommendation: "OPINION SHARED", price: 4000 });
  assert.equal(op.outcome, "Pricing shared", "the administrator's mapping decides");
  [, st] = await get("/pricing-desk/statuses");
  assert.ok(st.changedAt);
  const [, batches] = await get("/pricing-desk/imports");
  assert.ok(batches.items.length >= 1 && batches.items[0].id.startsWith("IMP-") && "added" in batches.items[0]);
});

test("the land assessment report: competitors, ticket size, resale, photos once, and issued versions that do not change", async () => {
  const [, c1] = await post("/competitors", { name: "Report Villas", developer: "Dev A", microMarket: "Report market", type: "Villa", location: "13.29,77.712", totalUnits: 29, landAcres: 4, startOn: "2026-08-01" });
  await post(`/competitors/${c1.id}/surveys`, { on: "2026-11-15", launchedUnits: 29, soldUnits: 5, enquiredSize: 5400, quotedPrice: 14000, negotiatedPrice: 13750, variableCharges: 2548800, fixedCharges: 1100000, parking: 2000000, gstPercent: 5, gstAmount: 4045484, stage: "Structure" });
  const [, c2] = await post("/competitors", { name: "Far Plots", microMarket: "Elsewhere", type: "Plot", location: "12.5,77.0" });
  const [, r] = await post("/pricing-desk", { land: "Report sample land", coordinates: "13.278638,77.711768", extentAcres: 30, roadWidth: "80 feet", dealType: "OR", receivedOn: "2026-11-10" });
  let [, rep] = await get(`/pricing-desk/${r.id}/report`);
  assert.ok(rep.candidates.some(c => c.id === c1.id), "a competitor within 15 km is offered");
  assert.ok(!rep.candidates.some(c => c.id === c2.id), "one far away is not");
  let [code] = await post(`/pricing-desk/${r.id}/report/issue`, {});
  assert.equal(code, 400, "no report without competitors");
  [code] = await post(`/pricing-desk/${r.id}/report`, { competitorIds: ["CMP-9999"] });
  assert.equal(code, 400);
  [code] = await post(`/pricing-desk/${r.id}/report`, { competitorIds: [c1.id], resale: [{ project: "Sample Sanctuary", portal: "Magic Bricks", low: 26000, high: 32000 }] });
  assert.equal(code, 200);
  [, rep] = await get(`/pricing-desk/${r.id}/report`);
  const row = rep.preview.competitors[0];
  assert.equal(row.n, 1); assert.equal(row.negotiatedPrice, 13750);
  assert.equal(row.allIn, 83944284, "the Nandi report's figure for this project");
  assert.equal(row.allInPerSqft, 15545);
  assert.equal(row.ticket, "8.39 Cr for 5400 sft");
  assert.ok(row.distanceKm > 1 && row.distanceKm < 1.5);
  // A photo: JPEG bytes, kept once.
  const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from("sample photo bytes")]);
  const send = async () => { const f = new FormData(); f.append("label", "Access road"); f.append("file", new Blob([jpeg], { type: "image/jpeg" }), "a.jpg"); const x = await fetch(`${base()}/pricing-desk/${r.id}/photos`, { method: "POST", headers: { "X-PropIntel": "upload" }, body: f }); return [x.status, await x.json()]; };
  const [pc, photo] = await send();
  assert.equal(pc, 201, photo.error);
  assert.equal((await send())[0], 409, "the same photo twice is refused");
  const got = await fetch(`${base()}/pricing-desk/photos/${photo.id}`);
  assert.equal(Buffer.from(await got.arrayBuffer()).equals(jpeg), true);
  // Issued, then the data changes: version 1 stays as it was.
  const [ic, issued] = await post(`/pricing-desk/${r.id}/report/issue`, {});
  assert.equal(ic, 201); assert.equal(issued.version, 1);
  await post(`/competitors/${c1.id}/surveys`, { on: "2026-12-01", launchedUnits: 29, soldUnits: 9, enquiredSize: 5400, quotedPrice: 15000, negotiatedPrice: 14500, gstPercent: 5 });
  const [, v1] = await get(`/pricing-desk/${r.id}/reports/1`);
  assert.equal(v1.data.competitors[0].negotiatedPrice, 13750);
  assert.equal(v1.data.photos[0].label, "Access road");
  [, rep] = await get(`/pricing-desk/${r.id}/report`);
  assert.equal(rep.preview.competitors[0].negotiatedPrice, 14500, "the preview follows the latest survey");
  assert.equal(rep.versions.length, 1);
});

test("on the SQLite store too: a site photo of a request is kept and read back", async () => {
  const { sqliteStore } = await import("../server/store/sqlite.js");
  const { mkdtempSync } = await import("node:fs"), { tmpdir } = await import("node:os"), { join } = await import("node:path");
  const app = createApp({ store: sqliteStore(join(mkdtempSync(join(tmpdir(), "pricing-")), "t.db")) }).listen(0, "127.0.0.1");
  await new Promise(r => app.once("listening", r));
  try {
    const b = `http://127.0.0.1:${app.address().port}/api`;
    const r = await (await fetch(`${b}/pricing-desk`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ land: "SQLite sample", receivedOn: "2026-11-02" }) })).json();
    const jpeg = Buffer.concat([Buffer.from([0xff, 0xd8, 0xff, 0xe0]), Buffer.from("sqlite photo")]), f = new FormData();
    f.append("label", "Elevation"); f.append("file", new Blob([jpeg], { type: "image/jpeg" }), "e.jpg");
    const sent = await fetch(`${b}/pricing-desk/${r.id}/photos`, { method: "POST", headers: { "X-PropIntel": "upload" }, body: f });
    assert.equal(sent.status, 201);
    const photo = await sent.json(), back = await fetch(`${b}/pricing-desk/photos/${photo.id}`);
    assert.equal(Buffer.from(await back.arrayBuffer()).equals(jpeg), true);
  } finally { app.close(); }
});
