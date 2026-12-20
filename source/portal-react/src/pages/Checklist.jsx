import { useT } from "../i18n/index.jsx";

// The items to be done before a step is submitted, and the role that approves it.
export function StepChecks({ roles, value, onChange }) {
  const t = useT(), checks = value.checks ?? [];
  const set = list => onChange({ ...value, checks: list });
  return <>
    <label className="full">{t("Approved by")}<select value={value.approver ?? ""} onChange={e => onChange({ ...value, approver: e.target.value })}>
      <option value="">{t("Project manager")}</option>
      {roles.filter(r => r !== "Project manager").map(r => <option key={r} value={r}>{t(r)}</option>)}
    </select></label>
    <fieldset className="full checks wide"><legend>{t("Checklist")}</legend>
      {checks.map((c, i) => <div className="listrow" key={i}>
        <input aria-label={`${t("Checklist")} ${i + 1}`} maxLength={150} value={c.text} onChange={e => set(checks.map((x, n) => (n === i ? { ...x, text: e.target.value } : x)))} />
        <span className="rowend"><label className="check"><input type="checkbox" checked={c.required} onChange={e => set(checks.map((x, n) => (n === i ? { ...x, required: e.target.checked } : x)))} />{t("Required")}</label>
          <button type="button" className="btn" onClick={() => set(checks.filter((_, n) => n !== i))}>{t("Remove")}</button></span>
      </div>)}
      {checks.length < 15 && <button type="button" className="btn" onClick={() => set([...checks, { text: "", required: true }])}>{t("＋ Add an item")}</button>}
      <small className="statfoot">{t("The person ticks these when submitting. A required item must be ticked.")}</small>
    </fieldset>
  </>;
}
