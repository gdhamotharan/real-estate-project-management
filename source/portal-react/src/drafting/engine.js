// Turns template text and the entered details into blocks to display.
//
// One paragraph per block, separated by a blank line. Line starts:
//   "# "  title      "## "  schedule heading      "^"  centred paragraph
//   "@boundaries"  "@measurements"  "@witnesses"  "@signatures A, B"
// Inside text:
//   **bold**
//   {{key}}  {{date:key}}  {{longdate:key}}  {{money:key}}  {{money:balance}}
//   {{party:vendor}} (name, relation, age and address)  {{she}}  {{her}}
//   {{#if key}} ... {{/if}}   keys starting "has" become a tick box in the form
import { parts, rupees, words } from "../agreement/format.js";

const TAG = /\{\{\s*(#if\s+[A-Za-z]\w*|\/if|(?:(?:date|longdate|money|party):)?[A-Za-z]\w*)\s*\}\}/g;
const isToggle = key => /^has[A-Z]/.test(key);
const personKeys = p => ["Title", "Name", "Relation", "RelationName", "Age", "Address"].map(s => p + s);
const boundaryKeys = ["north", "south", "east", "west"];
const sideKeys = ["northFt", "southFt", "eastFt", "westFt"];
const filled = v => String(v ?? "").trim() !== "" && v !== false;

// Removes the parts whose condition is not met.
function conditions(body, values) {
  const out = [], stack = [];
  let last = 0;
  const visible = () => stack.every(Boolean);
  for (const match of body.matchAll(TAG)) {
    const tag = match[1];
    if (!tag.startsWith("#if") && tag !== "/if") continue;
    if (visible()) out.push(body.slice(last, match.index));
    last = match.index + match[0].length;
    if (tag === "/if") stack.pop();
    else stack.push(filled(values[tag.split(/\s+/)[1]]));
  }
  if (visible()) out.push(body.slice(last));
  return out.join("");
}

// The details a template asks for, so the form shows only those.
export function fieldsUsed(body, values) {
  const keys = new Set(), toggles = new Set(), optional = new Set(); // optional: details a condition tests
  const stack = [];
  const add = key => !stack.includes(false) && keys.add(key);
  for (const line of body.split("\n")) {
    if (line.startsWith("@boundaries")) boundaryKeys.forEach(add);
    if (line.startsWith("@measurements")) { sideKeys.forEach(add); add("landArea"); }
    if (line.startsWith("@witnesses")) ["witness1", "witness2"].forEach(add);
    for (const match of line.matchAll(TAG)) {
      const tag = match[1];
      if (tag === "/if") stack.pop();
      else if (tag.startsWith("#if")) {
        const key = tag.split(/\s+/)[1];
        if (isToggle(key)) { toggles.add(key); stack.push(!!values[key]); } else { add(key); optional.add(key); stack.push(true); }
      } else {
        const [format, key] = tag.includes(":") ? tag.split(":") : ["", tag];
        if (format === "party") personKeys(key).forEach(add);
        else if (key === "balance") ["price", "advance"].forEach(add);
        else if (key === "she" || key === "her") add("vendorPronoun");
        else add(key);
      }
    }
  }
  return { keys, toggles, optional };
}

const BLANK = "__________";

function resolve(tag, d) {
  const [format, key] = tag.includes(":") ? tag.split(":") : ["", tag];
  const blank = (text = BLANK) => [{ t: text, blank: true }];
  const plain = k => (filled(d[k]) ? [{ t: String(d[k]).trim().replace(/ - /g, " – ") }] : blank());

  if (format === "party") {
    const value = k => plain(key + k);
    return [
      { t: d[`${key}Title`] ?? "", b: true }, ...value("Name").map(s => ({ ...s, b: true })),
      { t: `, ${d[`${key}Relation`] ?? "son of"} Mr.` }, ...value("RelationName"),
      { t: ", aged about " }, ...value("Age"), { t: " years, residing at " }, ...value("Address"),
    ];
  }
  if (format === "date") return parts(d[key]) ? [{ t: parts(d[key]).short }] : blank();
  if (format === "longdate") {
    const p = parts(d[key]);
    return p ? [{ t: String(p.day) }, { t: p.suffix, sup: true }, { t: ` day of ${p.month} ${p.year}` }] : blank("____ day of ________ ______");
  }
  if (format === "money") {
    const price = Number(d.price) || 0;
    const known = key === "balance" ? price > 0 : filled(d[key]) && Number(d[key]) >= 0;
    if (!known) return blank(`Rs.${BLANK}`);
    const n = Math.round(key === "balance" ? Math.max(price - (Number(d.advance) || 0), 0) : Number(d[key]));
    return [{ t: rupees(n), b: true }, { t: ` (Rupees ${words(n)} only)` }];
  }
  if (key === "she") return [{ t: d.vendorPronoun === "he" ? "he" : "she" }];
  if (key === "her") return [{ t: d.vendorPronoun === "he" ? "his" : "her" }];
  return plain(key);
}

// Splits a line into styled segments. Values are inserted after parsing, so they are never read as template syntax.
function inline(text, values) {
  const segments = [];
  let bold = false;
  text.split("**").forEach((piece, i) => {
    if (i) bold = !bold;
    let last = 0;
    for (const match of piece.matchAll(TAG)) {
      segments.push({ t: piece.slice(last, match.index), b: bold });
      segments.push(...resolve(match[1], values).map(s => ({ ...s, b: s.b || bold })));
      last = match.index + match[0].length;
    }
    segments.push({ t: piece.slice(last), b: bold });
  });
  return segments.filter(s => s.t);
}

export function render(body, values) {
  return conditions(body.replace(/\r/g, ""), values).split(/\n\s*\n/).map(s => s.trim()).filter(Boolean).map(block => {
    if (block.startsWith("## ")) return { type: "h2", segments: inline(block.slice(3), values) };
    if (block.startsWith("# ")) return { type: "h1", segments: inline(block.slice(2), values) };
    if (block.startsWith("^")) return { type: "center", segments: inline(block.slice(1), values) };
    if (block === "@boundaries") return { type: "boundaries", rows: ["North", "South", "East", "West"].map(side => [side, inline(`{{${side.toLowerCase()}}}`, values)]) };
    if (block === "@measurements") return {
      type: "measurements",
      rows: [["East to West on the Northern Side", "northFt"], ["East to West on the Southern Side", "southFt"], ["North to South on the Eastern Side", "eastFt"], ["North to South on the Western Side", "westFt"]].map(([label, k]) => [label, inline(`{{${k}}}`, values)]),
      total: inline("In all admeasuring an extent of {{landArea}} square feet of land.", values),
    };
    if (block.startsWith("@signatures")) return { type: "signatures", names: block.slice(11).split(",").map(s => s.trim()).filter(Boolean) };
    if (block === "@witnesses") return { type: "witnesses", names: [values.witness1 || "", values.witness2 || ""] };
    return { type: "p", segments: inline(block, values) };
  });
}
