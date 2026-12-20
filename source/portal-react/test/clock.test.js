import { test, mock } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { clockTime, stamp, today, year } from "../server/clock.js";

test("the day and the year are those of India", () => {
  const before = new Date("2026-12-31T18:29:59Z"), after = new Date("2026-12-31T18:30:00Z");
  assert.deepEqual([today(before), year(before)], ["2026-12-31", "2026"]);
  assert.deepEqual([today(after), year(after)], ["2027-01-01", "2027"]);
  assert.equal(stamp("2026-12-31T18:30:00.000Z"), "2027-01-01 00:00", "midnight is 00, not 24");
  assert.equal(clockTime(after), "12:00 AM");
});

test("just after midnight in India: new numbers have the new year, and today is not in the future", async () => {
  const server = createApp().listen(0);
  await new Promise(r => server.once("listening", r));
  mock.timers.enable({ apis: ["Date"], now: new Date("2026-12-31T19:00:00Z") });
  try {
    const post = async (path, body) => { const r = await fetch(`http://127.0.0.1:${server.address().port}/api${path}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
    const [, first] = await post("/properties", { name: "New year plot", type: "Vacant land · Plot", address: "A", owner: "O", survey: "1/1" });
    assert.equal(first.id, "PROP-2027-00246");
    assert.equal((await post("/properties", { name: "Second", type: "Vacant land · Plot", address: "A", owner: "O", survey: "1/2" }))[1].id, "PROP-2027-00247", "the number goes on");
    const services = await (await fetch(`http://127.0.0.1:${server.address().port}/api/service-types`)).json();
    const [made, request] = await post("/service-requests", { propertyId: first.id, service: services[0] });
    assert.deepEqual([made, request.id], [201, "DOC-2027-0019"]);
    const entry = date => post(`/titles/${first.id}`, { type: "Sale deed", from: "A", to: "B", date, evidence: "Deed", actor: "Ravi" });
    assert.match((await entry("2027-01-02"))[1].error, /cannot be in the future/, "tomorrow");
    assert.equal((await entry("2027-01-01"))[0], 201, "today, though it is still 2026 in London");
  } finally { mock.timers.reset(); server.close(); }
});
