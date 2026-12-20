import { test } from "node:test";
import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { tabs } from "../server/data.js";
import { translate } from "../src/i18n/translate.js";

// Names of people, organisations, places and codes stay as written.
const names = /^(₹|Gokul Nagar|Lakeview|Greenfield|Orchid|Meridian|Northstar|Srinivasan|Prime Valuation|Dhamotharan|Arun Kumar|K\. Balaji|R\. Srinivasan|M\. Priya|Rajakilpakkam|Tambaram|Chengalpattu|Chennai|Perungudi|Sholinganallur|Neelankarai|Guduvanchery|Maraimalai|Old Mahabalipuram|amber$|blue$|red$|v\d|\d)|^(PROP|REQ|DOC|RPT|TSK|ORG|L|R)-/;

test("every phrase the API returns has a Tamil translation", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise(r => server.once("listening", r));
  const get = path => fetch(`http://127.0.0.1:${server.address().port}/api${path}`).then(r => r.json());
  const phrases = new Set();
  const collect = v => {
    if (typeof v === "string") { if (/[A-Za-z]/.test(v)) phrases.add(v); }
    // Identifiers, not wording.
    else if (v && typeof v === "object") Object.entries(v).forEach(([key, x]) => !["deedTypes", "projectType"].includes(key) && collect(x));
  };
  const paths = ["/dashboard", "/properties", "/requests", "/tasks", "/partners", "/reports", "/report-center", "/service-types", "/admin", "/field-app",
    ...Object.keys(tabs).map(t => `/properties/PROP-2026-00245/${t}`)];
  for (const path of paths) collect(await get(path));
  server.close();

  const missing = [...phrases].flatMap(p => p.split(" · "))
    .filter(p => /[A-Za-z]/.test(p) && !names.test(p) && translate("ta", p) === p && !/^(CMDA \/ DTCP|TNRERA)$/.test(p));
  assert.deepEqual([...new Set(missing)], []);
});

test("English is untouched and unknown text is kept", () => {
  assert.equal(translate("en", "Dashboard"), "Dashboard");
  assert.equal(translate("ta", "Some new phrase"), "Some new phrase");
  assert.equal(translate("ta", 42), 42);
  assert.equal(translate("ta", "14 Dec 2026"), "14 டிச. 2026");
});

test("every phrase on the Apps page has a Tamil translation", () => {
  const source = readFileSync(new URL("../src/pages/Apps.jsx", import.meta.url), "utf8");
  // Capitalised strings with a space or full stop, plus literal t("...") and label="..." values.
  const phrases = [...source.matchAll(/(?:\bt\(|label=|title=|sub=|aside=)"([^"]+)"|"([A-Z][a-z]+[ .,][^"]*)"/g)].map(m => m[1] ?? m[2]);
  assert.ok(phrases.length > 40);
  assert.deepEqual([...new Set(phrases)].filter(p => translate("ta", p) === p), []);
});
