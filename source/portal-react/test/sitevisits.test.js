// Site visits of a land, as the tracker's visit sheets keep them. The .NET API has the same rules
// (Services/SiteVisitRules.cs) — PropIntel.Api.Tests/SiteVisitRulesTests.cs.
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { matchLand, readAssign, readChange } from "../server/siteVisits.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());
const today = "2026-12-21";

test("a visit is assigned, then visited or not visited, and is not reopened", () => {
  assert.equal(readAssign({}, { today }).error, "Name the team member who visits");
  assert.ok(readAssign({ assignee: "Naresh", plannedOn: "2026-12-01" }, { today }).error, "not planned in the past");
  const { visit } = readAssign({ assignee: "Naresh", plannedOn: "2026-12-23" }, { today });
  assert.equal(visit.status, "Planned");
  assert.equal(readChange(visit, { status: "Visited" }, { today }).error, "Write what was seen on the site");
  assert.ok(readChange(visit, { status: "Visited", visitedOn: "2026-12-30", comments: "x" }, { today }).error, "not for a later date");
  assert.equal(readChange(visit, { status: "Not visited" }, { today }).error, "Say why the site was not visited");
  const { visit: missed } = readChange(visit, { status: "Not visited", reason: "Owner not available" }, { today });
  const { visit: made, changed } = readChange(missed, { status: "Visited", comments: "30 ft road, open land" }, { today });
  assert.equal(made.visitedOn, today); assert.deepEqual(changed, ["Status: Not visited → Visited"]);
  assert.ok(readChange(made, { status: "Not visited", reason: "x" }, { today }).error, "a visit made is not reopened");
  assert.equal(readChange(made, { critical: true }, { today }).error, "Say why the land is critical");
  assert.equal(readChange(made, { critical: true, criticalNote: "Road access disputed" }, { today }).visit.critical, true);
});

test("tracker rows are matched to lands by name, and by extent when names repeat", () => {
  const lands = [{ id: "A", name: "Kogilu", extentAcres: 5 }, { id: "B", name: "Bagalur", extentAcres: 11 }, { id: "C", name: "Bagalur", extentAcres: 4 }];
  assert.equal(matchLand({ land: "kogilu " }, lands).id, "A");
  assert.equal(matchLand({ land: "Bagalur", extent: "4" }, lands).id, "C");
  assert.equal(matchLand({ land: "Bagalur", extent: "7" }, lands), null);
  assert.equal(matchLand({ land: "Nowhere" }, lands), null);
});

test("through the API: assign, My Work, record a visit, and the pricing request shows it visited", async () => {
  const [, r] = await post("/pricing-desk", { land: "Visit sample land", receivedOn: "2026-12-10", landHead: "Head V" });
  let [code, v] = await post(`/opportunities/${r.opportunityId}/visits`, { assignee: "Naresh", note: "Check road access" });
  assert.equal(code, 201, v.error); assert.match(v.id, /^SV-\d{5}$/);
  const [, mine] = await get("/tasks?as=Naresh");
  const item = mine.mine.find(x => x.key === v.id);
  assert.equal(item.step, "Visit the site"); assert.equal(item.link, `/land/${r.opportunityId}/visits`);
  [code, v] = await post(`/site-visits/${v.id}`, { status: "Visited", comments: "Open land, 30 ft road" });
  assert.equal(code, 200, v.error);
  const [, list] = await get(`/opportunities/${r.opportunityId}/visits`);
  assert.equal(list.items[0].status, "Visited"); assert.ok(list.people.includes("Naresh"));
  const [, req] = await get(`/pricing-desk/${r.id}`);
  assert.equal(req.visitStatus, "Visited"); assert.equal(req.history[0].action, "Site visited");
  assert.ok(!(await get("/tasks?as=Naresh"))[1].mine.some(x => x.key === v.id), "done: off My Work");
});

test("the visit sheets import once, matched to lands; unmatched rows are reported", async () => {
  await post("/pricing-desk", { land: "Imported visit land", receivedOn: "2026-12-10", landHead: "Head I" });
  const items = [{ sheet: "21.11. Visits", row: "3", land: "Imported visit land", team: "Naresh", status: "Not visited", flag: "CRITICAL" }, { sheet: "21.11. Visits", row: "4", land: "No such land", team: "Naresh", status: "Visited" }];
  let [code, out] = await post("/site-visits/import", { items });
  assert.equal(code, 200); assert.equal(out.added, 1); assert.equal(out.unmatched.length, 1);
  [, out] = await post("/site-visits/import", { items });
  assert.equal(out.added, 0); assert.equal(out.unchanged, 1, "a row seen before is not added again");
  assert.equal((await post("/site-visits/import", { items, as: "Someone" }))[0], 403);
});
