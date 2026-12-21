import { today } from "../../server/clock.js";
import { shownDay, shownWhen as day } from "../dates.js";
import { TaskPicker, fromTask } from "./RolesAndTasks.jsx";
import { Fragment, useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams, useSearchParams } from "react-router-dom";
import { post, tenantCode, upload, useApi } from "../api.js";
import { Card, Heading, Loading, Modal, Pill, Table, useUi, EditPanel } from "../components.jsx";
import { useSession } from "../session.jsx";
import { useT } from "../i18n/index.jsx";
import { NeedsList, NeedsPicker, needsFor } from "./Needs.jsx";
import { ProjectBoard, StatusPill } from "./Board.jsx";
import { StageList, StagePicker, runOf, runText } from "./Stages.jsx";
import { PropertyList } from "./PropertyList.jsx";
import ProjectCertificates from "./ProjectCertificates.jsx";
import ProjectTimeline from "./ProjectTimeline.jsx";
import { StepChecks } from "./Checklist.jsx";
import { useLandFrame } from "./plan/LandLayout.jsx";

const tones = { "Not started": "blue", "In progress": "blue", Submitted: "amber", "Waiting outside": "amber", Approved: "green", Returned: "red", "On hold": "amber", Active: "blue", Completed: "green" };
const Status = ({ value }) => <Pill tone={tones[value]}>{value}</Pill>;

// The mock API has no sign-in, so the page says who is acting. With sign-in, it is the signed-in person.
export function useActor() {
  const { signedIn } = useSession(), [params, setParams] = useSearchParams();
  const actor = signedIn ? "" : params.get("as") || "";
  const query = actor ? `?as=${encodeURIComponent(actor)}` : "";
  return { signedIn, actor, query, act: name => setParams(name ? { as: name } : {}) };
}

export function ActingAs({ actor, act, people }) {
  const t = useT();
  return (
    <label className="acting">{t("Preview as (there is no sign-in here)")}
      <select value={actor} onChange={e => act(e.target.value)}>
        <option value="">{t("Organization administrator")}</option>
        <option value="@platform">{t("Platform administrator")}</option>
        {people.map(name => <option key={name}>{name}</option>)}
      </select>
    </label>
  );
}

// With accounts, a person is chosen from them; in the preview a name is typed.
function Person({ people, value, onChange, fit }) {
  const t = useT();
  // Only people of the organization. `missing` says, for the chosen role, what someone lacks for the steps of that role.
  const lacks = name => fit?.find(x => x.name === name)?.missing ?? [];
  const sorted = fit ? [...people].sort((a, b) => lacks(a).length - lacks(b).length || (a < b ? -1 : 1)) : people;
  return <select required value={value} onChange={e => onChange(e.target.value)}><option value="">{t("Choose a person")}</option>
    {sorted.map(name => <option key={name} value={name}>{name}{lacks(name).length ? ` — ${t("missing")}: ${lacks(name).map(t).join(", ")}` : fit ? ` — ${t("holds what the steps need")}` : ""}</option>)}
  </select>;
}

// `start` fills in what a request already says, and ties the project to it.
export function NewProject({ choices, people, projects, types, signedIn, start, onClose, onCreated }) {
  const t = useT();
  const [values, setValues] = useState({ name: "", client: "", description: "", manager: "", type: "general", copyFrom: "", propertyIds: [], ...start });
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const field = key => ({ value: values[key], onChange: e => setValues({ ...values, [key]: e.target.value }) });
  const toggle = id => setValues({ ...values, propertyIds: values.propertyIds.includes(id) ? values.propertyIds.filter(x => x !== id) : [...values.propertyIds, id] });
  const submit = async event => {
    event.preventDefault();
    setBusy(true); setError("");
    try { onCreated(await post("/projects", values)); }
    catch (e) { setError(e.message); setBusy(false); }
  };
  return (
    <Modal title="New project" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        {start?.requestId && <p className="statfoot full">{t("For the request")} <b>{start.requestId}</b>. {t("Its status will follow this project.")}</p>}
        <label>{t("Project name")}<input required maxLength={150} {...field("name")} /></label>
        <label>{t("Client")}<input maxLength={150} {...field("client")} /></label>
        <label className="full">{t("Description")}<input maxLength={1000} {...field("description")} /></label>
        <label className="full">{t("Project manager")}<Person people={people} value={values.manager} onChange={manager => setValues({ ...values, manager })} /></label>
        <label className="full">{t("Project type")}<select disabled={!!values.copyFrom} {...field("type")}>
          {types.map(x => <option key={x.code} value={x.code}>{t(x.name)}</option>)}
        </select></label>
        <p className="statfoot full">{t(types.find(x => x.code === values.type)?.description ?? "")}</p>
        <label className="full">{t("Workflow steps")}<select {...field("copyFrom")}>
          <option value="">{t("Steps of the project type (can be changed later)")}</option>
          {projects.map(p => <option key={p.id} value={p.id}>{t("Same as")} {p.id} · {p.name}</option>)}
        </select></label>
        <fieldset className="full checks"><legend>{t("Properties in this project")}</legend>
          {choices.map(p => <label key={p.id} className="check"><input type="checkbox" checked={values.propertyIds.includes(p.id)} disabled={!!start?.requestId && start.propertyIds.includes(p.id)} onChange={() => toggle(p.id)} />{p.id} · {p.name}</label>)}
        </fieldset>
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary full" disabled={busy}>{t("Create project")}</button>
      </form>
    </Modal>
  );
}

// Under Lands it is the "Projects" view: `tabs` are the stage views shown under the heading.
export function ProjectList({ title = "Projects", sub = "Acquired land and the work on it: team, workflow and history.", tabs = null, embedded = false }) {
  const t = useT(), navigate = useNavigate(), { toast } = useUi(), { isParticipant } = useSession();
  const { signedIn, actor, query, act } = useActor(), [adding, setAdding] = useState(() => new URLSearchParams(window.location.search).get("new") === "1");
  const { version: saved } = useUi();
  const { data, error } = useApi(`/projects${query}`, saved), [params] = useSearchParams();
  const found = useApi(params.get("q") ? `/properties?${new URLSearchParams({ q: params.get("q") })}` : "", saved).data?.items ?? [];
  if (!data) return <Loading error={error} />;
  // What the page shows follows the person's context: an administrator or a project manager sets up the work
  // (property list, project types, new projects); anyone else only sees the projects they work on and their tasks.
  const sets = !isParticipant && (data.canCreate || data.items.some(p => p.canManage));
  // A search keeps the projects whose name, client or property matches.
  const q = (params.get("q") ?? "").trim().toLowerCase();
  // A project opens on its own page, with its workflow and its properties on separate tabs. Properties in no project
  // are listed apart, and a search lists what it found in every project.
  const count = n => n === 1 ? t("1 survey number") : `${n} ${t("survey numbers")}`;
  const go = (e, to) => { if (!e.target.closest("a, button, input, select")) navigate(to); };
  return <>
    {/* Inside the Lands page the page draws the heading and the view tabs; this draws only its own part. */}
    {embedded ? data.canCreate && <p><button type="button" className="btn" onClick={() => setAdding(true)}>{t("＋ New project")}</button></p> : <>
    <Heading title={title} sub={sub}>
      {data.canCreate && <button type="button" className="btn primary" onClick={() => setAdding(true)}>{t("＋ New project")}</button>}
    </Heading>
    {tabs}
    {!signedIn && <ActingAs actor={actor} act={act} people={data.people} />}</>}
    {/* Someone on the projects only, without the Tasks page, finds their own work here. */}
    {(isParticipant || !signedIn) && (signedIn || actor) && <Card title="My work" className="mb">
      <div className="tablewrap"><table>
        <thead><tr>{["Project", "Step", "Status", "Due date", "To do"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{data.work.map(w => (
          <tr key={`${w.projectId}-${w.step}-${w.propertyId ?? ""}`}>
            <td><Link to={`/projects/${w.projectId}${query}`}>{w.project}</Link></td><td>{t(w.step)}</td><td><Status value={w.status} /></td>
            <td>{shownDay(w.dueOn) || "—"} {w.overdue && <Pill tone="red">Overdue</Pill>}</td><td>{t(w.todo)}</td>
          </tr>
        ))}</tbody>
      </table></div>
      {!data.work.length && <p className="statfoot">{t("Nothing is waiting for you.")}</p>}
    </Card>}
    <Card title={sets ? "All projects" : "My projects"}>
      <form className="searchrow" role="search" onSubmit={e => { e.preventDefault(); const q = new FormData(e.target).get("q").trim(); navigate(q ? `/projects?q=${encodeURIComponent(q)}` : "/projects"); }}>
        <input name="q" key={params.get("q") ?? ""} defaultValue={params.get("q") ?? ""} aria-label={t("Search projects and properties")} placeholder={t("Search a project, or a property by ID, name, owner or survey number…")} />
        <button className="btn">{t("Search")}</button>
      </form>
      <p className="statfoot">{t("Click a project to open it: its workflow and its properties are on separate tabs there.")}</p>
      <div className="tablewrap"><table className="projects">
        <thead><tr>{["Project", "Survey numbers", "Type", "Client", "Current step", "Steps approved", "Overdue", "Status"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>
          {data.items.filter(p => !q || `${p.id} ${p.name} ${p.client}`.toLowerCase().includes(q) || found.some(f => p.propertyIds.includes(f.id))).map(p => (
            <tr key={p.id} className="clickable" onClick={e => go(e, `/projects/${p.id}${query}`)}>
              <td><strong><Link to={`/projects/${p.id}${query}`}>{p.id} · {p.name}</Link></strong>{p.opportunity && <small className="block">{t("Land")} <Link to={`/land/${p.opportunity.id}${query}`}>{p.opportunity.id} · {p.opportunity.name}</Link></small>}</td>
              <td><Link to={`/projects/${p.id}${query ? `${query}&` : "?"}view=properties`}>{count(p.propertyIds.length)}</Link></td>
              <td>{t(p.typeName)}</td><td>{p.client || "—"}</td><td>{p.current.map(t).join(", ") || "—"}</td>
              <td>{`${p.approved} / ${p.total}`}</td><td>{p.overdue ? `${p.overdue}` : "—"}</td><td><Pill>{p.status}</Pill></td>
            </tr>
          ))}
        </tbody>
      </table></div>
      {!data.items.length && <p className="statfoot">{t("Nothing to show.")}</p>}
    </Card>
    {sets && <PropertyList projects={data.items} actor={actor} />}
    {sets && !data.items.length && data.canCreate && <Card className="mt"><p>{t("No project yet. Start with a project: choose its type and manager, then register or choose its properties.")}</p><button type="button" className="btn primary" onClick={() => setAdding(true)}>{t("＋ New project")}</button></Card>}
    {adding && <NewProject choices={data.choices} people={data.people} projects={data.items} types={data.types} signedIn={signedIn} onClose={() => setAdding(false)}
      onCreated={p => { toast("Project created."); navigate(`/projects/${p.id}`); }} />}
  </>;
}

// Areas and rates of a valuation. The totals are worked out by the API, not here.
const figures = [
  ["landArea", "Land area (sq.ft)"], ["landRate", "Land rate per sq.ft (₹)"], ["guidelineRate", "Guideline value per sq.ft (₹)"],
  ["buildingArea", "Building area (sq.ft)"], ["buildingRate", "Building rate per sq.ft (₹)"], ["depreciation", "Depreciation (%)"], ["forcedPercent", "Forced sale value (% of market)"],
];
const boundaries = [["north", "North boundary"], ["south", "South boundary"], ["east", "East boundary"], ["west", "West boundary"]];
const rupees = v => `₹${Number(v).toLocaleString("en-IN")}`;
const mapLink = location => `https://www.openstreetmap.org/?mlat=${location.split(",")[0]}&mlon=${location.split(",")[1]}#map=18/${location.replace(",", "/")}`;

function ValuationFields({ values, set }) {
  const t = useT();
  const field = key => ({ value: values[key] || "", onChange: e => set({ ...values, [key]: e.target.value }) });
  return <>
    {figures.map(([key, label]) => <label key={key}>{t(label)}<input inputMode="decimal" {...field(key)} /></label>)}
    <label>{t("Inspected on")}<input type="date" {...field("inspectedOn")} /></label>
    {boundaries.map(([key, label]) => <label key={key}>{t(label)}<input maxLength={200} {...field(key)} /></label>)}
  </>;
}

const buttons = { assign: "Assign", start: "Start", submit: "Submit", approve: "Approve", return: "Return", hold: "Put on hold", resume: "Resume", outside: "File with an office", back: "Back from the office" };

// What differs between the saved step and the form: [setting, before, after].
function stepChanges(step, values, skills, others, t) {
  const yes = v => t(v ? "Yes" : "No");
  const needs = list => list.map(n => `${t(n.role)}: ${t(skills.find(d => d.code === n.skill)?.name ?? n.skill)}${n.minimum ? ` (${t("at least")} ${n.minimum})` : ""}`).sort().join("; ") || "—";
  return [
    ["Step name", t(step.title), values.title === step.title ? t(step.title) : values.title],
    ["When it runs", runText(runOf(step.stage, others.map(s => s.stage)), others, t), runText(values.place, others, t)],
    ["Who can do this step", step.roles.map(t).sort().join(" / "), values.roles.map(t).sort().join(" / ") || "—"],
    ["Working days", `${step.days}`, `${Number(values.days) || 0}`],
    ["Approved by", t(step.approver || "Project manager"), t(values.approver || "Project manager")],
    ["Checklist", step.checks.map(c => `${c.text}${c.required ? "" : " ?"}`).join("; ") || "—", (values.checks ?? []).map(c => `${c.text}${c.required ? "" : " ?"}`).join("; ") || "—"],
    ["Must hold", needs(step.requires), needs(needsFor(values.requires, values.roles))],
    ["This step records a value in rupees", yes(step.valuation), yes(values.valuation)],
    ["Its documents are open to the whole team", yes(step.shared), yes(values.shared && !values.valuation)],
  ].filter(([, before, after]) => before !== after);
}

// The shape of one step: its name, who can do it and when it runs.
function StepForm({ roles, skills = [], skillsPage, step, steps, properties = [], tasks = [], roleNeeds = {}, onSave, onCancel }) {
  const t = useT();
  // The steps this one can run with or after: those of the same property and of the whole project.
  const near = id => steps.filter(s => s.key !== step?.key && (!id || id === "all" || !s.propertyId || s.propertyId === id));
  const placeFor = list => (step ? runOf(step.stage, list.map(s => s.stage)) : list.length ? { run: "after", at: Math.max(...list.map(s => s.stage)) } : { run: "first", at: 0 });
  const [values, setValues] = useState(step ? { title: step.title, roles: step.roles, place: placeFor(near(step.propertyId)), valuation: step.valuation, shared: step.shared, requires: step.requires, days: step.days, approver: step.approver, checks: step.checks.map(c => ({ text: c.text, required: c.required })) }
    : { title: "", roles: [], place: placeFor(near("")), valuation: false, shared: false, requires: [], days: 5, approver: "", checks: [], propertyId: "" });
  const set = change => setValues({ ...values, ...change });
  const toggle = role => set({ roles: values.roles.includes(role) ? values.roles.filter(r => r !== role) : [...values.roles, role] });
  const others = near(step ? step.propertyId : values.propertyId);
  const changes = step ? stepChanges(step, values, skills, others, t) : [];
  return (
    <form className="form" onSubmit={e => { 
      e.preventDefault();
      const { place, ...rest } = values, moved = !step || changes.some(([name]) => name === "When it runs");
      onSave({ ...rest, days: Number(values.days) || 0, requires: needsFor(values.requires, values.roles), ...(moved ? place : { stage: step.stage }) });
    }}>
      {tasks.length > 0 ? <TaskPicker tasks={tasks} title={values.title} onChoose={task => set(fromTask(task))} />
        : <label className="full">{t("Step name")}<input required maxLength={100} value={values.title} onChange={e => set({ title: e.target.value })} /></label>}
      {!step && properties.length > 0 && <label className="full">{t("Applies to")}<select value={values.propertyId} onChange={e => set({ propertyId: e.target.value, place: placeFor(near(e.target.value)) })}>
        <option value="">{t("The whole project")}</option>
        {properties.length > 1 && <option value="all">{t("Every property")}</option>}
        {properties.map(x => <option key={x.id} value={x.id}>{x.name}</option>)}
      </select></label>}
      <StagePicker name={`run-${step?.key ?? "new"}`} others={others} value={values.place} onChange={place => set({ place })} />
      <label>{t("Working days")}<input type="number" min={0} max={250} value={values.days} onChange={e => set({ days: e.target.value })} /><small className="statfoot">{t("0: no due date is set")}</small></label>
      <fieldset className="full checks wide"><legend>{t("Who can do this step")}</legend>
        {roles.filter(r => r !== "Project manager").map(r => <label key={r} className="check"><input type="checkbox" checked={values.roles.includes(r)} onChange={() => toggle(r)} />{t(r)}</label>)}
      </fieldset>
      <NeedsPicker roles={values.roles} skills={skills} roleNeeds={roleNeeds} value={values.requires} onChange={requires => set({ requires })} />
      <StepChecks roles={roles} value={values} onChange={v => set({ approver: v.approver, checks: v.checks })} />
      {!skills.length && <p className="statfoot full">{t("No skills or certificates are defined yet, so none can be asked for here.")} {skillsPage
        ? <Link to="/people?tab=catalogue">{t("Define them under People and skills")}</Link> : t("An administrator defines them.")}</p>}
      <label className="check full"><input type="checkbox" checked={values.valuation} onChange={e => set({ valuation: e.target.checked })} />{t("This step records a value in rupees")}</label>
      {!values.valuation && <label className="check full"><input type="checkbox" checked={values.shared} onChange={e => set({ shared: e.target.checked })} />{t("Its documents are open to the whole team")}</label>}
      {step && <div className="full changes" role="status">
        {changes.length ? <><b>{t("Changes not saved yet")}</b><ul>{changes.map(([name, before, after]) => <li key={name}>{t(name)}: <del>{before}</del> → <ins>{after}</ins></li>)}</ul></>
          : t("Nothing is changed yet.")}
      </div>}
      <button className="btn primary" disabled={!!step && !changes.length}>{t("Save step")}</button>
      <button type="button" className="btn" onClick={onCancel}>{t("Cancel")}</button>
    </form>
  );
}

// `as` names the property when the step is shown as a sub-task under its task.
function Step({ project, step, number, as: under, actor, signedIn, act, send, sendFile, shape, query, addMember }) {
  // Why the work came back or stopped: the reason the manager gave, shown where the person works.
  const why = ["Returned", "On hold"].includes(step.status) ? project.history.find(h => h.action === (step.status === "Returned" ? "Returned" : "Put on hold") && h.step === step.title && (h.propertyId ?? "") === (step.propertyId ?? "") && h.detail) : null;
  const t = useT();
  const [open, setOpen] = useState(""), [values, setValues] = useState({});
  const field = key => ({ value: values[key] || "", onChange: e => setValues({ ...values, [key]: e.target.value }) });
  const press = async action => {
    if (["start", "approve", "resume"].includes(action)) return send(step.key, { action });
    // A returned valuation comes back filled in, ready to correct.
    setValues(action === "assign" ? { assignee: step.assignee, startOn: step.startOn, dueOn: step.dueOn }
      : action === "outside" ? { filedOn: today() } : action === "submit" ? { done: step.checks.map((c, i) => (c.doneBy ? i : -1)).filter(i => i >= 0), location: step.location, valuation: Object.fromEntries(Object.entries(step.details || {}).map(([k, v]) => [k, v === 0 ? "" : `${v}`])) } : {});
    setOpen(open === action ? "" : action);
  };
  const submit = async event => {
    event.preventDefault();
    if (await send(step.key, { action: open, ...values })) setOpen("");
  };
  const locate = () => navigator.geolocation?.getCurrentPosition(
    at => setValues(v => ({ ...v, location: `${at.coords.latitude.toFixed(6)},${at.coords.longitude.toFixed(6)}` })),
    () => setValues(v => ({ ...v, locationError: true })), { enableHighAccuracy: true, timeout: 15000 });
  const team = [...new Set(project.members.filter(m => step.roles.includes(m.role)).map(m => m.name))];
  // Only people who hold what the step needs are offered; the others are listed with what they lack.
  const eligible = step.eligible ?? team, lacking = step.lacking ?? [];
  const fileLink = f => `${import.meta.env.BASE_URL}api/projects/${project.id}/files/${f.id}${query}${tenantCode() ? `${query ? "&" : "?"}tenant=${tenantCode()}` : ""}`;
  return (
    <li className={`step ${step.status === "Approved" ? "done" : ""} ${open ? "editing" : ""} ${under ? "subtask" : ""}`} data-title={step.title} data-property={step.propertyId || undefined}>
      <div className="stephead">
        <b>{under ?? `${number}. ${t(step.title)}`}</b>
        <span><Status value={step.status} /> {step.lateDays > 0 && <Pill tone="red">{`${t("Overdue by days")}: ${step.lateDays}`}</Pill>}</span>
      </div>
      {open !== "shape" && <>
        <p className="statfoot">
          {t("Stage")} {step.stage} · {t("Role")}: {step.roles.map(t).join(" / ")} · {t("Assigned to")}: {step.assignee || t("Not assigned")} · {step.startOn && step.startOn !== step.dueOn ? `${t("Start date")}: ${shownDay(step.startOn)} · ` : ""}{t("Due date")}: {shownDay(step.dueOn) || "—"}{step.dated === "auto" && ` (${t("set by the app")})`}{step.days > 0 && ` · ${step.days} ${t("working days")}`}
          {step.waiting && <> · {t("Waits for the earlier steps")}</>}
        </p>
        {step.dated === "clash" && project.canManage && <p className="hint statfoot">{t("No due date: the person has other work then")}. {t("Assign sets a date or another person.")}</p>}
        {(step.valuation || step.shared) && <p className="statfoot">{t(step.valuation ? "This step records a value in rupees" : "Its documents are open to the whole team")}</p>}
        {!!step.requires?.length && <div className="needbox"><b>{t("Must hold")}</b> <NeedsList requires={step.requires} name={n => n.name} /></div>}
      </>}
      {!!step.matches?.length && <div className="needbox met"><b>{t("Met by")}</b>
        {step.matches.map(m => <span key={m.skill} className="needline"><span className="tick" aria-hidden="true">✓</span> <strong>{m.person}</strong>: {t(m.name)}{[m.value !== "yes" && m.value, m.reference, m.validTo && `${t("until")} ${shownDay(m.validTo)}`].filter(Boolean).map(x => ` · ${x}`)}</span>)}</div>}
      {step.value && <p><b>{t("Value")}: {rupees(step.value)}</b> {step.details && <Link to={`/projects/${project.id}/valuation/${step.key}${query}`}>{t("Valuation report")}</Link>}</p>}
      {step.outside && <p className="hint statfoot"><b>{t("With")} {step.outside.office}</b>{[step.outside.reference, `${t("Filed on")} ${step.outside.filedOn}`, step.outside.expectedOn && `${t("Answer expected by")} ${step.outside.expectedOn}`].filter(Boolean).map(x => ` · ${x}`)} {step.officeLate && <Pill tone="red">The office is late</Pill>}</p>}
      {step.checks.length > 0 && <p className="statfoot"><b>{t("Checklist")}</b> {step.checks.map((c, i) => <span key={i} className="needline">{c.doneBy ? "✓" : "○"} {t(c.text)}{!c.required && ` (${t("optional")})`}{c.doneBy && ` · ${c.doneBy}`}</span>)}</p>}
      {step.approver && <p className="statfoot">{t("Approved by")}: {t(step.approver)}</p>}
      {step.note && <p>{step.note}</p>}
      {why && <p className="hint" role="note"><b>{t(step.status === "Returned" ? "Returned because" : "On hold because")}:</b> {why.detail}{why.actor && ` · ${why.actor}`}</p>}
      {step.recordedBy && <p className="statfoot">{t("Recorded by")} {step.recordedBy} {t("for")} {step.submittedBy}</p>}
      {step.onBehalf && !open && <p className="hint statfoot">{step.assignee} {t("has no account. You record their work; another manager approves it.")}</p>}
      {step.location && <p className="statfoot">{t("Location")}: {step.location} · <a href={mapLink(step.location)} target="_blank" rel="noopener noreferrer">{t("Open map")}</a></p>}
      {step.hidden && <p className="statfoot">{t("The result is not open to your role on this project.")}</p>}
      {step.files.map(f => (
        <div className="listrow" key={f.id}>
          <a href={fileLink(f)} download={f.fileName}>{f.fileName}</a>
          <span className="statfoot">{f.uploadedBy} · {day(f.uploadedAt)}
            {f.canWithdraw && <button type="button" className="btn" onClick={() => send(`files/${f.id}/withdraw`)}>{t("Withdraw")}</button>}</span>
        </div>
      ))}
      {!open && !step.waiting && step.assignee && step.assignee !== actor && ["Not started", "In progress", "Returned"].includes(step.status) && !step.actions.some(a => a === "start" || a === "submit") && (signedIn ? step.assignee !== project.me : true) &&
        <p className="hint statfoot">{t(step.status === "Not started" ? "Waiting for this person to start it:" : "Waiting for this person to submit it:")} <b>{step.assignee}</b>
          {!signedIn && <> <button type="button" className="btn" onClick={() => act(step.assignee)}>{t("View as")} {step.assignee}</button></>}</p>}
      {!open && <div className="stepactions">
        {step.actions.map(a => <button type="button" key={a} className={`btn ${a === "approve" || a === "submit" ? "primary" : ""}`} onClick={() => press(a)}>{t(buttons[a])}</button>)}
        {step.canUpload && import.meta.env.MODE !== "static" && (signedIn || actor) && <label className="btn filebtn">{t("Add document")}
          <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={e => { const file = e.target.files[0]; e.target.value = ""; if (file) sendFile(step.key, file); }} />
        </label>}
      </div>}
      {!open && step.editable && <div className="stepactions mt">
        <button type="button" className="btn" onClick={() => setOpen("shape")}>{t("Edit step")}</button>
        <button type="button" className="btn" onClick={() => shape({ action: "remove", key: step.key })}>{t("Remove step")}</button>
      </div>}
      {open === "shape" && <EditPanel title="Editing this step"><StepForm roles={project.roles} skills={project.skills} skillsPage={project.appoints} tasks={project.tasks} roleNeeds={project.roleNeeds} steps={project.steps} step={step} onCancel={() => setOpen("")}
        onSave={async values => { if (await shape({ action: "edit", key: step.key, ...values })) setOpen(""); }} /></EditPanel>}
      {open && open !== "shape" && <EditPanel title={buttons[open]}><form className="form" onSubmit={submit}>
        {open === "assign" ? <>
          <label>{t("Assigned to")}<select {...field("assignee")}><option value="">{t("Not assigned")}</option>{eligible.map(name => <option key={name}>{name}</option>)}</select></label>
          <label>{t("Start date")}<input type="date" {...field("startOn")} /></label>
          <label>{t("Due date")}<input type="date" {...field("dueOn")} /></label>
          {lacking.map(x => <p className="statfoot full" key={x.name}>{x.name} ({t(x.role)}) {t("is not offered: missing")} {x.missing.map(t).join(", ")}</p>)}
          {!team.length && <div className="full hint">
            <p className="statfoot">{t("Nobody on this project has the role for this step yet:")} <b>{step.roles.map(r => t(r)).join(" / ")}</b>. {t("This list shows only the project's team members with that role, not all users.")}</p>
            {project.canManage
              ? <><ol className="statfoot"><li>{t("Open Team on this page and enter the person's name.")}</li><li>{t("Choose the role of this step, then press Add to team.")}</li><li>{t("Come back here: the person appears in this list.")}</li></ol>
                {step.roles.map(r => <button type="button" className="btn" key={r} onClick={() => addMember(r)}>{t("Add a team member as")} {t(r)}</button>)}</>
              : <p className="statfoot">{t("Ask the project manager to add a team member with this role.")}</p>}
          </div>}
        </> : <>
          {open === "submit" && step.checks.length > 0 && <fieldset className="full checks wide"><legend>{t("Checklist")}</legend>
            {step.checks.map((c, i) => <label key={i} className="check"><input type="checkbox" checked={(values.done ?? []).includes(i)} onChange={e => setValues({ ...values, done: e.target.checked ? [...(values.done ?? []), i] : (values.done ?? []).filter(x => x !== i) })} />{t(c.text)}{!c.required && ` (${t("optional")})`}</label>)}
          </fieldset>}
          {open === "outside" && <>
            <label className="full">{t("Office")}<input required maxLength={150} placeholder={t("For example: Taluk office, Tambaram")} {...field("office")} /></label>
            <label>{t("Application or reference number")}<input maxLength={80} {...field("reference")} /></label>
            <label>{t("Filed on")}<input type="date" required max={today()} {...field("filedOn")} /></label>
            <label>{t("Answer expected by")}<input type="date" {...field("expectedOn")} /></label>
            <p className="statfoot full">{t("While the office has it, the step is not late on the person, and they are free for other work.")}</p>
          </>}
          {open === "submit" && step.valuation && <ValuationFields values={values.valuation || {}} set={valuation => setValues({ ...values, valuation })} />}
          <label className="full">{t(open === "submit" ? "What was done" : open === "outside" || open === "back" ? "Note" : "Reason")}<input required={!["outside", "back"].includes(open)} maxLength={1000} {...field("note")} /></label>
          {open === "submit" && <div className="full">
            <button type="button" className="btn" onClick={locate}>{t("Add my location")}</button>
            <span className="statfoot"> {values.location || (values.locationError ? t("The location could not be read.") : t("Optional, for a site visit."))}</span>
          </div>}
        </>}
        <button className="btn primary">{t(buttons[open])}</button>
        <button type="button" className="btn" onClick={() => setOpen("")}>{t("Cancel")}</button>
      </form></EditPanel>}
    </li>
  );
}

// Loans and charges on the project's properties. A released loan stays on record.
function Loans({ project, save }) {
  const t = useT();
  const blank = { propertyId: "", financier: "", reference: "", amount: "", date: "" };
  const [values, setValues] = useState(blank), [release, setRelease] = useState({ id: "", releasedOn: "" });
  const field = key => ({ value: values[key], onChange: e => setValues({ ...values, [key]: e.target.value }) });
  const name = id => project.properties.find(p => p.id === id)?.name ?? id;
  return (
    <Card title="Loans and charges" className="mb">
      {project.loans.map(l => (
        <div className="listrow" key={l.id}>
          <span><b>{l.financier}</b> · {rupees(l.amount)}<br /><small>{[name(l.propertyId), l.reference, l.date].filter(Boolean).join(" · ")}</small></span>
          {l.releasedOn ? <Pill tone="green">{`${t("Released")} ${l.releasedOn}`}</Pill>
            : release.id === l.id
              ? <span><input type="date" aria-label={t("Release date")} value={release.releasedOn} onChange={e => setRelease({ id: l.id, releasedOn: e.target.value })} />
                <button type="button" className="btn" onClick={async () => { if (await save(release)) setRelease({ id: "", releasedOn: "" }); }}>{t("Save")}</button></span>
              : <span><Pill tone="amber">Active</Pill>{project.keepsLoans && <button type="button" className="btn" onClick={() => setRelease({ id: l.id, releasedOn: "" })}>{t("Release")}</button>}</span>}
        </div>
      ))}
      {!project.loans.length && <p className="statfoot">{t("No loan is recorded here. This does not show that there is none.")}</p>}
      {project.keepsLoans && !!project.properties.length && <form className="form mt" onSubmit={async e => { e.preventDefault(); if (await save(values)) setValues(blank); }}>
        <label className="full">{t("Property")}<select required {...field("propertyId")}><option value="">{t("Choose a property")}</option>{project.properties.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}</select></label>
        <label className="full">{t("Lender")}<input required maxLength={150} {...field("financier")} /></label>
        <label>{t("Loan amount (₹)")}<input required inputMode="numeric" {...field("amount")} /></label>
        <label>{t("Loan date")}<input type="date" required {...field("date")} /></label>
        <label className="full">{t("Reference")}<input maxLength={80} {...field("reference")} /></label>
        <button className="btn full">{t("Record loan")}</button>
      </form>}
    </Card>
  );
}

// A printable report of one valuation. It shows only what the project page already gave this person.
export function ValuationReport() {
  const { projectId, key } = useParams(), t = useT();
  const { query } = useActor();
  const { data: p, error } = useApi(`/projects/${projectId}${query}`);
  if (!p) return <Loading error={error} />;
  const step = p.steps.find(s => s.key === key), d = step?.details;
  if (!d) return <p className="statfoot">{t("The result is not open to your role on this project.")} <Link to={`/projects/${projectId}${query}`}>{t("Back to projects")}</Link></p>;
  const approval = step.status === "Approved" ? p.history.find(h => h.action === "Approved" && h.step === step.title) : null;
  const rows = list => <table className="report"><tbody>{list.map(([label, value]) => <tr key={label}><th scope="row">{t(label)}</th><td>{value || "—"}</td></tr>)}</tbody></table>;
  return (
    <div className="valuation">
      <div className="noprint actions mb">
        <Link className="btn" to={`/projects/${projectId}${query}`}>{t("Back to the project")}</Link>
        <button type="button" className="btn primary" onClick={() => window.print()}>{t("Print or save as PDF")}</button>
      </div>
      <div className="card">
        <h1>{t("Valuation report")}</h1>
        <p><b>{p.name}</b> · {p.id} · {t(step.title)}</p>
        {step.status !== "Approved" && <p className="error">{t("Draft: not yet approved.")}</p>}
        <h2>{t("Properties")}</h2>
        {p.properties.map(x => <div key={x.id}>{rows([["Property", `${x.name} (${x.id})`], ["Address", x.address], ["Registered owner", x.owner], ["Survey number", x.survey], ["Extent", x.area]])}</div>)}
        <h2>{t("Boundaries")}</h2>
        {rows(boundaries.map(([k, label]) => [label, d[k]]))}
        <h2>{t("Valuation")}</h2>
        {rows([
          ["Land area (sq.ft)", d.landArea], ["Land rate per sq.ft (₹)", d.landRate && rupees(d.landRate)], ["Land value", rupees(d.landValue)],
          ["Building area (sq.ft)", d.buildingArea], ["Building rate per sq.ft (₹)", d.buildingRate && rupees(d.buildingRate)], ["Depreciation (%)", `${d.depreciation}`], ["Building value", rupees(d.buildingValue)],
          ["Market value", <b>{rupees(d.marketValue)}</b>], ["Guideline value of land", d.guidelineValue && rupees(d.guidelineValue)], ["Forced sale value", d.forcedValue && rupees(d.forcedValue)],
        ])}
        <h2>{t("Remarks")}</h2>
        <p>{step.note}</p>
        {rows([["Inspected on", d.inspectedOn], ["Location", step.location], ["Prepared by", step.submittedBy], ["Approved by", approval && `${approval.actor} · ${day(approval.at)}`]])}
        <p className="statfoot">{t("Areas, rates and boundaries are as entered by the valuer. LandIntel works out the totals and does not certify the value.")}</p>
        <p className="signature">{t("Signature")}: ____________________</p>
      </div>
    </div>
  );
}

// A project's land: its survey-number records grouped by the parcel each belongs to, with the way to each record
// (title chain, EC, RTC, documents, legal review). Records not yet tied to a parcel are listed apart.
function ProjectProperties({ p, isParticipant, canRegister, open, holds, property, setProperty, t }) {
  const { version } = useUi();
  const list = useApi(isParticipant ? "" : "/properties", version).data?.items ?? [];
  const parcels = useApi(isParticipant ? "" : "/land-parcels", version).data?.items ?? [];
  const states = Object.fromEntries(list.map(x => [x.id, x])), parcelOf = Object.fromEntries(parcels.map(x => [x.id, x]));
  const groups = [...new Set(p.properties.map(x => states[x.id]?.parcelId || ""))].sort((a, b) => (a === "" ? 1 : b === "" ? -1 : a < b ? -1 : 1));
  const label = x => { const r = states[x.id]; return r?.survey ? `${t("Sy. No.")} ${r.survey}${r.subdivision ? `/${r.subdivision}` : ""}` : x.name; };
  return (
    <Card title="Parcels and survey numbers" className="mb" aside={canRegister && <button type="button" className="btn primary" onClick={() => open("register", { onSaved: x => holds({ propertyId: x.id }) })}>{t("＋ Register a survey number")}</button>}>
      {!isParticipant && <p className="statfoot">{t("Each survey number has its own record: owners, title chain, encumbrance, RTC, documents and legal review. Survey numbers are grouped by the parcel of the land they belong to.")}</p>}
      {!p.properties.length && <p className="hint" role="note">{t(canRegister ? "This project has no survey number yet. Register one with ＋ Register a survey number, or add one already recorded below." : "This project has no survey number yet.")}</p>}
      {groups.map(g => <div key={g || "none"} className="mb">
        <h4>{g ? <>{t("Parcel")} {parcelOf[g]?.name ?? g} <small className="statfoot">{[g, parcelOf[g]?.village, parcelOf[g]?.opportunity].filter(Boolean).join(" · ")}</small></> : t("Not yet linked to a parcel")}</h4>
        {p.properties.filter(x => (states[x.id]?.parcelId || "") === g).map(x => (
          <div className="listrow" key={x.id}>
            <span><b>{label(x)}</b>{states[x.id]?.area && <> · {states[x.id].area}</>}<br /><small>{[x.name, states[x.id]?.owner, x.id].filter(Boolean).join(" · ")}</small>{states[x.id] && <><br /><StatusPill value={states[x.id].status} />{states[x.id].stage && <small> {states[x.id].stage.split(" / ").map(t).join(" / ")}</small>}</>}</span>
            <span className="rowlinks">
              {!isParticipant && <><Link className="btn primary" to={`/properties/${x.id}`}>{t("Open the record")}</Link> <Link className="btn" to={`/report-builder?property=${x.id}`}>{t("Create report")}</Link> <Link className="btn" to={`/agreements?property=${x.id}`}>{t("Draft a document")}</Link></>}
              {p.canManage && <> <button type="button" className="btn" aria-label={`${t("Remove")} ${x.name}`} onClick={() => holds({ propertyId: x.id, remove: true })}>{t("Remove")}</button></>}
            </span>
          </div>
        ))}
      </div>)}
      {p.canManage && p.choices.some(c => !p.properties.some(x => x.id === c.id)) && <form className="form mt" onSubmit={async e => { e.preventDefault(); if (await holds({ propertyId: property })) setProperty(""); }}>
        <label className="full">{t("Add a survey number already recorded")}<select required value={property} onChange={e => setProperty(e.target.value)}>
          <option value="">{t("Choose a survey number")}</option>{p.choices.filter(c => !p.properties.some(x => x.id === c.id)).map(c => <option key={c.id} value={c.id}>{c.id} · {c.name}</option>)}
        </select></label>
        <button className="btn full">{t("Add")}</button>
      </form>}
    </Card>
  );
}

export function ProjectPage() {
  const { projectId } = useParams(), t = useT(), { toast, open } = useUi(), { user, isParticipant } = useSession();
  const { signedIn, actor, query, act } = useActor(), framed = useLandFrame();
  const [version, setVersion] = useState(0), [member, setMember] = useState({ name: "", role: "" }), [property, setProperty] = useState(""), [adding, setAdding] = useState(false);
  const [by, setBy] = useState(() => { try { return localStorage.getItem("propintel.workflow") === "property" ? "property" : "task"; } catch { return "task"; } });
  const { data: p, error } = useApi(`/projects/${projectId}${query}`, version);
  const { hash, search } = useLocation();
  // One subject to a tab: the steps, the properties, the team, where it stands, and what happened. The tab is in the address.
  const navigate = useNavigate(), view = new URLSearchParams(search).get("view") || "workflow";
  const tab = (next, id) => {
    const q = new URLSearchParams(search); if (next === "workflow") q.delete("view"); else q.set("view", next);
    navigate({ search: q.toString() ? `?${q}` : "" });
    if (id !== undefined) setTimeout(() => (document.getElementById(`property-${id || "project"}`) ?? document.querySelector(id ? `li.step[data-property="${id}"]` : "li.step:not([data-property])"))?.scrollIntoView({ block: "center" }), 60);
  };
  // Coming from the dashboard, open at the property whose work the person came for.
  useEffect(() => { if (p && hash) { const id = decodeURIComponent(hash.slice(1)); (document.getElementById(id) ?? document.querySelector(`li.step[data-property="${id.replace(/^property-/, "")}"]`))?.scrollIntoView({ block: "start" }); } }, [!!p, hash]);
  if (!p) return error ? <><Heading title="Project not found" sub={`${projectId}: ${t(error)}`} /><ActingAs actor={actor} act={act} people={actor ? [actor] : []} /><p><Link className="btn primary" to="/projects">{t("Back to projects")}</Link></p></> : <Loading />;

  const run = async work => {
    try { await work(); setVersion(v => v + 1); return true; }
    catch (e) { toast(e.message); return false; }
  };
  const as = signedIn ? {} : { as: actor };
  const send = (what, body = {}) => run(() => post(`/projects/${projectId}/${what.startsWith("files/") ? what : `steps/${what}`}`, { ...body, ...as }));
  const sendFile = (step, file) => run(async () => {
    const form = new FormData();
    if (!signedIn) form.append("as", actor);
    form.append("step", step);
    form.append("file", file);
    await upload(`/projects/${projectId}/files`, form);
  });
  const team = (body) => run(() => post(`/projects/${projectId}/members`, { ...body, ...as }));
  const holds = body => run(() => post(`/projects/${projectId}/properties`, { ...body, ...as }));
  const canRegister = p.canManage && (!signedIn || ["Administrator", "Operations"].includes(user.role));
  const shape = body => run(() => post(`/projects/${projectId}/workflow`, { ...body, ...as }));
  const names = [...new Set(p.members.map(m => m.name))];
  p.me = user?.name;
  // With one property there is nothing to nest. With several, the work is shown by task (each property a sub-task) or by property.
  const many = p.properties.length > 1;
  const arrange = next => { setBy(next); try { localStorage.setItem("propintel.workflow", next); } catch { /* not kept */ } };
  const tasks = [];
  for (const x of [...p.steps].sort((m, n) => m.stage - n.stage)) {
    const same = x.propertyId && tasks.find(k => k.first.propertyId && k.first.stage === x.stage && k.first.title === x.title);
    if (same) same.steps.push(x); else tasks.push({ first: x, steps: [x] });
  }
  const toTeam = role => { setMember({ name: "", role }); tab("team"); setTimeout(() => { const f = document.getElementById("team-form"); f?.scrollIntoView({ behavior: "smooth", block: "center" }); f?.querySelector("input, select")?.focus(); }, 80); };
  const stepOf = (x, number, under) => <Step key={x.key} number={number} as={under} project={p} step={x} actor={actor} signedIn={signedIn} act={act} send={send} sendFile={sendFile} shape={shape} query={query} addMember={toTeam} />;

  return <>
    {/* A project made from a land is part of that land: the land's header and tab bar, with this page as its "Project" tab. */}
    {framed ? null : <Heading title={p.name} sub={[p.id, p.requestId && `${t("Request")} ${p.requestId}`, p.client, p.description].filter(Boolean).join(" · ")}>
      <Link className="btn primary" to={`/projects/${projectId}/plan${query}`}>{t("Plan and land")}</Link>
      <Link className="btn" to={`/projects/${projectId}/status${query}`}>{t("Status report")}</Link>
      <Link className="btn" to={`/projects${query}`}>{t("All projects")}</Link>
    </Heading>}
    {!signedIn && <ActingAs actor={actor} act={act} people={names} />}
    {/* A land's project leaves out the old property records (their tab and their loans): the land's own Parcels tab holds its parcels. */}
    <nav className="property-tabs" aria-label={p.name}>
      {[["workflow", "Workflow"], ...(framed ? [] : [["properties", `${t("Parcels")} (${p.properties.length})`]]), ...(isParticipant ? [] : [["certificates", "Certificates"]]), ["team", `${t("Team")} (${new Set(p.members.map(m => m.name)).size})`], ["board", "Where it stands"], ["timeline", "Timeline"], ["history", "History"]].map(([key, label]) =>
        <button key={key} type="button" className={view === key ? "active" : ""} aria-pressed={view === key} onClick={() => tab(key)}>{t(label)}</button>)}
    </nav>
    {view === "board" && <ProjectBoard project={p} query={query} onOpen={id => tab("workflow", id)} />}
    {view === "workflow" && <>
    <Card title="Progress" aside={<Status value={p.status} />} className="mb">
      <p className="statfoot">{t("Project type")}: {t(p.typeName)}</p>
      <div className="progress"><span style={{ width: `${(p.approved / p.total) * 100}%` }} /></div>
      <p className="statfoot">{p.approved} / {p.total} {t("steps approved")}{p.overdue ? ` · ${p.overdue} ${t("Overdue")}` : ""}</p>
      {p.status === "Completed" && !isParticipant && <p className="hint" role="note">{t("Every step is approved. On the Parcels tab, open a survey number's record to see all its sections, or create its report.")} <button type="button" className="linklike" onClick={() => tab("properties")}>{t("Parcels")}</button></p>}
      {p.progress.length > 1 && p.progress.map(g => <div className="listrow" key={g.propertyId || "project"}>
        <span>{g.propertyId ? g.name : t("Whole project")}</span><span className="statfoot">{g.approved} / {g.total} {t("steps approved")}</span>
      </div>)}
    </Card>
    <div className={p.seesLoans && !framed ? "grid project" : ""}>
      <Card title="Workflow" aside={many && <span className="property-tabs inline" role="group" aria-label={t("Show the workflow")}>
        <button type="button" className={by === "task" ? "active" : ""} aria-pressed={by === "task"} onClick={() => arrange("task")}>{t("By task")}</button>
        <button type="button" className={by === "property" ? "active" : ""} aria-pressed={by === "property"} onClick={() => arrange("property")}>{t("By property")}</button>
      </span>}>
        {/* One property: its steps and the project's in one list; nothing to nest. */}
        {!many && <StageList steps={p.steps}>{(s, i) => stepOf(s, i + 1)}</StageList>}
        {/* Several properties, by task: each task once, with a sub-task for each property under it. */}
        {many && by === "task" && <>
          <p className="statfoot">{t("Each task is done for every property on its own: its own person, dates and approval.")}</p>
          <StageList steps={tasks.map(k => k.first)}>{(first, i) => {
            const k = tasks[i];
            if (!first.propertyId) return stepOf(first, i + 1);
            const done = k.steps.filter(x => x.status === "Approved").length;
            return <li key={`${first.stage}-${first.title}`} className="taskgroup">
              <div className="stephead"><b>{i + 1}. {t(first.title)}</b><Pill tone={done === k.steps.length ? "green" : "blue"}>{`${done} / ${k.steps.length} ${t("properties approved")}`}</Pill></div>
              <ol className="steps">{k.steps.map(x => stepOf(x, i + 1, p.properties.find(y => y.id === x.propertyId)?.name ?? x.propertyId))}</ol>
            </li>;
          }}</StageList>
        </>}
        {many && by === "property" && p.progress.map(g => (
          <section key={g.propertyId || "project"} id={`property-${g.propertyId || "project"}`} className="stepgroup">
            <h3>{g.propertyId ? g.name : t("Whole project")}</h3>
            <StageList steps={p.steps.filter(s => s.propertyId === g.propertyId)}>{(s, i) => stepOf(s, i + 1)}</StageList>
          </section>
        ))}
        {p.canManage && (adding
          ? <EditPanel title="New step"><StepForm roles={p.roles} skills={p.skills} skillsPage={p.appoints} tasks={p.tasks} roleNeeds={p.roleNeeds} steps={p.steps} properties={p.properties} onCancel={() => setAdding(false)} onSave={async values => { if (await shape({ action: "add", ...values })) setAdding(false); }} /></EditPanel>
          : <button type="button" className="btn mt" onClick={() => setAdding(true)}>{t("＋ Add step")}</button>)}
      </Card>
      {p.seesLoans && !framed && <div><Loans project={p} save={body => run(() => post(`/projects/${projectId}/loans`, { ...body, ...as }))} /></div>}
    </div></>}
    {view === "team" && <div id="team"><Card title="Team" className="mb">
          {p.members.map(m => (
            <div className="listrow" key={`${m.name}-${m.role}`}>
              <span><b>{m.name}</b><br /><small>{t(m.role)}{(() => { const o = p.outside?.find(x => x.name === m.name); return o && <> · {t("No account")}{[o.organization, o.phone, o.email].filter(Boolean).map(x => ` · ${x}`)}</>; })()}</small></span>
              {p.canManage && <button type="button" className="btn" aria-label={`${t("Remove")} ${m.name}`} onClick={() => team({ ...m, remove: true })}>{t("Remove")}</button>}
            </div>
          ))}
          {p.canManage && <form id="team-form" className="form mt" onSubmit={async e => { e.preventDefault(); if (await team(member)) setMember({ name: "", role: "" }); }}>
            <label className="full">{t("Role on this project")}<select required value={member.role} onChange={e => setMember({ ...member, role: e.target.value })}>
              <option value="">{t("Choose a role")}</option>{p.roles.filter(r => p.appoints || r !== "Project manager").map(r => <option key={r} value={r}>{t(r)}</option>)}
            </select></label>
            <label className="full">{t("Name")}<Person people={p.people || []} fit={member.role && member.role !== "Project manager" ? p.fit?.[member.role] : null} value={member.name} onChange={name => setMember({ ...member, name })} /></label>
            {member.role && member.role !== "Project manager" && <p className="statfoot full">{t("A person who misses something can join the team, but is offered only the steps whose needs they hold.")}</p>}
            {!(p.people || []).length && <p className="statfoot full">{t("Nobody of the organization is listed yet. Add people under People and skills.")}</p>}
            <button className="btn full">{t("Add to team")}</button>
          </form>}
        </Card></div>}
    {view === "properties" && <ProjectProperties p={p} isParticipant={isParticipant} canRegister={canRegister} open={open} holds={holds} property={property} setProperty={setProperty} t={t} />}
    {view === "certificates" && !isParticipant && <ProjectCertificates projectId={projectId} query={query} onChanged={() => setVersion(v => v + 1)} />}
    {view === "timeline" && <ProjectTimeline project={p} />}
    {view === "history" && <Card title="History">
      <div className="activity history">
        {p.history.map((h, i) => <div className="event" key={i}><b>{[t(h.action), h.step && t(h.step)].filter(Boolean).join(" · ")}</b><small>{[h.detail, h.actor, day(h.at)].filter(Boolean).join(" · ")}</small></div>)}
      </div>
    </Card>}
  </>;
}
