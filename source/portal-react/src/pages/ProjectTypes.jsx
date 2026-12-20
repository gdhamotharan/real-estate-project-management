import { useState } from "react";
import { TaskPicker, fromTask } from "./RolesAndTasks.jsx";
import { Link } from "react-router-dom";
import { post, useApi } from "../api.js";
import { Card, Heading, Loading, Pill, useUi, EditPanel } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { StageList, StagePicker, placeStage, runOf } from "./Stages.jsx";
import { Holidays } from "./Holidays.jsx";
import { StepChecks } from "./Checklist.jsx";
import { NeedsList, NeedsPicker, needsFor } from "./Needs.jsx";

const blankStep = (stage = 1) => ({ title: "", stage: `${stage}`, scope: "property", roles: [], kinds: [], requires: [], valuation: false, shared: false, days: 5, approver: "", checks: [] });
const stepsOf = type => type.steps.map(s => ({ ...s, stage: `${s.stage}`, kinds: s.kinds ?? [], requires: s.requires ?? [], days: s.days ?? 0, approver: s.approver ?? "", checks: s.checks ?? [] }));
// Editing a custom type keeps it as it is; a new one can start from nothing or from any type, which is only a starting point.
const fromType = type => ({ code: type.code, name: type.name, description: type.description, basedOn: type.basedOn, steps: stepsOf(type) });
const fromBase = base => ({ name: `${base.name} (custom)`, description: base.description, basedOn: base.code, steps: stepsOf(base) });

// One step of a type: what it is called, when it runs, who does it, and which properties it applies to.
function StepRow({ step, name, others, roles, kinds, skills, tasks = [], roleNeeds = {}, onChange, onPlace, onRemove }) {
  const t = useT();
  const set = change => onChange({ ...step, ...change });
  const flip = (list, value) => (list.includes(value) ? list.filter(x => x !== value) : [...list, value]);
  return (
    <div className="typestep">
      <div className="form">
        {tasks.length > 0 ? <TaskPicker tasks={tasks} title={step.title} onChoose={task => set(fromTask(task))} />
          : <label>{t("Step name")}<input required maxLength={100} value={step.title} onChange={e => set({ title: e.target.value })} /></label>}
        <label>{t("Applies to")}<select value={step.scope} onChange={e => set({ scope: e.target.value })}>
          <option value="property">{t("Each property")}</option>
          <option value="project">{t("The whole project")}</option>
        </select></label>
        <StagePicker name={name} others={others} value={runOf(Number(step.stage), others.map(s => Number(s.stage)))} onChange={onPlace} />
        <label>{t("Working days")}<input type="number" min={0} max={250} value={step.days} onChange={e => set({ days: e.target.value })} /><small className="statfoot">{t("0: no due date is set")}</small></label>
        <fieldset className="full checks wide"><legend>{t("Who can do this step")}</legend>
          {roles.map(r => <label key={r} className="check"><input type="checkbox" checked={step.roles.includes(r)} onChange={() => set({ roles: flip(step.roles, r) })} />{t(r)}</label>)}
        </fieldset>
        <NeedsPicker roles={step.roles} skills={skills} roleNeeds={roleNeeds} value={step.requires} onChange={requires => set({ requires })} />
        <StepChecks roles={["Project manager", ...roles]} value={step} onChange={v => set({ approver: v.approver, checks: v.checks })} />
        {step.scope === "property" && !!kinds.length && <fieldset className="full checks"><legend>{t("Only for these kinds of property (none chosen: all)")}</legend>
          {kinds.map(k => <label key={k} className="check"><input type="checkbox" checked={step.kinds.includes(k.toLowerCase())} onChange={() => set({ kinds: flip(step.kinds, k.toLowerCase()) })} />{k}</label>)}
        </fieldset>}
        <label className="check full"><input type="checkbox" checked={step.valuation} onChange={e => set({ valuation: e.target.checked })} />{t("This step records a value in rupees")}</label>
        {!step.valuation && <label className="check full"><input type="checkbox" checked={step.shared} onChange={e => set({ shared: e.target.checked })} />{t("Its documents are open to the whole team")}</label>}
        <button type="button" className="btn" onClick={onRemove}>{t("Remove step")}</button>
      </div>
    </div>
  );
}

function Editor({ type, base, types, roles, kinds, skills, tasks, roleNeeds, onSave, onCancel }) {
  const t = useT();
  const [values, setValues] = useState(type ? fromType(type) : base ? fromBase(base) : { name: "", description: "", basedOn: "", steps: [blankStep()] });
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const setStep = (i, step) => setValues({ ...values, steps: values.steps.map((s, n) => (n === i ? step : s)) });
  // The other steps make room, so nobody has to number the steps.
  const place = (i, { run, at }) => {
    const placed = placeStage(run, at, values.steps.filter((_, n) => n !== i).map(s => Number(s.stage)));
    if (!placed) return setError("Choose when the step runs");
    setValues({ ...values, steps: values.steps.map((s, n) => ({ ...s, stage: `${n === i ? placed.stage : placed.move(Number(s.stage))}` })) });
  };
  const nextStage = Math.min(20, Math.max(0, ...values.steps.map(s => Number(s.stage))) + 1);
  const submit = async event => {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      await onSave({ ...values, steps: values.steps.map(s => ({ ...s, stage: Number(s.stage), days: Number(s.days) || 0, requires: needsFor(s.requires, s.roles) })) });
    } catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <form className="form" onSubmit={submit}>
      {!type && <label className="full">{t("Start from")}<select value={values.basedOn} onChange={e => {
        const chosen = types.find(x => x.code === e.target.value);
        setValues(chosen ? { ...values, basedOn: chosen.code, steps: stepsOf(chosen), description: values.description || chosen.description } : { ...values, basedOn: "", steps: [blankStep()] });
      }}>
        <option value="">{t("Nothing: a blank type")}</option>
        {types.map(x => <option key={x.code} value={x.code}>{t(x.name)}</option>)}
      </select></label>}
      <label>{t("Name of the project type")}<input required maxLength={80} value={values.name} onChange={e => setValues({ ...values, name: e.target.value })} /></label>
      <label>{t("Description")}<input maxLength={300} value={values.description} onChange={e => setValues({ ...values, description: e.target.value })} /></label>
      <p className="statfoot full">{t("Projects already made keep the steps they have. A change applies to projects made afterwards.")}</p>
      {!!values.basedOn && !type && <p className="statfoot full">{t("The steps below are copied from the type you started from. Changing them does not change that type.")}</p>}
      <div className="full">
        {values.steps.map((s, i) => <StepRow key={i} name={`run-${type?.code ?? "new"}-${i}`} others={values.steps.filter((_, n) => n !== i)} onPlace={p => place(i, p)} step={s} roles={roles} kinds={kinds} skills={skills} tasks={tasks} roleNeeds={roleNeeds} onChange={step => setStep(i, step)}
          onRemove={() => setValues({ ...values, steps: values.steps.filter((_, n) => n !== i) })} />)}
        <button type="button" className="btn mt" onClick={() => setValues({ ...values, steps: [...values.steps, blankStep(nextStage)] })}>{t("＋ Add step")}</button>
      </div>
      {error && <p className="error full" role="alert">{t(error)}</p>}
      <button className="btn primary" disabled={busy}>{t("Save project type")}</button>
      <button type="button" className="btn" onClick={onCancel}>{t("Cancel")}</button>
    </form>
  );
}

export function ProjectTypes() {
  const t = useT(), { toast } = useUi();
  const [version, setVersion] = useState(0), [editing, setEditing] = useState(""), [from, setFrom] = useState("");
  const { data, error } = useApi("/project-types", version);
  const skills = useApi("/attributes", version).data?.definitions ?? [];
  if (!data) return <Loading error={error} />;
  const reload = () => { setEditing(""); setVersion(v => v + 1); };
  const save = async values => { await post("/project-types", values); toast("Project type saved."); reload(); };
  const remove = async type => {
    try { await post(`/project-types/${type.code}/remove`, {}); toast("Project type removed."); reload(); }
    catch (e) { toast(e.message); }
  };
  return <>
    <Heading title="Project types" sub="Pre-defined types are fixed. Make a custom type from nothing or from any type, and change its steps. A step can be for each property or the whole project, and can be limited to some kinds of property.">
      <Link className="btn" to="/projects">{t("All projects")}</Link>
      <button type="button" className="btn primary" onClick={() => { setFrom(""); setEditing("new"); }}>{t("＋ New custom type")}</button>
    </Heading>
    {editing === "new" && <Card title="New custom type" className="mb"><Editor key={from} base={data.items.find(x => x.code === from)} types={data.items} roles={data.roles} kinds={data.kinds} skills={skills} tasks={data.tasks} roleNeeds={data.roleNeeds} onSave={save} onCancel={() => setEditing("")} /></Card>}
    <Holidays />
    {data.items.map(type => (
      <Card key={type.code} title={t(type.name)} className="mb" aside={<span>
        {type.builtin ? <Pill>{t("Pre-defined")}</Pill> : <Pill tone="blue">{t("Custom")}</Pill>}
        {" "}<span className="statfoot">{type.inUse} {t("projects")}</span>
      </span>}>
        <p className="statfoot">{t(type.description)}{type.basedOnName && <> · {t("Based on")} {t(type.basedOnName)}</>}</p>
        {editing === type.code
          ? <EditPanel title="Editing this type"><Editor type={type} types={data.items} roles={data.roles} kinds={data.kinds} skills={skills} tasks={data.tasks} roleNeeds={data.roleNeeds} onSave={save} onCancel={() => setEditing("")} /></EditPanel>
          : <>
            <StageList steps={type.steps}>{(s, i) => (
              <li className="step" key={i}>
                <b>{i + 1}. {t(s.title)}</b>
                <p className="statfoot">
                  {t(s.scope === "property" ? "Each property" : "The whole project")} · {t("Role")}: {s.roles.map(t).join(" / ")}{s.days > 0 && <> · {s.days} {t("working days")}</>}
                  {s.kinds.length > 0 && <> · {t("Only for")}: {s.kinds.join(", ")}</>}
                </p>
                {(s.checks?.length > 0 || s.approver) && <p className="statfoot">{s.checks?.length > 0 && <>{t("Checklist")}: {s.checks.map(c => t(c.text)).join("; ")}</>}{s.approver && <> · {t("Approved by")}: {t(s.approver)}</>}</p>}
                {s.requires.length > 0 && <p className="statfoot"><b>{t("Must hold")}</b> <NeedsList requires={s.requires} name={n => skills.find(d => d.code === n.skill)?.name ?? n.skill} /></p>}
              </li>
            )}</StageList>
            <div className="stepactions mt">
              {type.builtin
                ? <button type="button" className="btn" onClick={() => { setFrom(type.code); setEditing("new"); window.scrollTo({ top: 0 }); }}>{t("Make a custom type from this")}</button>
                : <>
                  <button type="button" className="btn" onClick={() => setEditing(type.code)}>{t("Edit")}</button>
                  <button type="button" className="btn" onClick={() => { setFrom(type.code); setEditing("new"); window.scrollTo({ top: 0 }); }}>{t("Make a custom type from this")}</button>
                  {type.inUse === 0 && !data.items.some(x => x.basedOn === type.code) && <button type="button" className="btn" onClick={() => remove(type)}>{t("Remove")}</button>}
                </>}
            </div>
          </>}
      </Card>
    ))}
  </>;
}
