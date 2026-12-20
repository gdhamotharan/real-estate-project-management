import { useT } from "../i18n/index.jsx";

// What each chosen role of a step must hold. Numbers and choices can also have a lowest level.
export function NeedsPicker({ roles, skills, value, onChange, roleNeeds = {} }) {
  const t = useT();
  if (!skills.length) return null;
  const find = (role, skill) => value.find(n => n.role === role && n.skill === skill);
  const rest = (role, skill) => value.filter(n => !(n.role === role && n.skill === skill));
  const level = (role, d, n) => {
    const props = { value: n.minimum, "aria-label": `${t("Lowest level")}: ${t(d.name)}, ${t(role)}`, onChange: e => onChange([...rest(role, d.code), { ...n, minimum: e.target.value }]) };
    if (d.valueType === "choice") return <select {...props}><option value="">{t("Any level")}</option>{d.choices.map(c => <option key={c} value={c}>{t("at least")} {c}</option>)}</select>;
    return d.valueType === "number" ? <input type="number" step="any" placeholder={t("at least")} {...props} /> : null;
  };
  return roles.map(role => (
    <fieldset key={role} className="full checks wide"><legend>{t(role)}: {t("must hold")}</legend>
      {skills.map(d => {
        // What the role itself must hold is always asked for; the step can only add to it.
        const asked = (roleNeeds[role] ?? []).find(x => x.skill === d.code), own = find(role, d.code), n = own ?? (asked && { role, skill: d.code, minimum: asked.minimum });
        return <span key={d.code} className="need">
          <label className="check"><input type="checkbox" checked={!!n} disabled={!!asked} onChange={() => onChange(n ? rest(role, d.code) : [...value, { role, skill: d.code, minimum: "" }])} />{t(d.name)}{asked && <small> · {t("asked of the role")}</small>}</label>
          {n && (asked && !own ? asked.minimum && <small>{t("at least")} {asked.minimum}</small> : level(role, d, n))}
        </span>;
      })}
    </fieldset>
  ));
}

// The needs of roles that are still chosen; the others are dropped.
export const needsFor = (requires, roles) => requires.filter(n => roles.includes(n.role)).map(({ role, skill, minimum }) => ({ role, skill, minimum }));

// "Advocate: Bar enrolment, Deed reading (at least Good)", one line for each role. `name` gives a skill its name.
export function NeedsList({ requires, name }) {
  const t = useT(), roles = [...new Set(requires.map(n => n.role))];
  return roles.map(role => <span key={role} className="needline">{t(role)}: {requires.filter(n => n.role === role)
    .map(n => `${t(name(n))}${n.minimum ? ` (${t("at least")} ${n.minimum})` : ""}`).join(", ")}</span>);
}
