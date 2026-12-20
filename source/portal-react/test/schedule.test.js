import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { today } from "../server/clock.js";
import { workDates } from "../server/schedule.js";
import { withTicks } from "./ticks.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = `http://127.0.0.1:${server.address().port}/api`;
const get = async (path, as = "") => (await fetch(`${base}${path}?as=${encodeURIComponent(as)}`)).json();
const post = async (path, body) => { body = await withTicks(path, body, async (p, who) => (await fetch(`${base}${p}${who ? `?as=${encodeURIComponent(who)}` : ""}`)).json()); const r = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());
for (const name of ["Ada", "Bea", "Fay", "Fred", "Mira", "Olga", "Sam", "Stan"]) await post("/people", { name, account: true });

test("working days skip Sundays, national holidays and those of the organization", () => {
  // 16 December 2026 is a Wednesday.
  assert.deepEqual(workDates("2026-12-16", 1, []), { startOn: "2026-12-16", dueOn: "2026-12-16" });
  assert.deepEqual(workDates("2026-12-16", 5, []), { startOn: "2026-12-16", dueOn: "2026-12-21" });
  assert.deepEqual(workDates("2026-12-20", 1, []), { startOn: "2026-12-21", dueOn: "2026-12-21" }, "from a Sunday");
  assert.deepEqual(workDates("2026-12-24", 2, ["2026-12-25"]), { startOn: "2026-12-24", dueOn: "2026-12-26" });
  assert.deepEqual(workDates("2027-01-25", 2, []), { startOn: "2027-01-25", dueOn: "2027-01-27" }, "Republic Day");
});

const off = async () => (await get("/holidays")).items.map(h => h.day);
const dates = async days => { const d = workDates(today(), days, await off()); return [d.startOn, d.dueOn]; };
const project = async (name, people) => {
  let [, p] = await post("/projects", { name, manager: "Mira", type: "general" });
  for (const [who, role] of people) [, p] = await post(`/projects/${p.id}/members`, { name: who, role });
  return p;
};
const act = (p, i, body, as = "Mira") => post(`/projects/${p.id}/steps/${p.steps[i].key}`, { as, ...body });
const finish = async (p, i, who) => { await act(p, i, { action: "assign", assignee: who }); await act(p, i, { action: "start" }, who); await act(p, i, { action: "submit", note: "Done" }, who); return (await act(p, i, { action: "approve" }))[1]; };
const kinds = async (p, who) => (await get("/notices", who)).items.filter(x => x.projectId === p.id).map(x => `${x.step}: ${x.kind}`);

test("a step gets its dates when it can begin, and a date set by a person stays", async () => {
  let p = await project("Dates", [["Fay", "Field worker"], ["Ada", "Advocate"], ["Sam", "Surveyor"]]);
  assert.deepEqual([p.steps[0].startOn, p.steps[0].dueOn, p.steps[0].dated], [...await dates(5), "auto"]);
  assert.deepEqual([p.steps[1].dueOn, p.steps[1].days], ["", 7], "it waits");
  assert.deepEqual(await kinds(p, "Mira"), ["Collect documents: Nobody is assigned"]);
  // Given to someone ahead of time without a date, and with one.
  await act(p, 1, { action: "assign", assignee: "Ada" });
  await act(p, 2, { action: "assign", assignee: "Sam", startOn: "2030-01-01", dueOn: "2030-01-02" });
  p = await finish(p, 0, "Fay");
  assert.deepEqual([p.steps[1].dueOn, p.steps[1].dated], [(await dates(7))[1], "auto"]);
  assert.deepEqual([p.steps[2].dueOn, p.steps[2].dated], ["2030-01-02", "person"]);
  assert.deepEqual(await kinds(p, "Ada"), ["Legal check: Ready to start"]);
  // Opened again: the next steps wait, and the app takes back only its own dates.
  [, p] = await act(p, 0, { action: "return", note: "A page is missing" });
  assert.deepEqual([p.steps[1].dueOn, p.steps[2].dueOn, p.steps[0].status], ["", "2030-01-02", "Returned"]);
  assert.deepEqual(await kinds(p, "Fay"), ["Collect documents: Returned to you"]);
  await act(p, 0, { action: "submit", note: "Added" }, "Fay");
  assert.deepEqual(await kinds(p, "Mira"), ["Collect documents: Waiting for your approval"]);
  assert.deepEqual(await kinds(p, "Fay"), []);
});

test("a person who is busy then gets no date, and the manager is told", async () => {
  const first = await project("Busy 1", [["Bea", "Advocate"], ["Fred", "Field worker"]]), second = await project("Busy 2", [["Bea", "Advocate"], ["Fred", "Field worker"]]);
  for (const p of [first, second]) await act(p, 1, { action: "assign", assignee: "Bea" });
  await finish(first, 0, "Fred");
  let p = await finish(second, 0, "Fred");
  assert.deepEqual([p.steps[1].assignee, p.steps[1].dueOn, p.steps[1].dated], ["Bea", "", "clash"]);
  assert.deepEqual((await kinds(p, "Mira"))[0], "Survey and site visit: Nobody is assigned");
  assert.ok((await kinds(p, "Mira")).includes("Legal check: No due date: the person has other work then"));
  assert.deepEqual(await kinds(p, "Bea"), ["Legal check: Ready to start"]);
  [, p] = await act(p, 1, { action: "assign", assignee: "Bea", dueOn: "2030-03-01" });
  assert.ok(!(await kinds(p, "Mira")).some(x => x.startsWith("Legal check")));
});

test("one person on two properties of a project is not booked twice by the app", async () => {
  const ids = [];
  for (const n of [1, 2]) ids.push((await post("/properties", { name: `Twin ${n}`, type: "Plot", address: "A", owner: "O", survey: "1" }))[1].id);
  await post("/project-types", { name: "Twin", steps: [{ title: "Papers", roles: ["Owner"], stage: 1, scope: "project", days: 1 }, { title: "Visit", roles: ["Surveyor"], stage: 2, scope: "property", days: 3 }] });
  let [, p] = await post("/projects", { name: "Twins", manager: "Mira", type: "twin", propertyIds: ids });
  for (const [name, role] of [["Olga", "Owner"], ["Stan", "Surveyor"]]) await post(`/projects/${p.id}/members`, { name, role });
  for (const i of [1, 2]) await act(p, i, { action: "assign", assignee: "Stan" });
  p = await finish(p, 0, "Olga");
  assert.deepEqual(p.steps.slice(1).map(s => s.dated), ["auto", "clash"]);
});

test("an administrator keeps the holidays, and days must be a sensible number", async () => {
  const [, start] = [0, (await dates(1))[0]], day = (await dates(2))[1];
  assert.equal((await post("/holidays", { as: "Mira", day, name: "X" }))[0], 403);
  assert.equal((await post("/holidays", { day: "2027-02-30", name: "X" }))[0], 400);
  assert.equal((await post("/holidays", { day, name: "" }))[0], 400);
  assert.equal((await post("/holidays", { day: "2027-01-26", name: "X" }))[0], 409);
  assert.equal((await post("/holidays", { day, name: "Pongal" }))[0], 201);
  assert.equal((await post("/holidays", { day, name: "Again" }))[0], 409);
  const step = days => ({ name: "Two days", steps: [{ title: "Short", roles: ["Owner"], stage: 1, scope: "project", days }] });
  for (const bad of [-1, 251, 1.5]) assert.equal((await post("/project-types", step(bad)))[0], 400);
  const [, type] = await post("/project-types", step(2)), [, p] = await post("/projects", { name: "Holiday", manager: "Mira", type: type.code });
  assert.equal(p.steps[0].startOn, start);
  assert.ok(p.steps[0].dueOn > day, "the holiday is skipped");
  // Another number of days on an untouched step gives new dates.
  const [, longer] = await post(`/projects/${p.id}/workflow`, { as: "Mira", action: "edit", key: p.steps[0].key, title: "Short", roles: ["Owner"], stage: 1, days: 4 });
  assert.ok(longer.steps[0].dueOn > p.steps[0].dueOn);
  const [, none] = await post(`/projects/${p.id}/workflow`, { as: "Mira", action: "edit", key: p.steps[0].key, title: "Short", roles: ["Owner"], stage: 1, days: 0 });
  assert.equal(none.steps[0].dueOn, "");
  assert.equal((await post(`/holidays/${day}/remove`, {}))[0], 200);
  assert.equal((await post(`/holidays/${day}/remove`, {}))[0], 404);
});
