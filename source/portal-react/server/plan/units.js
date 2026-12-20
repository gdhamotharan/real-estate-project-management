// Land extents. Every extent is kept in square feet; a project chooses how it is entered and shown.
// The state decides the usual unit: Karnataka counts 40 guntas to the acre, Tamil Nadu 100 cents to the acre.
// The pages use this file too, so it uses nothing that only Node has.
export const SQFT = { acre: 43560, gunta: 1089, cent: 435.6, hectare: 107639.104, sqm: 10.7639104, sqft: 1 };

// `parts`: the boxes a person fills, largest first. `per`: how many of the second part make one of the first.
export const unitSystems = {
  "acre-gunta": { label: "Acres and guntas", parts: [["acre", "ac"], ["gunta", "g"]], per: 40 },
  "acre-cent": { label: "Acres and cents", parts: [["acre", "ac"], ["cent", "c"]], per: 100 },
  hectare: { label: "Hectares", parts: [["hectare", "ha"]] },
  sqm: { label: "Square metres", parts: [["sqm", "sq m"]] },
  sqft: { label: "Square feet", parts: [["sqft", "sq ft"]] },
};

// What a state usually asks for on each survey number before its title can be called clear.
export const states = {
  Karnataka: { unit: "acre-gunta", documents: ["Record of rights (RTC)", "Mutation register extract", "Encumbrance certificate (30 years)", "Survey sketch (tippani)", "11E sketch", "Parent deeds", "Family tree", "Tax paid receipts"] },
  "Tamil Nadu": { unit: "acre-cent", documents: ["Patta", "Chitta and adangal", "A-register extract", "Encumbrance certificate (30 years)", "Field measurement book sketch", "Parent deeds", "Legal heir certificate", "Tax paid receipts"] },
  Other: { unit: "acre-cent", documents: ["Record of rights", "Encumbrance certificate (30 years)", "Survey sketch", "Parent deeds", "Tax paid receipts"] },
};
export const stateOf = name => states[name] ?? states.Other;

const round = (n, places) => { const f = 10 ** places; return Math.round(n * f) / f; };
export const acres = sqft => (Number(sqft) || 0) / SQFT.acre;

// The boxes for an extent: [12, 20] for 12 acres 20 guntas.
export function split(sqft, system = "acre-gunta") {
  const s = unitSystems[system] ?? unitSystems["acre-gunta"], value = Math.max(0, Number(sqft) || 0);
  if (s.parts.length === 1) return [round(value / SQFT[s.parts[0][0]], s.parts[0][0] === "hectare" ? 4 : 2)];
  // Worked out in the small unit, so 39.999 guntas never shows as "0 ac 40 g".
  const small = round(value / SQFT[s.parts[1][0]], 2), whole = Math.floor(small / s.per + 1e-9);
  return [whole, round(small - whole * s.per, 2)];
}

// Square feet from the boxes; null when a box is not a number or the small part is a whole large one or more.
export function join(values, system = "acre-gunta") {
  const s = unitSystems[system] ?? unitSystems["acre-gunta"];
  const read = values.slice(0, s.parts.length).map(v => (v === "" || v === undefined || v === null ? 0 : Number(v)));
  if (read.some(n => !Number.isFinite(n) || n < 0)) return null;
  if (s.parts.length === 2 && read[1] >= s.per) return null;
  return round(read.reduce((sum, n, i) => sum + n * SQFT[s.parts[i][0]], 0), 2);
}

// "12 ac 20 g", "4.5000 ha". Nothing recorded is a dash, never a zero.
export function shown(sqft, system = "acre-gunta") {
  if (sqft === null || sqft === undefined || sqft === "") return "—";
  const s = unitSystems[system] ?? unitSystems["acre-gunta"], values = split(sqft, system);
  if (s.parts.length === 1) return `${values[0].toLocaleString("en-IN")} ${s.parts[0][1]}`;
  return values[1] ? `${values[0].toLocaleString("en-IN")} ${s.parts[0][1]} ${values[1]} ${s.parts[1][1]}` : `${values[0].toLocaleString("en-IN")} ${s.parts[0][1]}`;
}

// An extent sent to the API: square feet, or nothing.
export const readExtent = v => { if (v === "" || v === null || v === undefined) return 0; const n = Number(v); return Number.isFinite(n) && n >= 0 && n <= 5e9 ? round(n, 2) : null; };
