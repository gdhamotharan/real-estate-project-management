// What a role of a step needs, and whether a person has it. The .NET API has the same rules in Services/SkillRules.cs.
// A need is { role, skill, minimum }: whoever does the step in that role holds the skill, at that level or above.
// Levels exist for numbers and for choices; choices are listed from the lowest to the highest.
export const MAX_NEEDS = 5;

// Needs saved before they were kept by role are plain codes and apply to every role of the step.
export const needsOf = (requires, roles) => (requires ?? [])
  .map(n => (typeof n === "string" ? { role: "", skill: n, minimum: "" } : n))
  .flatMap(n => (n.role ? [n] : roles.map(role => ({ ...n, role }))))
  .filter(n => roles.includes(n.role))
  .map(n => ({ role: n.role, skill: n.skill, minimum: n.minimum ?? "" }))
  .sort((a, b) => roles.indexOf(a.role) - roles.indexOf(b.role) || (a.skill < b.skill ? -1 : a.skill > b.skill ? 1 : 0));

const isNumber = v => v !== "" && Number.isFinite(Number(v));

// Checks what was entered. Returns { needs } or { error }.
export function readNeeds(given, roles, definitions) {
  const clean = v => (typeof v === "string" ? v.trim().slice(0, 100) : "");
  const asked = (Array.isArray(given) ? given : []).map(n => (typeof n === "string" ? { role: "", skill: clean(n), minimum: "" }
    : { role: clean(n?.role), skill: clean(n?.skill), minimum: clean(n?.minimum) }));
  for (const n of asked) {
    const d = definitions.find(x => x.code === n.skill);
    if (!d) return { error: "Choose a skill or certificate that is defined" };
    if (n.role && !roles.includes(n.role)) return { error: "A skill can be asked only of a role of its step" };
    if (!n.minimum) continue;
    if (d.valueType === "number" ? !isNumber(n.minimum) : d.valueType === "choice" ? !d.choices.includes(n.minimum) : true)
      return { error: "Choose a lowest level that this skill has" };
  }
  const needs = needsOf(asked, roles);
  if (new Set(needs.map(n => `${n.role}|${n.skill}`)).size < needs.length) return { error: "List each skill once for a role" };
  if (roles.some(r => needs.filter(n => n.role === r).length > MAX_NEEDS)) return { error: "A role can need five skills" };
  return { needs };
}

export const holds = (grant, day) => (!grant.validFrom || grant.validFrom <= day) && (!grant.validTo || grant.validTo >= day);

const meets = (grant, need, d, day) => grant.definition === need.skill && holds(grant, day) && (!need.minimum
  || (d?.valueType === "number" ? Number(grant.value) >= Number(need.minimum)
    : d?.valueType === "choice" && d.choices.indexOf(grant.value) >= d.choices.indexOf(need.minimum)));

// The role in which a person can do a step: the first with nothing missing, else the one that misses least.
// Null when they hold none of its roles. `found` names the record that meets each need: the one that lasts longest.
export function matchSkills({ person, held, roles, requires, day, grants, definitions }) {
  const needs = needsOf(requires, roles), own = grants.filter(g => g.person === person);
  const lasts = g => g.validTo || "9999";
  return roles.filter(r => held.includes(r)).map(role => {
    const found = [], missing = [];
    for (const need of needs.filter(n => n.role === role)) {
      const d = definitions.find(x => x.code === need.skill);
      const best = own.filter(g => meets(g, need, d, day)).sort((a, b) => (lasts(a) < lasts(b) ? 1 : lasts(a) > lasts(b) ? -1 : a.id - b.id))[0];
      if (best) found.push({ role, skill: need.skill, grant: best.id, person, day }); else missing.push(need);
    }
    return { role, found, missing };
  }).reduce((best, x) => (!best || x.missing.length < best.missing.length ? x : best), null);
}
