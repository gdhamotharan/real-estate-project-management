// Reads a Tamil Nadu Encumbrance Certificate downloaded from TNREGINET (a PDF with real text,
// not a scan). Nothing is stored. The .NET API has the same reader in Services/EcReader.cs.
//
// The certificate is a table, so text is placed by its position: serial number, document number,
// dates, nature, executants and claimants across the top of an entry, and two columns below.

const column = x => (x < 100 ? "serial" : x < 240 ? "number" : x < 328 ? "dates" : x < 405 ? "nature" : x < 535 ? "sellers" : x < 655 ? "buyers" : "volume");
const RIGHT = 405;

// Some PDFs keep Tamil vowel signs in the order they are drawn, before their consonant.
const drawnOrder = /(^|[^க-ஹ])[ெேை]/u;
export const tamilOrder = text => text
  .replace(/([ெேை])([க-ஹ])/gu, "$2$1")
  .replace(/([க-ஹ])ெள(?![ா-்])/gu, "$1ௌ")
  .normalize("NFC");

/** Joins pieces of one line, left to right, with a space only where there is a gap. */
function join(items) {
  let text = "", end = null;
  for (const i of items) {
    if (end !== null && i.x - end > 1.5) text += " ";
    text += i.s;
    end = i.x + i.w;
  }
  return text.replace(/\s+/g, " ").trim();
}

/** Lines of the whole document, top to bottom, without the page number at the foot. */
function toLines(pages) {
  const lines = [];
  for (const items of pages) {
    const page = [];
    for (const i of items.filter(i => i.s.trim() && i.y > 30)) {
      let line = page.find(l => Math.abs(l.y - i.y) < 3);
      if (!line) page.push(line = { y: i.y, items: [] });
      line.items.push(i);
    }
    lines.push(...page.sort((a, b) => b.y - a.y).map(l => l.items.sort((a, b) => a.x - b.x)));
  }
  return lines;
}

const inColumn = (line, name) => join(line.filter(i => column(i.x) === name));

/** The two columns of the lower part. A piece that runs across the middle stays where it starts. */
function sides(line) {
  const parts = [];
  let part = null, end = -99;
  for (const i of line) {
    if (!part || i.x - end > 12 || (i.x >= RIGHT + 4 && part[0].x < RIGHT && i.x - end > 3)) parts.push(part = []);
    part.push(i);
    end = i.x + i.w;
  }
  const side = right => parts.filter(p => (p[0].x >= RIGHT) === right).map(join).join(" ");
  return [side(false), side(true)];
}

const isValueRow = line => /^Consideration Value/.test(join(line));
const couldBeHeader = line => {
  const number = inColumn(line, "number");
  return number === "" || /^\d{1,7}\s*\/\s*(19|20)\d\d$/.test(number);
};
const startsHeader = line => /^\d{1,4}$/.test(inColumn(line, "serial")) || /^\d\d-\w{3}-\d{4}/.test(inColumn(line, "dates")) ||
  /^1\./.test(inColumn(line, "sellers")) || /^1\./.test(inColumn(line, "buyers"));

const principal = /\(\s*மு\s*த[^)]*\)/u;   // (முதல்வர்), (முத.)
const agent = /\(\s*மு\s*க[^)]*\)/u;       // (முகவர்), (முக.)

/** "1. A (முதல்வர்) 2. B (முகவர்)" to the people who take part for themselves. An agent is left out. */
function parties(text) {
  return text.split(/(?:^|\s)\d{1,2}\.\s*/).map(p => {
    // "Board (principal) Person (agent)" is the board; a name marked only as agent is not a party.
    const mark = p.match(principal);
    const name = mark ? p.slice(0, mark.index) : agent.test(p) ? "" : p;
    return name.replace(/\s+-$/, "").replace(/\s+/g, " ").trim();
  }).filter(Boolean);
}

const labels = /(Property Type\/|Property Extent\/|Survey No-Extent\/|Survey No\.\/|Village & Street\/|New Door No\.\/|Old Door No\.\/|Door No\.\/|Plot No\.\/|Flat No\.\/|Floor No\.\/|Building Name\/|Boundary Details|எல்லை விபரங்கள்|Schedule Remarks\/|Schedule \w+ Details|Document Remarks\/)/g;

/** Values that follow "Label/…:" in one column. The first of each label counts. */
function values(text) {
  const found = {}, pieces = text.split(labels);
  for (let i = 1; i < pieces.length; i += 2) {
    const value = pieces[i + 1].slice(pieces[i + 1].indexOf(":") + 1).trim();
    if (pieces[i + 1].includes(":") && !(pieces[i] in found)) found[pieces[i]] = value;
  }
  return found;
}

function entry(header, body) {
  const all = name => header.map(l => inColumn(l, name)).filter(Boolean).join(" ");
  const number = all("number").match(/\d{1,7}\s*\/\s*(19|20)\d\d/)?.[0].replace(/\s/g, "");
  if (!number) return null;
  const sideText = [0, 1].map(n => body.map(l => sides(l)[n]).filter(Boolean).join(" "));
  const left = values(sideText[0]), right = values(sideText[1]);
  const money = body.findIndex(isValueRow);
  const under = name => (money >= 0 && body[money + 1] ? inColumn(body[money + 1], name) : "");
  const previous = under("buyers").replace(/\s*\/\s*/g, "/").replace(/^[/-]+$/, "");
  const [surveyOfExtent, extentOfSurvey] = (right["Survey No-Extent/"] || "").split(/\s+-\s+/);
  const [village, ...street] = (left["Village & Street/"] || "").split(",").map(s => s.trim());
  return {
    serial: Number(all("serial").match(/\d+/)?.[0] || 0),
    number,
    date: all("dates").match(/\d\d-\w{3}-\d{4}/g)?.at(-1) || "",
    type: all("nature").replace(/Metro\/UA/g, "").replace(/\s+/g, " ").trim(),
    sellers: parties(all("sellers")),
    buyers: parties(all("buyers")),
    value: (body[money + 1] ? join(body[money + 1].filter(i => i.x < 330)) : "").match(/(Rs|ரூ)\.\s*[\d,]+/u)?.[0].replace("ரூ", "Rs") || "",
    previous,
    propertyType: left["Property Type/"] || "",
    village: village || "",
    street: street.join(", "),
    survey: (right["Survey No./"] || surveyOfExtent || "").replace(/[\s,]+$/, ""),
    plot: (right["Plot No./"] || "").replace(/^[.\s-]+$/, ""),
    flat: right["Flat No./"] || "",
    building: left["Building Name/"] || "",
    extent: right["Property Extent/"] || extentOfSurvey || "",
  };
}

/** pages: for each page, its pieces of text as { s, x, y, w } with y measured from the foot. */
export function readEc(pages) {
  const drawn = pages.some(items => items.some(i => drawnOrder.test(i.s)));
  const lines = toLines(pages);
  const read = text => (drawn ? tamilOrder(text) : text.normalize("NFC"));
  // Join touching pieces into words first, so that a word stays whole in one column, and put each
  // word into reading order before anything is taken from it.
  for (const line of lines) {
    const words = [];
    for (const i of line) {
      const last = words.at(-1);
      // A list of parties ("1. …") stays apart from the cell before it, even where they touch.
      if (last && i.x - (last.x + last.w) <= 1.5 && !i.s.startsWith("1.")) {
        last.s += i.s;
        last.w = i.x + i.w - last.x;
      } else words.push({ ...i });
    }
    words.forEach(w => { w.s = read(w.s); });
    line.splice(0, line.length, ...words);
  }

  // Each entry's header ends at its "Consideration Value" row; walk up from there to find where it starts.
  const starts = [];
  lines.forEach((line, at) => {
    if (!isValueRow(line)) return;
    let top = at;
    while (top > 0 && !isValueRow(lines[top - 1]) && couldBeHeader(lines[top - 1])) top--;
    while (top < at && !startsHeader(lines[top])) top++;
    if (top < at) starts.push([top, at]);
  });
  const entries = starts.map(([top, at], n) => entry(lines.slice(top, at), lines.slice(at, starts[n + 1]?.[0] ?? lines.length))).filter(Boolean);

  // The first page says where the certificate was searched.
  const head = lines.slice(0, starts[0]?.[0] ?? lines.length).map(join).join("\n");
  const after = label => head.match(new RegExp(`${label}[^:\\n]*:\\s*([^\\n]*?)(?=\\s+(?:Date|Survey Details|Revenue Taluk)\\b|\\n|$)`))?.[1].trim() || "";
  return {
    certificate: /Encumbrance/i.test(head),
    sro: after("S\\.R\\.O"),
    village: after("Registration Village"),
    district: after("Revenue District"),
    taluk: after("Revenue Taluk"),
    survey: after("Survey Details"),
    period: head.match(/Search Period[^:\n]*:\s*([^\n]+)/)?.[1].trim() || "",
    entries,
  };
}

export async function readEcPdf(bytes) {
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = getDocument({ data: new Uint8Array(bytes), verbosity: 0 });
  try {
    const document = await task.promise;
    const pages = [];
    for (let n = 1; n <= Math.min(document.numPages, 300); n++) {
      const { items } = await (await document.getPage(n)).getTextContent();
      pages.push(items.map(i => ({ s: i.str, x: i.transform[4], y: i.transform[5], w: i.width })));
    }
    return readEc(pages);
  } finally {
    await task.destroy();
  }
}
