import { test } from "node:test";
import assert from "node:assert/strict";
import { readPattaText } from "../src/pattaText.js";

// Made-up values in the layout of the government page, as the browser copies it.
const page = [
  "தமிழ்நாடு அரசு", "நில உரிமை விபரங்கள் : இ. எண் 10(1) பிரிவு",
  "மாவட்டம் : மாதிரி மாவட்டம்\tவட்டம் : மாதிரி வட்டம்",
  "வருவாய் கிராமம் : மாதிரி கிராமம்\tபட்டா எண் : 1000",
  "உரிமையாளர்கள் பெயர்",
  "1.\tஏ. மாதிரி\tமனைவி\tபி. மாதிரி\t-",
  "2.\tC.Sample\tமகன்\tD.SAMPLE\t-",
  "புல எண்\tஉட்பிரிவு\tபுன்செய்\tநன்செய்\tமற்றவை\tகுறிப்புரைகள்",
  "ஹெக் - ஏர்\tரூ - பை",
  "100\t1A\t0 - 1.00\t0.05\t--\t--\t--\t--\t2000/0001/00/000001 -- - -- - -- -",
  "Digitally signed: A SAMPLE", "Deputy Tahsildar", "01/01/2000 10:00:00:AM",
  "101\t2\t--\t--\t1 - 02.50\t3.10\t--\t--",
  "\t0 - 1.00\t0.05\t1 - 02.50\t3.10",
  "குறிப்பு :", "1.\tமேற்கண்ட தகவல் P/00/00/000/01000/00000 என்ற குறிப்பு எண்ணை",
].join("\r\n");

const expected = {
  district: "மாதிரி மாவட்டம்", taluk: "மாதிரி வட்டம்", village: "மாதிரி கிராமம்", pattaNo: "1000",
  owners: [{ name: "பி. மாதிரி", relation: "Wife of", relative: "ஏ. மாதிரி" }, { name: "D.SAMPLE", relation: "Son of", relative: "C.Sample" }],
  unit: "Hectare - Are",
  lines: [
    { survey: "100", subdivision: "1A", landType: "Dry (Punjai)", extent: "0 - 1.00", tax: "0.05" },
    { survey: "101", subdivision: "2", landType: "Wet (Nanjai)", extent: "1 - 02.50", tax: "3.10" },
  ],
  reference: "P/00/00/000/01000/00000", signedBy: "A SAMPLE", signedOn: "01/01/2000",
};

test("the copied Patta page is read", () => assert.deepEqual(readPattaText(page), expected));

test("it is read when spaces replace the tabs", () => assert.deepEqual(readPattaText(page.replaceAll("\t", "  ")), expected));

test("other text gives nothing", () => {
  const read = readPattaText("Sale agreement\n1. Some clause");
  assert.equal(read.pattaNo, "");
  assert.deepEqual([read.owners, read.lines], [[], []]);
});
