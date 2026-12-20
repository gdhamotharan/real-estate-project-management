// Reads the text copied from the Patta page of the Tamil Nadu eservices site. What is not found is left empty.
const relationNames = { "மனைவி": "Wife of", "கணவர்": "Husband of", "மகன்": "Son of", "மகள்": "Daughter of", "தந்தை": "Father of", "தாய்": "Mother of", "காப்பாளர்": "Guardian of" };
export const relationList = Object.values(relationNames);
const relations = Object.keys(relationNames).join("|");
const units = "Hectare - Are";
// The order of the three extent and tax column pairs on the page.
const landTypes = ["Dry (Punjai)", "Wet (Nanjai)", "Other"];

export function readPattaText(source) {
  const text = String(source).replace(/\r/g, "").replace(/ /g, " ");
  const find = pattern => text.match(pattern)?.[1].trim() ?? "";
  // "மாவட்டம்" (district) ends with "வட்டம்" (taluk), so the taluk must not follow "மா".
  const value = label => new RegExp(`${label}\\s*:\\s*([^\\t\\n]+?)(?=\\t|\\n| {2,}| வட்டம்\\s*:| பட்டா எண்|$)`);

  const table = text.indexOf("புல எண்");
  const note = text.indexOf("குறிப்பு :", table);
  const head = text.slice(Math.max(text.indexOf("உரிமையாளர்கள் பெயர்"), 0), table < 0 ? undefined : table);
  const rows = table < 0 ? "" : text.slice(table, note < 0 ? undefined : note);

  // Each owner row is: number, relative's name, relation, owner's name.
  const owner = new RegExp(`(?:^|\\n)\\s*\\d+\\.\\s+(.+?)\\s+(${relations})\\s+(.+?)(?=\\s+-(?:\\s|$)|[ \\t]*(?:\\n|$))`, "g");
  const owners = [...head.matchAll(owner)].map(([, relative, relation, name]) => ({ name: name.trim(), relation: relationNames[relation], relative: relative.trim() }));

  const pair = "(\\d+\\s*-\\s*\\d+(?:\\.\\d+)?|--)\\s+(\\d+(?:\\.\\d+)?|--)";
  const row = new RegExp(`(?:^|\\n)[ \\t]*(\\d+)\\s+([0-9A-Za-z]+|-)\\s+${pair}\\s+${pair}\\s+${pair}`, "g");
  const lines = [...rows.matchAll(row)].flatMap(([, survey, subdivision, ...cells]) =>
    landTypes.flatMap((landType, i) => (cells[i * 2] === "--" ? [] : [{
      survey, subdivision: subdivision === "-" ? "" : subdivision, landType, extent: cells[i * 2], tax: cells[i * 2 + 1] === "--" ? "" : cells[i * 2 + 1],
    }])));

  return {
    district: find(value("மாவட்டம்")),
    taluk: find(value("(?<!மா)வட்டம்")),
    village: find(value("வருவாய் கிராமம்")),
    pattaNo: find(/பட்டா எண்\s*:\s*(\d+)/),
    owners,
    unit: lines.length ? units : "",
    lines,
    reference: find(/(P\/\d+(?:\/\d+)+)/),
    signedBy: find(/Digitally signed\s*:\s*([^\t\n]+)/),
    signedOn: find(/Digitally signed[^]*?(\d{2}\/\d{2}\/\d{4})/),
  };
}
