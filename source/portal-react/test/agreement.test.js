import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { groups } from "../src/agreement/fields.js";
import { parts, review, words } from "../src/agreement/format.js";
import { choose, withSections } from "../src/drafting/sections.js";
import { fieldsUsed, render } from "../src/drafting/engine.js";
import { builtInTemplates } from "../src/drafting/templates.js";
import { documentTypes } from "../src/drafting/types.js";
import { sqliteStore } from "../server/store/sqlite.js";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { translate } from "../src/i18n/translate.js";

const allFields = groups.flatMap(g => g.fields);
const fieldsFor = (template, values) => { const { keys } = fieldsUsed(template.body, values); return allFields.filter(f => keys.has(f[0])); };
const check = values => review(values, fieldsFor(builtInTemplates[0], values));
const plain = blocks => blocks.map(b => (b.segments ?? []).map(s => s.t).join("")).join("\n");

test("every document type has a template that renders completely", () => {
  const known = new Set(allFields.map(f => f[0]));
  for (const type of documentTypes) assert.ok(builtInTemplates.some(t => t.type === type.id), type.id);
  for (const template of builtInTemplates) {
    const values = { hasFlat: true, hasPoa: true, hasBuilder: true };
    assert.deepEqual([...fieldsUsed(template.body, values).keys].filter(k => !known.has(k)), [], template.id);
    const blocks = render(template.body, values);
    assert.ok(!JSON.stringify(blocks).includes("{{"), template.id);
    assert.ok(blocks.some(b => b.type === "signatures"), template.id);
  }
});

test("conditions, amounts and custom details", () => {
  const body = "Paid {{money:price}}.{{#if hasExtra}} Extra {{note}}.{{/if}}";
  assert.equal(plain(render(body, { price: "100000" })), "Paid Rs.1,00,000/- (Rupees One Lakh only).");
  assert.equal(plain(render(body, { hasExtra: true, note: "{{price}}" })), "Paid Rs.__________. Extra {{price}}.");
  assert.ok(!fieldsUsed(body, {}).keys.has("note"));
  assert.ok(fieldsUsed(body, { hasExtra: true }).keys.has("note"));
});

test("own templates and saved details are kept across a restart", async () => {
  const dir = mkdtempSync(join(tmpdir(), "propintel-"));
  let store = sqliteStore(join(dir, "t.db"));
  const start = async () => {
    const server = createApp({ store }).listen(0, "127.0.0.1");
    await new Promise(r => server.once("listening", r));
    const base = `http://127.0.0.1:${server.address().port}/api`;
    const call = (path, body) => fetch(base + path, body && { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    return { server, call };
  };
  let api = await start();
  assert.equal((await api.call("/doc-templates", { type: "gift-deed", name: "", body: "x" })).status, 400);
  const mine = await (await api.call("/doc-templates", { type: "gift-deed", name: "Our gift deed", body: "# GIFT\n\n{{vendorName}} {{ourClause}}" })).json();
  assert.equal(mine.id, "custom-1");
  assert.equal((await api.call("/doc-templates/gift-immovable", { name: "x", body: "y" })).status, 404);
  await api.call("/agreements/PROP-2026-00245?type=gift-deed", { templateId: mine.id, ourClause: "Kept", hasFlat: true });
  api.server.close(); store.close();

  store = sqliteStore(join(dir, "t.db"));
  api = await start();
  const draft = await (await api.call("/agreements/PROP-2026-00245?type=gift-deed")).json();
  assert.deepEqual([draft.templateId, draft.values.ourClause, draft.values.hasFlat], [mine.id, "Kept", true]);
  // Another document type keeps its own details.
  const deed = await (await api.call("/agreements/PROP-2026-00245?type=sale-deed")).json();
  assert.equal(deed.values.vendorName, "Dhamotharan Gurusamy");
  assert.equal(deed.values.price, undefined);
  assert.equal((await api.call(`/doc-templates/${mine.id}`, { remove: true })).status, 200);
  assert.ok(!(await (await api.call("/doc-templates")).json()).templates.some(t => t.id === mine.id));
  api.server.close(); store.close();
  rmSync(dir, { recursive: true, force: true });
});

test("a blank price is flagged unless the template makes it optional", () => {
  const blank = id => {
    const template = builtInTemplates.find(t => t.id === id), used = fieldsUsed(template.body, {});
    const notes = review({}, allFields.filter(f => used.keys.has(f[0])), used.optional);
    return notes.find(n => n.text === "Still blank").detail;
  };
  assert.ok(blank("sale-deed-land").includes("Total sale price (Rs.)"));
  assert.ok(!blank("release-coowner").includes("Total sale price (Rs.)"));
});

test("amounts in words use lakhs and crores", () => {
  assert.equal(words(854400), "Eight Lakhs Fifty Four Thousand Four Hundred");
  assert.equal(words(754400), "Seven Lakhs Fifty Four Thousand Four Hundred");
  assert.equal(words(100000), "One Lakh");
  assert.equal(words(12500013), "One Crore Twenty Five Lakhs Thirteen");
  assert.equal(words(0), "Zero");
});

test("date parts", () => {
  assert.deepEqual(["2012-08-27", "2012-08-01", "2012-08-12", "2012-08-22"].map(d => parts(d).suffix), ["th", "st", "th", "nd"]);
  assert.equal(parts(""), null);
});

test("agreement details are saved and checked", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise(r => server.once("listening", r));
  const url = `http://127.0.0.1:${server.address().port}/api/agreements`;
  const first = await fetch(`${url}/PROP-2026-00245`).then(r => r.json());
  assert.deepEqual(check(first.values).map(n => n.text), ["The site is called vacant, but a building is listed on it."]);
  const changed = { ...first.values, pattaNo: "1073", advance: "900000", "bad key": "x", ownClause: "y" };
  const saved = await fetch(`${url}/PROP-2026-00245`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(changed) });
  assert.equal(saved.status, 200);
  const again = await fetch(`${url}/PROP-2026-00245`).then(r => r.json());
  assert.equal(again.values.pattaNo, "1073");
  assert.equal(again.values["bad key"], undefined);
  assert.equal(again.values.ownClause, "y");
  assert.equal(again.note, "");
  assert.ok(check(again.values).some(n => n.text.startsWith("The advance")));
  assert.equal((await fetch(`${url}/NOPE`)).status, 404);
  server.close();
});

test("every agreement form label has a Tamil translation", () => {
  const labels = groups.flatMap(g => [g.title, ...g.fields.map(f => f[1])]);
  assert.deepEqual(labels.filter(l => translate("ta", l) === l), []);
});

test("document types and field names have Tamil translations", () => {
  assert.deepEqual([...documentTypes, ...builtInTemplates].map(t => t.name).filter(n => translate("ta", n) === n), []);
});

test("a section is left out until something is entered in it", () => {
  const bare = { deedSro: "Tambaram", poaTitle: "Mr.", poaRelation: "son of", hasPoa: false };
  assert.deepEqual(choose(bare), { hasPoa: false, hasHistory: false, hasBoundaries: false, hasMeasurements: false, hasBuilder: false, hasFlat: false, hasWitnesses: true });
  assert.equal(choose({ ...bare, north: "Road" }).hasBoundaries, true);
  assert.equal(choose({ ...bare, north: "Road", showBoundaries: "no" }).hasBoundaries, false);
  assert.equal(choose({ ...bare, showFlat: "yes" }).hasFlat, true);
  for (const template of builtInTemplates) {
    const text = JSON.stringify(render(template.body, withSections(bare)));
    for (const absent of ["boundaries", "measurements", "bounded on", "Power of Attorney dated", "acquired the same", "purchased by", "Patta No"])
      assert.ok(!text.includes(absent), `${template.id}: ${absent}`);
    assert.ok(!text.includes("{{"), template.id);
  }
});
