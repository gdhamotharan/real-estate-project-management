const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine", "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen", "Sixteen", "Seventeen", "Eighteen", "Nineteen"];
const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];
const below100 = n => (n < 20 ? ones[n] : [tens[Math.floor(n / 10)], ones[n % 10]].filter(Boolean).join(" "));

// Indian system: 854400 -> "Eight Lakhs Fifty Four Thousand Four Hundred".
export function words(n) {
  if (!Number.isInteger(n) || n < 0) return "";
  if (n === 0) return "Zero";
  const parts = [];
  const crore = Math.floor(n / 1e7), lakh = Math.floor(n / 1e5) % 100, thousand = Math.floor(n / 1000) % 100, hundred = Math.floor(n / 100) % 10, rest = n % 100;
  if (crore) parts.push(`${words(crore)} ${crore > 1 ? "Crores" : "Crore"}`);
  if (lakh) parts.push(`${below100(lakh)} ${lakh > 1 ? "Lakhs" : "Lakh"}`);
  if (thousand) parts.push(`${below100(thousand)} Thousand`);
  if (hundred) parts.push(`${ones[hundred]} Hundred`);
  if (rest) parts.push(below100(rest));
  return parts.join(" ");
}

export const rupees = n => `Rs.${n.toLocaleString("en-IN")}/-`;

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
// "2012-08-27" -> { day: 27, suffix: "th", month: "August", year: "2012", short: "27.08.2012" }
export function parts(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || "");
  if (!m) return null;
  const day = Number(m[3]);
  const suffix = day % 100 >= 11 && day % 100 <= 13 ? "th" : ["th", "st", "nd", "rd"][day % 10] || "th";
  return { day, suffix, month: months[Number(m[2]) - 1], year: m[1], short: `${m[3]}.${m[2]}.${m[1]}` };
}

// Things to look at before printing. `fields` are the ones the chosen template uses.
const optional = ["building", "advanceRef", "witness1", "witness2", "superArea", "parking", "flatBlock"];
export function review(d, fields, optionalKeys = new Set()) {
  const notes = [], num = k => Number(d[k]) || 0;
  const used = new Set(fields.map(f => f[0]));
  const missing = fields.filter(([k]) => !optional.includes(k) && !optionalKeys.has(k) && !String(d[k] ?? "").trim()).map(([, label]) => label);
  if (missing.length) notes.push({ text: "Still blank", detail: [...new Set(missing)] });
  // These are dropped from the wording when blank, which the reader should know.
  const dropped = fields.filter(([k]) => ["pattaNo", "newSurveyNo"].includes(k) && optionalKeys.has(k) && !String(d[k] ?? "").trim()).map(([, label]) => label);
  if (dropped.length) notes.push({ text: "Not mentioned because blank", detail: [...new Set(dropped)] });
  if (used.has("advance") && num("advance") > num("price")) notes.push({ text: "The advance is more than the sale price." });
  if (used.has("uds") && num("uds") > num("landArea")) notes.push({ text: "The undivided share is larger than the land extent." });
  const sides = ["northFt", "southFt", "eastFt", "westFt"].map(num);
  if (used.has("northFt") && sides.every(Boolean) && num("landArea")) {
    const area = ((sides[0] + sides[1]) / 2) * ((sides[2] + sides[3]) / 2);
    if (Math.abs(area - num("landArea")) > num("landArea") * 0.01) notes.push({ text: "The side measurements do not agree with the land extent." });
  }
  if (used.has("building") && d.siteType === "vacant house site" && String(d.building ?? "").trim()) notes.push({ text: "The site is called vacant, but a building is listed on it." });
  return notes;
}
