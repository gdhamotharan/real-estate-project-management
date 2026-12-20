import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "../server/app.js";
import { sqliteStore } from "../server/store/sqlite.js";
import { templates } from "../server/reports/templates.js";
import { translate } from "../src/i18n/translate.js";

async function start(options) {
  const server = createApp(options).listen(0, "127.0.0.1");
  await new Promise(r => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const get = async path => { const r = await fetch(base + path); return [r.status, await r.json()]; };
  const post = async (path, body) => {
    const r = await fetch(base + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return [r.status, await r.json()];
  };
  return { get, post, close: () => server.close() };
}
const draft = { propertyId: "PROP-2026-00245", template: "legal", actor: "Asha" };

test("every template builds, and disclosures cannot be removed", async () => {
  const api = await start();
  for (const t of templates) {
    const [code, r] = await api.post("/report-preview", { propertyId: draft.propertyId, template: t.id, sections: [] });
    assert.equal(code, 200);
    assert.deepEqual(r.content.sections.map(s => s.id), ["observations", "limitations"]);
    const [, full] = await api.post("/report-preview", { propertyId: draft.propertyId, template: t.id });
    assert.equal(full.content.sections.length, t.sections.length);
    assert.equal(full.content.sample, true);
  }
  api.close();
});

test("a newly registered property gets no invented findings", async () => {
  const api = await start();
  const [, p] = await api.post("/properties", { name: "New", type: "Residential", address: "A", owner: "B", survey: "9/9" });
  const [, r] = await api.post("/report-preview", { propertyId: p.id, template: "comprehensive" });
  const all = JSON.stringify(r.content);
  assert.equal(r.content.sample, false);
  assert.deepEqual(r.documents, []);
  assert.ok(all.includes("No verification has been carried out"));
  assert.ok(!/Parent deed|R-001|L-001|K\. Balaji/.test(all));
  api.close();
});

test("approval workflow: nothing is finalized without the assigned reviewer's approval", async () => {
  const api = await start();
  const [code, r] = await api.post("/property-reports", draft);
  assert.equal(code, 201);
  const act = (action, body) => api.post(`/property-reports/${r.id}/${action}`, body);
  assert.equal((await act("finalize", { actor: "Asha" }))[0], 409);
  assert.equal((await act("approve", { actor: "Ravi" }))[0], 409);
  assert.equal((await act("submit", { actor: "Asha", reviewer: " asha " }))[0], 400);
  assert.equal((await act("submit", { actor: "Asha", reviewer: "Ravi" }))[1].status, "In review");
  assert.equal((await api.post(`/property-reports/${r.id}`, { ...draft, title: "Changed" }))[0], 409);
  assert.equal((await act("approve", { actor: "Asha" }))[0], 400);
  assert.equal((await act("finalize", { actor: "Ravi" }))[0], 409);
  assert.equal((await act("reject", { actor: "Ravi" }))[0], 400);
  assert.equal((await act("reject", { actor: "Ravi", comment: "Add EC" }))[1].status, "Changes requested");
  assert.equal((await act("submit", { actor: "Asha", reviewer: "Ravi" }))[0], 200);
  assert.equal((await act("approve", { actor: "ravi" }))[1].status, "Approved");
  const [, final] = await act("finalize", { actor: "Asha" });
  assert.equal(final.status, "Finalized");
  assert.equal(final.reviewedBy, "ravi");
  assert.ok(final.finalizedAt);
  assert.equal((await api.post(`/property-reports/${r.id}`, draft))[0], 409);

  // A revision is a new draft; finalizing it supersedes the old one.
  assert.equal((await act("revise", { actor: "Asha" }))[0], 400);
  const [, second] = await act("revise", { actor: "Asha", comment: "New EC received" });
  assert.equal(second.revision, 2);
  assert.equal(second.status, "Draft");
  assert.equal((await act("revise", { actor: "Asha", comment: "again" }))[0], 409);
  for (const [action, body] of [["submit", { actor: "Asha", reviewer: "Ravi" }], ["approve", { actor: "Ravi" }], ["finalize", { actor: "Asha" }]])
    assert.equal((await api.post(`/property-reports/${second.id}/${action}`, body))[0], 200, action);
  assert.equal((await api.get(`/property-reports/${r.id}`))[1].status, "Superseded");
  api.close();
});

test("reports and registered properties survive a restart, and history cannot be altered", async () => {
  const dir = mkdtempSync(join(tmpdir(), "propintel-"));
  const file = join(dir, "test.db");
  let store = sqliteStore(file), api = await start({ store });
  const [, p] = await api.post("/properties", { name: "Kept", type: "Residential", address: "A", owner: "B", survey: "1/2" });
  const [, r] = await api.post("/property-reports", { ...draft, propertyId: p.id, template: "certificate" });
  for (const [action, body] of [["submit", { actor: "Asha", reviewer: "Ravi" }], ["approve", { actor: "Ravi" }], ["finalize", { actor: "Asha" }]])
    await api.post(`/property-reports/${r.id}/${action}`, body);
  api.close();
  store.close();

  const raw = new DatabaseSync(file);
  assert.throws(() => raw.exec("DELETE FROM report_history"), /cannot be deleted/);
  assert.throws(() => raw.exec("UPDATE report_history SET actor = 'x'"), /cannot be changed/);
  assert.throws(() => raw.exec("UPDATE reports SET data = '{}'"), /cannot be changed/);
  assert.throws(() => raw.exec("DELETE FROM reports"), /cannot be deleted/);
  raw.close();

  store = sqliteStore(file);
  api = await start({ store });
  assert.equal((await api.get(`/properties/${p.id}`))[1].name, "Kept");
  const [, again] = await api.get(`/property-reports/${r.id}`);
  assert.equal(again.status, "Finalized");
  assert.equal(again.history.length, 4);
  assert.equal((await api.get("/property-reports?status=Finalized"))[1].items.length, 1);
  api.close();
  store.close();
  rmSync(dir, { recursive: true, force: true });
});

test("template and section names have Tamil translations", () => {
  const names = templates.flatMap(t => [t.name, ...t.sections.map(s => s.title)]);
  assert.deepEqual([...new Set(names)].filter(n => translate("ta", n) === n), []);
});
