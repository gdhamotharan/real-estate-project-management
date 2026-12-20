import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import { createApp } from "../server/app.js";
import { sqliteStore } from "../server/store/sqlite.js";
import { purposes, roles } from "../server/rooms.js";
import { translate } from "../src/i18n/translate.js";

test("a participant sees only what was shared, until expiry or closure, and it is all logged", async () => {
  const dir = mkdtempSync(join(tmpdir(), "propintel-")), file = join(dir, "t.db");
  let store = sqliteStore(file);
  const start = async () => {
    const server = createApp({ store }).listen(0, "127.0.0.1");
    await new Promise(r => server.once("listening", r));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    return { server, call: async (path, body) => { const r = await fetch(base + path, body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return { status: r.status, body: await r.json() }; } };
  };
  let api = await start();
  const make = { propertyId: "PROP-2026-00245", name: "Sale to B", purpose: "Sale", actor: "Meena" };
  for (const bad of [{ name: "" }, { purpose: "Other" }, { actor: "" }, { propertyId: "NOPE" }])
    assert.equal((await api.call("/rooms", { ...make, ...bad })).status, 400, JSON.stringify(bad));
  assert.equal((await api.call("/rooms", make)).body.id, "ROOM-0001");

  const act = (action, body) => api.call(`/rooms/ROOM-0001/${action}`, { actor: "Meena", ...body });
  assert.equal((await act("participant", { name: "Buyer B", role: "Buyer" })).status, 200);
  await act("participant", { name: "Old Valuer", role: "Valuer", expires: "2000-01-01" });
  assert.equal((await act("participant", { name: "X", role: "Stranger" })).status, 400);
  await act("document", { name: "Sale deed" });
  await act("document", { name: "Loan statement" });
  await act("access", { participant: "P1", document: "D1", level: "view" });
  await act("comment", { text: "About the loan", document: "D2" });
  await act("comment", { text: "Welcome" });

  const seen = (await api.call("/rooms/ROOM-0001/as/P1")).body;
  assert.deepEqual(seen.documents.map(d => d.name), ["Sale deed"]);
  assert.deepEqual(seen.comments.map(c => c.text), ["Welcome"]);
  assert.ok(!JSON.stringify(seen).includes("Loan"), "nothing about an unshared document leaks");
  assert.equal((await act("open", { participant: "P1", document: "D2" })).status, 400);
  assert.equal((await act("open", { participant: "P1", document: "D1" })).status, 200);
  assert.equal((await api.call("/rooms/ROOM-0001/as/P2")).status, 403, "expired");
  assert.equal((await act("open", { participant: "P2", document: "D1" })).status, 400);

  await act("request", { text: "Latest patta" });
  await act("fulfil", { request: "Q1", document: "D1" });
  assert.equal((await act("close", {})).body.status, "Closed");
  assert.equal((await act("comment", { text: "late" })).status, 409);
  assert.equal((await api.call("/rooms/ROOM-0001/as/P1")).status, 403, "closed");

  api.server.close(); store.close();
  store = sqliteStore(file);
  api = await start();
  const room = (await api.call("/rooms/ROOM-0001")).body;
  assert.equal(room.requests[0].documentId, "D1");
  assert.ok(room.log.some(h => h.action === "Document previewed" && h.actor === "Buyer B"));
  api.server.close(); store.close();

  const db = new DatabaseSync(file);
  for (const sql of ["DELETE FROM data_room_log", "UPDATE data_room_log SET actor = 'x'", "DELETE FROM data_rooms"]) assert.throws(() => db.exec(sql), sql);
  db.close();
  rmSync(dir, { recursive: true, force: true });
});

test("data room roles and purposes have Tamil translations", () => {
  assert.deepEqual([...roles, ...purposes].filter(p => translate("ta", p) === p), []);
});
