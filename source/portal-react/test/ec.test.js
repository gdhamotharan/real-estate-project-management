import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { readEc, tamilOrder } from "../server/ec.js";
import { ecFields, matches, transfers } from "../src/ecFields.js";

// Everything here is made up.
const at = (y, ...pairs) => pairs.map(([x, s]) => ({ s, x, y, w: s.length * 4 }));
const page = [
  at(550, [316, "Certificate of Encumbrance on Property"]),
  at(530, [72, "S.R.O : Sampleur"], [422, "Date : 01-Jan-2026"]),
  at(515, [72, "Revenue District : Sample District"], [422, "Revenue Taluk : SAMPLE TALUK"]),
  at(500, [72, "Registration Village : Sample Village"], [422, "Survey Details : 1/2"]),
  at(480, [72, "Search Period : 01-Jan-2010 - 01-Jan-2026"]),
  at(440, [422, "1. A. Seller(முதல்வர்)"]),
  at(430, [338, "Conveyance"], [541, "1. B. Buyer"]),
  at(420, [86, "1"], [107, "100/2012"], [252, "02-Feb-2012"], [422, "2. C. Agent(முகவர்)"]),
  at(400, [107, "Consideration Value:"], [338, "Market Value:"], [541, "PR Number:"]),
  at(385, [107, "Rs. 1,00,000/-"], [338, "Rs. 1,00,000/-"], [541, "5/ 2001"]),
  at(370, [107, "Schedule 1 Details:"], [422, "Property Extent/x: 2000 sq.ft, share"]),
  at(355, [107, "Property Type/x: Undivided Share"], [422, "500 sq.ft"]),
  at(340, [107, "Village & Street/x: Sample Village, First Street"], [422, "Survey No./x : 1/2"]),
  at(325, [422, "Plot No./x : 7"]),
  at(310, [422, "Flat No./x: F1-First Floor"]),
  at(290, [338, "Receipt"], [422, "1. Sample Bank"], [541, "1. B. Buyer"]),
  at(278, [86, "2"], [107, "200/2015"], [252, "03-Mar-2015"]),
  at(260, [107, "Consideration Value:"]),
  at(245, [107, "-"]),
  at(20, [421, "1"]),
].flat();

test("entries of a certificate are read by their position", () => {
  const ec = readEc([page]);
  assert.equal(ec.certificate, true);
  assert.deepEqual([ec.sro, ec.village, ec.district, ec.taluk, ec.survey], ["Sampleur", "Sample Village", "Sample District", "SAMPLE TALUK", "1/2"]);
  assert.equal(ec.entries.length, 2);
  const [sale, receipt] = ec.entries;
  assert.deepEqual(sale, {
    serial: 1, number: "100/2012", date: "02-Feb-2012", type: "Conveyance", sellers: ["A. Seller"], buyers: ["B. Buyer"], value: "Rs. 1,00,000", previous: "5/2001",
    propertyType: "Undivided Share", village: "Sample Village", street: "First Street", survey: "1/2", plot: "7", flat: "F1-First Floor", building: "",
    extent: "2000 sq.ft, share 500 sq.ft",
  });
  assert.equal(receipt.type, "Receipt");
  assert.deepEqual(transfers(ec.entries), [sale]);
  assert.ok(matches(sale, "100/2012") && matches(sale, "plot 7") && matches(sale, "buyer") && !matches(sale, "seller"));
  assert.deepEqual(ecFields(ec, sale), {
    name: "Flat F1, Plot 7, First Street", type: "Undivided Share", address: "Flat F1, Plot 7, First Street, Sample Village, Sample Taluk, Sample District",
    owner: "B. Buyer", survey: "1", subdivision: "2", plot: "7", flat: "F1", building: "", area: "2000 sq.ft, share 500 sq.ft", village: "Sample Village", taluk: "Sample Taluk", district: "Sample District", sro: "Sampleur",
  });
});

test("Tamil vowel signs drawn before their consonant are put back", () => {
  assert.equal(tamilOrder("ேகாலம்"), "கோலம்");
  assert.equal(tamilOrder("ெசாத்து"), "சொத்து");
  assert.equal(tamilOrder("மைன"), "மனை");
});

// The smallest PDF that holds the same made-up text.
function pdf(items) {
  const text = items.filter(i => /^[\x20-\x7e]*$/.test(i.s)).map(i => `BT /F 5 Tf ${i.x} ${i.y} Td (${i.s.replace(/[()\\]/g, "\\$&")}) Tj ET`).join("\n");
  const objects = ["<</Type/Catalog/Pages 2 0 R>>", "<</Type/Pages/Kids[3 0 R]/Count 1>>",
    "<</Type/Page/Parent 2 0 R/MediaBox[0 0 842 595]/Contents 4 0 R/Resources<</Font<</F 5 0 R>>>>>>",
    `<</Length ${text.length}>>\nstream\n${text}\nendstream`, "<</Type/Font/Subtype/Type1/BaseFont/Courier>>"];
  let body = "%PDF-1.4\n";
  const offsets = objects.map((o, n) => { const offset = body.length; body += `${n + 1} 0 obj\n${o}\nendobj\n`; return offset; });
  const table = body.length;
  body += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n${offsets.map(o => `${String(o).padStart(10, "0")} 00000 n \n`).join("")}`;
  return Buffer.from(`${body}trailer\n<</Size ${objects.length + 1}/Root 1 0 R>>\nstartxref\n${table}\n%%EOF`, "latin1");
}

test("the API reads an uploaded certificate and refuses anything else", async () => {
  const server = createApp().listen(0, "127.0.0.1");
  await new Promise(r => server.once("listening", r));
  const send = async (bytes, headers = { "X-PropIntel": "upload" }) => {
    const form = new FormData();
    if (bytes) form.append("file", new Blob([bytes], { type: "application/pdf" }), "ec.pdf");
    const response = await fetch(`http://127.0.0.1:${server.address().port}/api/ec-reading`, { method: "POST", headers, body: form });
    return [response.status, await response.json()];
  };
  try {
    // Courier is wider than these positions assume, so only the simple values are compared.
    const [code, ec] = await send(pdf(page.map(i => ({ ...i, s: i.s.replace(/\(மு.*\)/u, "") }))));
    assert.equal(code, 200, JSON.stringify(ec));
    assert.equal(ec.entries[0].number, "100/2012");
    assert.equal(ec.entries[0].plot, "7");
    assert.equal((await send(null))[0], 400);
    assert.equal((await send(Buffer.from("not a pdf")))[0], 400);
    assert.equal((await send(pdf(at(400, [72, "An ordinary letter"]))))[0], 422);
    assert.equal((await send(Buffer.from("%PDF-1.4 broken")))[0], 422);
    assert.equal((await send(Buffer.from("x"), {}))[0], 415);
  } finally {
    server.close();
  }
});
