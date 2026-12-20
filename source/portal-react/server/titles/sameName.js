// Whether two names are spellings of one person: with and without initials, small spelling changes, Tamil and English.
// Every word must agree. The same rule as the .NET server's SameName, taken from PropDesk (server/src/domain/same-name.js).
const TA = { "க": "k", "ங": "n", "ச": "s", "ஞ": "n", "ட": "t", "ண": "n", "த": "t", "ந": "n", "ப": "p", "ம": "m", "ய": "", "ர": "r", "ல": "l", "வ": "v", "ழ": "l", "ள": "l", "ற": "r", "ன": "n", "ஜ": "s", "ஷ": "s", "ஸ": "s", "ஹ": "" };
const EN = { b: "p", f: "p", d: "t", g: "k", c: "k", q: "k", j: "s", z: "s", x: "ks", w: "v" };
// "K." and "கே." are the same initial; B/P and D/T are one letter in Tamil.
const LETTER = { "ஏ": "a", "ஈ": "e", "இ": "e", "ஐ": "i", "ஓ": "o", "ஆர்": "r", "எஸ்": "s", "எம்": "m", "எல்": "l", "என்": "n", "கே": "k", "பி": "p", "சி": "c", "டி": "t", "ஜி": "g", "ஜே": "j", "வி": "v", "யு": "u", b: "p", d: "t" };
const SKIP = /^(?:of|the|and|m|s|ஆப்|ஆஃப்|தி|private|pvt|limited|ltd)$/;
const COMPANY = /private|pvt|limited|\bltd\b|\bbank\b|வங்கி|பேங்க்|பாங்க்|லிமிடெட்/;
const RESPECT = /(?<=.)அம்மாள்$|^(?:ammal|ammaal|அம்மாள்)$/;
const tamil = s => /[\u0B80-\u0BFF]/.test(s);
const isInitial = w => [...w].length <= 2 || /^[\u0B85-\u0B94][\u0B95-\u0BB9]\u0BCD$/.test(w);

function sound(w) {
  const letters = tamil(w) ? [...w].map(c => TA[c] ?? "").filter(Boolean)
    : [...w.replace(/[^a-z]/g, "").replace(/sh|ch/g, "s").replace(/th/g, "t").replace(/zh/g, "l").replace(/ph/g, "p").replace(/[aeiouhy]/g, "")].map(c => EN[c] ?? c);
  let out = "", before = null;
  for (const c of letters) { if (c && c !== before) out += c; before = c; }
  return out;
}

const byCode = (a, b) => (a < b ? -1 : a > b ? 1 : 0);
function parse(key) {
  const text = key.normalize("NFC").toLowerCase(), firm = COMPANY.test(text);
  const all = text.replace(/\([^)]*\)/g, " ").split(/[\s.,\-/]+/).filter(w => w && !(firm && SKIP.test(w)) && !/^\p{Nd}+$/u.test(w))
    // "நீலாஅம்மாள்" is "நீலா" with a word of respect; "EK" is two initials.
    .map(w => w.replace(RESPECT, "")).filter(Boolean)
    .flatMap(w => /^[a-z]{2}$/.test(w) ? [...w] : [w]);
  const words = all.filter(w => !isInitial(w)).sort(byCode);
  return {
    tamil: tamil(words.join("")), initials: all.filter(isInitial).map(w => LETTER[w] ?? w).sort(byCode).join(" "),
    exact: words.join(" "), sound: words.map(sound).sort(byCode).join(" "),
  };
}

function alike(a, b) {
  if (!a.exact || !b.exact) return false;
  const size = a.sound.replace(/ /g, "").length;
  if (a.tamil !== b.tamil) return a.sound === b.sound && (size >= 5 ? !a.initials || !b.initials || a.initials === b.initials : size >= 3 && !!a.initials && a.initials === b.initials);
  if (a.initials && b.initials && a.initials !== b.initials) return false;
  // A short name sounds like many others; the same initials make it one person: "EK. அரிதாஸ்" and "ஈ.கே. ஹரிதாஸ்".
  return a.exact === b.exact || (a.sound === b.sound && (size >= 5 || (size >= 3 && !!a.initials && a.initials === b.initials)));
}

export const sameName = (a, b) => alike(parse(a), parse(b));
