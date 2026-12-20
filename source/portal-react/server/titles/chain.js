import { today } from "../clock.js";
import { sameName } from "./sameName.js";
// Reads recorded transfers into a chain and lists things a reviewer should look at.
// It never decides that a title is good or bad.
export const instrumentTypes = ["Sale deed", "Settlement deed", "Gift deed", "Partition deed", "Inheritance", "Release deed", "Rectification deed", "Other instrument"];

// "Mr. K. Balaji" and "k balaji" are the same person.
export const nameKey = name => name.toLowerCase().replace(/\b(mr|mrs|ms|thiru|tmt|selvi)\b\.?/g, " ").replace(/[^\p{L}\p{M}\p{N}]+/gu, " ").trim();
// In a deed, a number standing alone is the party's number in an older certificate, not part of the name.
// Only here: "Manager 6" and "Manager 8" are two accounts.
const partyKey = name => nameKey(name).replace(/(^| )\d{1,2}(?= |$)/g, "").trim();

function distance(a, b) {
  let row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(next[j - 1] + 1, row[j] + 1, row[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    row = next;
  }
  return row[b.length];
}
// Different keys that may still be one person: initials left out, or a small spelling change.
const alike = (a, b) => {
  const full = k => k.split(" ").filter(w => w.length > 1).join(" ");
  return a !== b && ((full(a) && full(a) === full(b)) || (Math.min(a.length, b.length) > 4 && distance(a, b) <= 2) || sameName(a, b));
};
// "60, 60/18" is survey 60; the property may name a list too.
const surveyBases = s => new Set(String(s).split(/[,;&]/).map(x => x.split("/")[0].trim()).filter(Boolean));
const sameSurvey = (a, b) => { const other = surveyBases(b); return [...surveyBases(a)].some(x => other.has(x)); };
// Withdrawn entries stay in the history but take no part in the chain.
export const inChain = list => list.filter(i => i.status !== "Withdrawn").sort((a, b) => a.date.localeCompare(b.date) || a.id.localeCompare(b.id));

export function analyse(property, instruments, day = today()) {
  const chain = inChain(instruments), observations = [], rootBefore = `${Number(day.slice(0, 4)) - 30}${day.slice(4)}`;
  const note = (severity, text, detail = "") => observations.push({ severity, text, detail });
  const acquired = new Map(), disposed = new Set(), names = new Map();

  for (const item of chain) {
    const ref = `${item.id} · ${item.type}`;
    for (const name of item.from) {
      const key = partyKey(name), earlier = acquired.get(key);
      if (!earlier) {
        const close = [...acquired.keys()].find(k => alike(k, key));
        // Taken as the same person: what that person received is what is passed on here.
        if (close) { note("Medium", "Names differ slightly between documents", `${names.get(close)} / ${name}`); disposed.add(close); }
        else if (chain.some(x => x.date > item.date && x.to.some(n => partyKey(n) === key))) note("High", "A transfer is dated before the transferor acquired the property", `${name} (${ref})`);
        // A title is searched for 30 years. Where the first deed on record is older, what came before it is not a gap.
        else if (item === chain[0] && item.date <= rootBefore) note("Low", "The chain starts with a deed more than 30 years old; earlier documents are not usually asked for", `${name} (${ref})`);
        else note("High", "No parent document shows how the transferor acquired the property", `${name} (${ref})`);
      } else {
        if (disposed.has(key)) note("Medium", "The same owner transfers again; check the shares", `${name} (${ref})`);
        if (item.extent && earlier.extent && item.extent > earlier.extent) note("High", "The extent transferred is larger than the extent received", `${item.extent} > ${earlier.extent} sq.ft (${ref})`);
      }
    }
    for (const name of [...item.from, ...item.to]) if (!names.has(partyKey(name))) names.set(partyKey(name), name);
    item.from.forEach(n => disposed.add(partyKey(n)));
    item.to.forEach(n => { acquired.set(partyKey(n), item); disposed.delete(partyKey(n)); });
    if (item.survey && !sameSurvey(item.survey, property.survey)) note("High", "Survey number differs from the property record", `${item.survey} / ${property.survey} (${ref})`);
    if (item.status === "Pending verification") note("Medium", "Entry is not yet verified", ref);
    if (item.status === "Disputed") note("High", "Entry is disputed", ref);
  }

  const holders = [...acquired.keys()].filter(k => !disposed.has(k)).map(k => names.get(k));
  if (chain.length && !holders.some(n => partyKey(n) === partyKey(property.owner)))
    note("High", "The registered owner is not the latest holder in the recorded chain", `${property.owner} / ${holders.join(", ") || "—"}`);
  return { chain, observations, holders, names };
}

// Each person in this property's chain, what they did, and where else they appear.
export function relationships({ chain, holders, names }, others) {
  return [...names].map(([key, name]) => ({
    name,
    current: holders.some(h => partyKey(h) === key),
    acquired: chain.filter(i => i.to.some(n => partyKey(n) === key)).map(i => i.id),
    transferred: chain.filter(i => i.from.some(n => partyKey(n) === key)).map(i => i.id),
    otherProperties: [...new Set(inChain(others).filter(i => [...i.from, ...i.to].some(n => partyKey(n) === key)).map(i => i.propertyId))],
  }));
}
