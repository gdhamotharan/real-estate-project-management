import { useState } from "react";
import { post, useApi } from "../api.js";
import { Card, EditPanel, Loading, Pill } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { StepChecks } from "./Checklist.jsx";

// A workflow step is chosen from the organization's tasks. Choosing one fills in who does it, the days and the checklist.
export function TaskPicker({ tasks, title, onChoose }) {
  const t = useT(), listed = tasks.some(x => x.title === title);
  return <label className="full">{t("Task")}<select required value={title} onChange={e => { const task = tasks.find(x => x.title === e.target.value); if (task) onChoose(task); }}>
    <option value="">{t("Choose a task")}</option>
    {title && !listed && <option value={title}>{t(title)}</option>}
    {tasks.map(x => <option key={x.code} value={x.title}>{t(x.title)}</option>)}
  </select><small className="statfoot">{t("Tasks are kept by an administrator under People, roles and skills.")}</small></label>;
}
// What a task gives a step.
export const fromTask = task => ({ title: task.title, roles: task.roles, days: task.days, valuation: task.valuation, shared: task.shared, approver: task.approver, checks: task.checks.map(c => ({ ...c })), requires: task.requires.map(n => ({ ...n })) });

const needLabel = (n, skills) => `${skills.find(s => s.code === n.skill)?.name ?? n.skill}${n.minimum ? ` (≥ ${n.minimum})` : ""}`;

// What whoever holds the role must have: up to five skills or certificates, each with a lowest level where it has levels.
function RoleForm({ role, skills, onSave, onCancel }) {
  const t = useT(), [values, setValues] = useState({ name: role?.name ?? "", description: role?.description ?? "", needs: role?.needs ?? [] });
  const set = change => setValues({ ...values, ...change }), need = (i, change) => set({ needs: values.needs.map((n, k) => (k === i ? { ...n, ...change } : n)) });
  return <form className="form" onSubmit={e => { e.preventDefault(); onSave({ ...values, needs: values.needs.filter(n => n.skill) }); }}>
    {!role && <label className="full">{t("Role name")}<input required maxLength={60} value={values.name} onChange={e => set({ name: e.target.value })} /></label>}
    <label className="full">{t("What this role does")}<input maxLength={200} value={values.description} onChange={e => set({ description: e.target.value })} /></label>
    {values.name !== "Project manager" && <fieldset className="full rolebox"><legend>{t("Whoever holds this role must have")}</legend>
      {values.needs.map((n, i) => {
        const d = skills.find(s => s.code === n.skill);
        return <div className="listrow" key={i}>
          <select aria-label={`${t("Skill or certificate")} ${i + 1}`} value={n.skill} onChange={e => need(i, { skill: e.target.value, minimum: "" })}>
            <option value="">{t("Choose")}</option>{skills.filter(s => s.code === n.skill || !values.needs.some(x => x.skill === s.code)).map(s => <option key={s.code} value={s.code}>{t(s.name)}</option>)}</select>
          <span className="rowend">
            {d?.valueType === "choice" && <select aria-label={`${t("Lowest level")} ${i + 1}`} value={n.minimum} onChange={e => need(i, { minimum: e.target.value })}><option value="">{t("Any level")}</option>{d.choices.map(c => <option key={c} value={c}>{t("at least")} {c}</option>)}</select>}
            {d?.valueType === "number" && <input aria-label={`${t("Lowest level")} ${i + 1}`} type="number" min="0" step="any" placeholder={t("at least")} value={n.minimum} onChange={e => need(i, { minimum: e.target.value })} />}
            <button type="button" className="btn" onClick={() => set({ needs: values.needs.filter((_, k) => k !== i) })}>{t("Remove")}</button></span>
        </div>;
      })}
      {values.needs.length < 5 && skills.length > values.needs.length && <button type="button" className="btn" onClick={() => set({ needs: [...values.needs, { skill: "", minimum: "" }] })}>{t("＋ Add a skill or certificate")}</button>}
      {!skills.length && <small className="statfoot">{t("No skills or certificates are defined yet. Add them under Skills and certificates first.")}</small>}
      <small className="statfoot">{t("Every step made for this role from now on asks for these, and only people who hold them can be assigned.")}</small>
    </fieldset>}
    <button className="btn primary">{t("Save role")}</button><button type="button" className="btn" onClick={onCancel}>{t("Cancel")}</button>
  </form>;
}

// The roles a person can hold on a project, and what each role must hold.
export function Roles({ run }) {
  const t = useT(), [version, setVersion] = useState(0), { data, error } = useApi("/catalogue", version), [open, setOpen] = useState(null), [kept, setKept] = useState(null);
  if (data && data !== kept) setKept(data);
  const shown = data ?? kept;
  if (!shown) return <Loading error={error} />;
  const save = (work, done) => run(work, done, () => setOpen(null)).then(() => setVersion(v => v + 1));
  return <Card title="Roles" aside={open === null && <button type="button" className="btn primary" onClick={() => setOpen("")}>{t("＋ Add a role")}</button>}>
    <p className="statfoot">{t("The roles a person can hold on a project. Say what each role must hold; steps for that role then ask for it.")}</p>
    {open === "" && <EditPanel title="New role"><RoleForm skills={shown.skills} onCancel={() => setOpen(null)} onSave={values => save(() => post("/catalogue/roles", values), "Saved.")} /></EditPanel>}
    {shown.roles.map(r => <div key={r.name}><div className="listrow">
      <div><b>{t(r.name)}</b> {r.standard ? <Pill>{t("Pre-defined")}</Pill> : <Pill tone="blue">{t("Your own")}</Pill>}
        <small>{[r.description, `${t("People in this role")}: ${r.people}`].filter(Boolean).join(" · ")}</small>
        <small>{t("Must hold")}: {r.needs.length ? r.needs.map(n => needLabel(n, shown.skills)).join(", ") : t("nothing in particular")}</small></div>
      <div className="rowend"><button type="button" className="btn" aria-label={`${t("Edit")} ${r.name}`} onClick={() => setOpen(r.name)}>{t("Edit")}</button>
        {!r.standard && !r.people && <button type="button" className="btn" aria-label={`${t("Remove")} ${r.name}`} onClick={() => save(() => post(`/catalogue/roles/${encodeURIComponent(r.name)}/remove`, {}), "Removed.")}>{t("Remove")}</button>}</div>
    </div>{open === r.name && <EditPanel title="Editing" name={t(r.name)}><RoleForm role={r} skills={shown.skills} onCancel={() => setOpen(null)} onSave={values => save(() => post("/catalogue/roles", values), "Saved.")} /></EditPanel>}</div>)}
  </Card>;
}

function TaskForm({ task, roles, onSave, onCancel }) {
  const t = useT(), [values, setValues] = useState(task ? { ...fromTask(task), code: task.code } : { title: "", roles: [], days: 5, valuation: false, shared: false, approver: "", checks: [], requires: [] });
  const set = change => setValues({ ...values, ...change }), choices = roles.filter(r => r !== "Project manager");
  const toggle = role => set({ roles: values.roles.includes(role) ? values.roles.filter(r => r !== role) : [...values.roles, role] });
  return <form className="form" onSubmit={e => { e.preventDefault(); onSave({ ...values, days: Number(values.days) || 0, requires: values.requires.filter(n => values.roles.includes(n.role)), checks: values.checks.filter(c => c.text.trim()) }); }}>
    <label className="full">{t("Task name")}<input required maxLength={100} value={values.title} onChange={e => set({ title: e.target.value })} /></label>
    <label>{t("Working days")}<input type="number" min={0} max={250} value={values.days} onChange={e => set({ days: e.target.value })} /><small className="statfoot">{t("0: no due date is set")}</small></label>
    <fieldset className="full checks wide"><legend>{t("Who can do this step")}</legend>
      {choices.map(r => <label key={r} className="check"><input type="checkbox" checked={values.roles.includes(r)} onChange={() => toggle(r)} />{t(r)}</label>)}
    </fieldset>
    <StepChecks roles={roles} value={values} onChange={v => set({ approver: v.approver, checks: v.checks })} />
    <label className="check full"><input type="checkbox" checked={values.valuation} onChange={e => set({ valuation: e.target.checked })} />{t("This step records a value in rupees")}</label>
    {!values.valuation && <label className="check full"><input type="checkbox" checked={values.shared} onChange={e => set({ shared: e.target.checked })} />{t("Its documents are open to the whole team")}</label>}
    <button className="btn primary">{t("Save task")}</button><button type="button" className="btn" onClick={onCancel}>{t("Cancel")}</button>
  </form>;
}

// The tasks a workflow step is chosen from. The pre-defined ones are fixed; the organization adds its own.
export function Tasks({ run }) {
  const t = useT(), [version, setVersion] = useState(0), { data, error } = useApi("/catalogue", version), [open, setOpen] = useState(null), [kept, setKept] = useState(null);
  if (data && data !== kept) setKept(data);
  const shown = data ?? kept;
  if (!shown) return <Loading error={error} />;
  const roles = shown.roles.map(r => r.name);
  const save = (work, done) => run(work, done, () => setOpen(null)).then(() => setVersion(v => v + 1));
  return <Card title="Tasks" aside={open === null && <button type="button" className="btn primary" onClick={() => setOpen("")}>{t("＋ Add a task")}</button>}>
    <p className="statfoot">{t("A step of a workflow is chosen from these tasks. Each says who can do it, how many working days it takes and what must be ticked.")}</p>
    {open === "" && <EditPanel title="New task"><TaskForm roles={roles} onCancel={() => setOpen(null)} onSave={values => save(() => post("/catalogue/tasks", values), "Saved.")} /></EditPanel>}
    {shown.tasks.map(x => <div key={x.code}><div className="listrow">
      <div><b>{t(x.title)}</b> {x.standard ? <Pill>{t("Pre-defined")}</Pill> : <Pill tone="blue">{t("Your own")}</Pill>}
        <small>{[`${t("Role")}: ${x.roles.map(t).join(" / ")}`, `${x.days} ${t("working days")}`, x.checks.length > 0 && `${t("Checklist")}: ${x.checks.length}`, x.approver && `${t("Approved by")}: ${t(x.approver)}`, x.valuation && t("records a value")].filter(Boolean).join(" · ")}</small></div>
      {!x.standard && <div className="rowend"><button type="button" className="btn" aria-label={`${t("Edit")} ${x.title}`} onClick={() => setOpen(x.code)}>{t("Edit")}</button>
        <button type="button" className="btn" aria-label={`${t("Remove")} ${x.title}`} onClick={() => save(() => post(`/catalogue/tasks/${encodeURIComponent(x.code)}/remove`, {}), "Removed.")}>{t("Remove")}</button></div>}
    </div>{open === x.code && <EditPanel title="Editing" name={t(x.title)}><TaskForm task={x} roles={roles} onCancel={() => setOpen(null)} onSave={values => save(() => post("/catalogue/tasks", values), "Saved.")} /></EditPanel>}</div>)}
  </Card>;
}
