import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "../server/app.js";
import { sqliteStore } from "../server/store/sqlite.js";
import { analyse, nameKey } from "../server/titles/chain.js";
import { translate } from "../src/i18n/translate.js";

const property = { owner: "C. Person", survey: "10/2" };
const step = (id, date, from, to, extra = {}) => ({ id, type: "Sale deed", date, from: [from], to: [to], status: "Verified", survey: "10/2", ...extra });
const found = list => analyse(property, list).observations.map(o => o.text);

test("a continuous verified chain raises nothing", () => {
  const result = analyse(property, [step("2", "2010-01-01", "B Person", "C Person"), step("1", "2000-01-01", "A Person", "Mr. B. Person", {})]);
  assert.deepEqual(result.holders, ["C Person"]);
  // Only the first owner has no earlier document.
  assert.deepEqual(result.observations.map(o => o.text), ["No parent document shows how the transferor acquired the property"]);
  // A first deed older than 30 years is the usual start of a title search: a note, not a gap.
  const old = analyse(property, [step("2", "2010-01-01", "B Person", "C Person"), step("1", "1990-01-01", "A Person", "B Person")], "2026-12-18");
  assert.deepEqual(old.observations.map(o => o.severity), ["Low"]);
  assert.equal(analyse(property, [step("1", "1996-12-19", "A Person", "C Person")], "2026-12-18").observations[0].severity, "High");
  assert.equal(nameKey("Mr. K. Balaji"), nameKey("k balaji"));
});

test("breaks and mismatches become observations", () => {
  const list = [step("1", "2000-01-01", "A Person", "Devanathan", { extent: 1000 }), step("2", "2010-01-01", "Devanathaan", "X Person"), step("3", "2012-01-01", "Devanathan", "D Person", { survey: "11/1", extent: 2000 }), step("4", "2015-01-01", "Stranger", "E Person", { status: "Disputed" })];
  const texts = found(list);
  for (const text of ["Names differ slightly between documents", "The extent transferred is larger than the extent received", "Survey number differs from the property record", "Entry is disputed", "The registered owner is not the latest holder in the recorded chain"]) assert.ok(texts.includes(text), text);
  assert.ok(found([step("1", "2000-01-01", "B Person", "C. Person"), step("2", "2005-01-01", "A Person", "B Person")]).includes("A transfer is dated before the transferor acquired the property"));
  assert.ok(!found([step("1", "2000-01-01", "A", "C. Person", { status: "Withdrawn" })]).length);
});

test("names read from certificates: Tamil and English spellings, initials, words of respect and party numbers", () => {
  const list = [
    step("1", "2000-01-01", "A Person", "கே.ஈ. ஹரிகரன்", { survey: "10, 10/2" }),
    step("2", "2005-01-01", "KE. அரிகரன் 1", "சீதாஅம்மாள்", { survey: "10, 10/2" }),
    step("3", "2010-01-01", "சீதா", "C. Person", { survey: "10" }),
  ];
  const result = analyse(property, list, "2026-12-18");
  // Each seller is the buyer before, spelt another way: a note to check, not a missing parent document.
  assert.deepEqual(result.observations.map(o => [o.severity, o.text]), [
    ["High", "No parent document shows how the transferor acquired the property"],
    ["Medium", "Names differ slightly between documents"],
    ["Medium", "Names differ slightly between documents"],
  ]);
  // Who sold under another spelling no longer holds it.
  assert.deepEqual(result.holders, ["C. Person"]);
  // "லக்ஷ்மி 1" in an older certificate is லக்ஷ்மி; elsewhere a number stays part of a name.
  assert.deepEqual(analyse(property, [step("1", "2000-01-01", "A Person", "லக்ஷ்மி"), step("2", "2005-01-01", "லக்ஷ்மி 1", "C. Person")]).holders, ["C. Person"]);
  assert.notEqual(nameKey("Manager 6"), nameKey("Manager 8"));
  // Different people stay different: other initials, or another name.
  assert.ok(found([step("1", "2000-01-01", "A Person", "கே.ஆர். ஹரிகரன்"), step("2", "2005-01-01", "S. அரிகரன்", "C. Person")]).includes("No parent document shows how the transferor acquired the property"));
  assert.ok(found([step("1", "2000-01-01", "A Person", "சீதா"), step("2", "2005-01-01", "கீதா", "C. Person")]).includes("No parent document shows how the transferor acquired the property"));
});

test("recording, checking and the passport, kept in the database", async () => {
  const dir = mkdtempSync(join(tmpdir(), "propintel-")), file = join(dir, "t.db");
  let store = sqliteStore(file);
  const start = async () => {
    const server = createApp({ store }).listen(0, "127.0.0.1");
    await new Promise(r => server.once("listening", r));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    return { server, call: async (path, body) => { const r = await fetch(base + path, body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json() }; } };
  };
  let api = await start();
  const id = "PROP-2026-00243", entry = { type: "Sale deed", from: "A Seller", to: "Arun Kumar", date: "2015-06-01", survey: "76/1A", evidence: "Sale deed copy", actor: "Meena" };

  let passport = (await api.call(`/passport/${id}`)).body;
  assert.equal(passport.sections.find(s => s.key === "ownership").status, "Not available");
  assert.deepEqual(passport.completeness, { done: 1, total: 10 });

  for (const bad of [{ evidence: "" }, { date: "2999-01-01" }, { from: " " }, { type: "Other" }, { actor: "" }, { extent: "-4" }])
    assert.equal((await api.call(`/titles/${id}`, { ...entry, ...bad })).status, 400, JSON.stringify(bad));
  assert.equal((await api.call("/titles/NOPE", entry)).status, 404);

  const added = await api.call(`/titles/${id}`, entry);
  assert.equal(added.status, 201);
  const ttl = added.body.chain[0];
  assert.deepEqual([ttl.id, ttl.status], ["TTL-0001", "Pending verification"]);
  assert.equal((await api.call(`/titles/${id}/${ttl.id}`, { decision: "Verified", actor: "meena" })).status, 400, "the recorder cannot verify");
  assert.equal((await api.call(`/titles/${id}/${ttl.id}`, { decision: "Disputed", actor: "Ravi" })).status, 400, "a dispute needs a reason");
  assert.equal((await api.call(`/titles/PROP-2026-00245/${ttl.id}`, { decision: "Verified", actor: "Ravi" })).status, 404, "belongs to another property");
  assert.equal((await api.call(`/titles/${id}/${ttl.id}`, { decision: "Verified", actor: "Ravi" })).status, 200);
  assert.equal((await api.call(`/titles/${id}/${ttl.id}`, { decision: "Disputed", actor: "Ravi", comment: "x" })).status, 409);

  // The same person on another property shows as a relationship.
  const other = (await api.call("/titles/PROP-2026-00244", { ...entry, from: "Arun Kumar", to: "Someone Else" })).body;
  assert.deepEqual(other.parties.find(p => p.name === "Arun Kumar").otherProperties, [id]);

  api.server.close(); store.close();
  store = sqliteStore(file);
  api = await start();
  passport = (await api.call(`/passport/${id}`)).body;
  const owned = passport.sections.find(s => s.key === "ownership");
  assert.equal(owned.status, "Partially verified", "the first owner still has no parent document");
  assert.deepEqual(passport.history.map(h => h.action), ["Verified", "Recorded"]);

  const withdrawn = (await api.call(`/titles/${id}/${ttl.id}`, { decision: "Withdrawn", actor: "Meena", comment: "Entered twice" })).body;
  assert.deepEqual([withdrawn.chain.length, withdrawn.withdrawn.length, withdrawn.history.length], [0, 1, 3]);
  api.server.close(); store.close();

  const db = new DatabaseSync(file);
  for (const sql of ["DELETE FROM title_history", "UPDATE title_history SET actor = 'x'", "DELETE FROM title_instruments"]) assert.throws(() => db.exec(sql), sql);
  db.close();
  rmSync(dir, { recursive: true, force: true });
});

test("title and passport wording has Tamil translations", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise(r => server.once("listening", r));
  const base = `http://127.0.0.1:${server.address().port}/api`;
  const passport = await fetch(`${base}/passport/PROP-2026-00245`).then(r => r.json());
  const titles = await fetch(`${base}/titles/PROP-2026-00245`).then(r => r.json());
  server.close();
  const phrases = [...titles.types, ...passport.sections.flatMap(s => [s.title, s.status, s.summary, ...(s.facts ?? []).map(f => f[0])]), ...passport.actions].filter(Boolean);
  assert.deepEqual([...new Set(phrases)].filter(p => translate("ta", p) === p), []);
});
