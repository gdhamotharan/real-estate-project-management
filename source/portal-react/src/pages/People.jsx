import { today } from "../../server/clock.js";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { post, useApi } from "../api.js";
import { Card, EditPanel, Heading, Loading, Pill, useUi } from "../components.jsx";
import { useSession } from "../session.jsx";
import { useT } from "../i18n/index.jsx";
import { Roles, Tasks } from "./RolesAndTasks.jsx";

// The four kinds of thing recorded about a person, and what each is called.
const kinds = [["skill", "Skills"], ["certification", "Certificates"], ["experience", "Experience"], ["feature", "Special features"]];
const soonDays = 60;
const starter = [
  { name: "Reading Tamil deeds", kind: "skill", valueType: "choice", choices: ["Basic", "Good", "Expert"] },
  { name: "Reading encumbrance certificates", kind: "skill", valueType: "choice", choices: ["Basic", "Good", "Expert"] },
  { name: "Bar Council enrolment", kind: "certification", valueType: "flag" },
  { name: "Survey licence", kind: "certification", valueType: "flag", hasExpiry: true },
  { name: "Registered valuer certificate", kind: "certification", valueType: "flag", hasExpiry: true },
  { name: "Title work (years)", kind: "experience", valueType: "number" },
  { name: "Survey work (years)", kind: "experience", valueType: "number" },
  { name: "Valuation work (years)", kind: "experience", valueType: "number" },
];

// A certificate that is valid, ends soon, or has ended.
function Validity({ record }) {
  const t = useT(), limit = today(new Date(Date.now() + soonDays * 864e5));
  if (record.expired) return <Pill tone="red">{t(record.validFrom > today() ? "Not valid yet" : "Expired")}</Pill>;
  return record.validTo && record.validTo <= limit ? <Pill tone="amber">{t("Ends soon")}</Pill> : null;
}

function RecordForm({ person, start, options, onSave, onCancel }) {
  const t = useT();
  const [values, setValues] = useState({ definition: start?.definition ?? (options.length === 1 ? options[0].code : ""), value: start?.value === "yes" ? "" : start?.value ?? "", validFrom: "", validTo: "", reference: start?.reference ?? "" });
  const field = key => ({ value: values[key], onChange: e => setValues({ ...values, [key]: e.target.value }) });
  const d = options.find(x => x.code === values.definition);
  return (
    <form className="form" onSubmit={e => { e.preventDefault(); onSave({ ...values, person }); }}>
      <label className="full">{t("What")}<select required value={values.definition} onChange={e => setValues({ ...values, definition: e.target.value, value: "" })}>
        <option value="">{t("Choose")}</option>{options.map(x => <option key={x.code} value={x.code}>{t(x.name)}</option>)}</select></label>
      {d?.valueType === "choice" && <label className="full">{t("Level")}<select required {...field("value")}><option value="">{t("Choose")}</option>{d.choices.map(c => <option key={c}>{c}</option>)}</select></label>}
      {d?.valueType === "number" && <label className="full">{t("Number")}<input required type="number" min="0" step="any" {...field("value")} /></label>}
      {d?.valueType === "text" && <label className="full">{t("Value")}<input required maxLength={200} {...field("value")} /></label>}
      {d?.valueType === "date" && <label className="full">{t("Date")}<input required type="date" {...field("value")} /></label>}
      <label>{t("Valid from")}<input type="date" {...field("validFrom")} /></label>
      <label>{t("Valid until")}<input type="date" required={!!d?.hasExpiry} {...field("validTo")} /></label>
      <label className="full">{t("Reference (certificate number, issuer)")}<input maxLength={200} {...field("reference")} /></label>
      <button className="btn primary">{t("Save")}</button>
      <button type="button" className="btn" onClick={onCancel}>{t("Cancel")}</button>
    </form>
  );
}

// Name, email, phone and firm of a person without an account. The name cannot be changed.
function ContactForm({ start, onSave, onCancel }) {
  const t = useT(), { signedIn } = useSession(), [values, setValues] = useState({ name: "", email: "", phone: "", organization: "", active: true, ...start });
  const field = key => ({ value: values[key] ?? "", onChange: e => setValues({ ...values, [key]: e.target.value }) });
  return <form className="form" onSubmit={e => { e.preventDefault(); onSave(values); }}>
    {!start && <label className="full">{t("Name")}<input required maxLength={100} {...field("name")} /></label>}
    <label>{t("Email")}<input type="email" maxLength={150} {...field("email")} /></label>
    <label>{t("Phone")}<input type="tel" maxLength={20} {...field("phone")} /></label>
    <label className="full">{t("Firm or office")}<input maxLength={150} {...field("organization")} /></label>
    {!start && !signedIn && <label className="check full"><input type="checkbox" checked={!!values.account} onChange={e => setValues({ ...values, account: e.target.checked })} />{t("Would sign in (this preview has no accounts)")}</label>}
    {start && <label className="check full"><input type="checkbox" checked={values.active} onChange={e => setValues({ ...values, active: e.target.checked })} />{t("Can be added to projects")}</label>}
    <button className="btn primary">{t("Save")}</button>
    <button type="button" className="btn" onClick={onCancel}>{t("Cancel")}</button>
  </form>;
}

function PersonPage({ person: p, definitions, run, toCatalogue }) {
  const t = useT(), { signedIn } = useSession(), [adding, setAdding] = useState(null), [editing, setEditing] = useState(false), o = p.outside;
  return <>
    <Card title={p.person} aside={(signedIn || o) && <span>{p.account ? `${t("Account")}: ${t(p.account)}` : t("No account")}{!p.active && <> <Pill tone="red">{t(o ? "Not active" : "Disabled")}</Pill></>}</span>} className="mb">
      {o && (editing
        ? <EditPanel title="Editing" name={p.person}><ContactForm start={o} onCancel={() => setEditing(false)} onSave={values => run(() => post(`/people/${o.id}`, values), "Saved.", () => setEditing(false))} /></EditPanel>
        : <div className="listrow"><span>{[o.organization, o.phone, o.email].filter(Boolean).join(" · ") || t("No contact details")}<small>{t("Works without an account: the project manager records their work.")}</small></span>
          <button type="button" className="btn" onClick={() => setEditing(true)}>{t("Edit")}</button></div>)}
      <h3>{t("Roles on projects")}</h3>
      {p.roles.map(r => <div className="listrow" key={`${r.projectId}-${r.role}`}><Link to={`/projects/${r.projectId}`}>{r.projectId} · {r.project}</Link><span>{t(r.role)}</span></div>)}
      {!p.roles.length && <p className="statfoot">{t("Not on any project. Add them under Team on a project page.")}</p>}
    </Card>
    {kinds.map(([kind, title]) => {
      const options = definitions.filter(d => d.kind === kind), records = p.grants.filter(g => g.kind === kind);
      return <Card key={kind} title={title} className="mb" aside={options.length > 0 && adding?.kind !== kind && <button type="button" className="btn" onClick={() => setAdding({ kind })}>{t("＋ Add")}</button>}>
        {records.map(g => (
          <div className="listrow" key={g.id}>
            <div><b>{t(g.name)}</b>{g.value !== "yes" && `: ${g.value}`}<small>{[g.reference, g.validFrom && `${t("from")} ${g.validFrom}`, g.validTo && `${t("until")} ${g.validTo}`].filter(Boolean).join(" · ")}</small></div>
            <div className="rowend"><Validity record={g} />
              {kind === "certification" && g.validTo && <button type="button" className="btn" onClick={() => setAdding({ kind, start: g })}>{t("Renew")}</button>}
              <button type="button" className="btn" aria-label={`${t("Remove")} ${t(g.name)}`} onClick={() => run(() => post(`/attributes/people/${g.id}/remove`, {}), "Removed.")}>{t("Remove")}</button></div>
          </div>
        ))}
        {!records.length && <p className="statfoot">{t("Nothing recorded.")}</p>}
        {!options.length && <p className="statfoot">{t("Nothing of this kind is in the catalogue yet.")} <button type="button" className="linklike" onClick={toCatalogue}>{t("Open the catalogue")}</button></p>}
        {kind === "experience" && p.done.length > 0 && <><h3>{t("Work done here (approved steps)")}</h3>
          {p.done.map(d => <div className="listrow" key={d.title}><span>{t(d.title)}</span><b>{d.count}</b></div>)}</>}
        {adding?.kind === kind && <EditPanel title={adding.start ? "Renewing" : "Adding for"} name={adding.start ? t(adding.start.name) : p.person}>
          <RecordForm key={adding.start?.id ?? "new"} person={p.person} start={adding.start} options={options} onCancel={() => setAdding(null)}
            onSave={values => run(() => post("/attributes/people", values), "Saved.", () => setAdding(null))} /></EditPanel>}
      </Card>;
    })}
  </>;
}

const blank = { name: "", kind: "skill", valueType: "choice", choices: "Basic, Good, Expert", hasExpiry: false };
const ways = [["flag", "Yes or no"], ["choice", "A level from a list"], ["number", "A number, such as years"], ["text", "Text"], ["date", "A date"]];

// What can be recorded and asked for. Once something is in use, how it is recorded stays the same.
function Catalogue({ definitions, run }) {
  const t = useT(), [open, setOpen] = useState(null);
  const save = values => run(() => post("/attributes", { ...values, choices: values.choices.split(",").map(x => x.trim()).filter(Boolean) }), "Saved.", () => setOpen(null));
  const set = change => setOpen({ ...open, ...change });
  const form = open && <EditPanel title={open.code ? "Editing" : "New in the catalogue"} name={open.code && open.name}><form className="form" onSubmit={e => { e.preventDefault(); save(open); }}>
    <label className="full">{t("Name")}<input required maxLength={80} value={open.name} onChange={e => set({ name: e.target.value })} /></label>
    <label>{t("Kind")}<select value={open.kind} onChange={e => set({ kind: e.target.value, ...(open.code ? {} : e.target.value === "experience" ? { valueType: "number" } : e.target.value === "certification" ? { valueType: "flag" } : {}) })}>{kinds.map(([k, label]) => <option key={k} value={k}>{t(label)}</option>)}</select></label>
    <label>{t("Recorded as")}<select value={open.valueType} disabled={open.inUse > 0} onChange={e => set({ valueType: e.target.value })}>{ways.map(([k, label]) => <option key={k} value={k}>{t(label)}</option>)}</select></label>
    {open.valueType === "choice" && <label className="full">{t("Choices from lowest to highest, separated by commas")}<input required value={open.choices} onChange={e => set({ choices: e.target.value })} /></label>}
    <label className="check full"><input type="checkbox" checked={open.hasExpiry} onChange={e => set({ hasExpiry: e.target.checked })} />{t("It expires, so an expiry date is needed")}</label>
    <button className="btn primary">{t("Save")}</button><button type="button" className="btn" onClick={() => setOpen(null)}>{t("Cancel")}</button>
  </form></EditPanel>;
  return <Card title="Catalogue" aside={!open && <button type="button" className="btn primary" onClick={() => setOpen(blank)}>{t("＋ Add to the catalogue")}</button>}>
    <p className="statfoot">{t("What can be recorded for a person, and asked of them for a step of a project.")}</p>
    {!definitions.length && !open && <p><button type="button" className="btn" onClick={() => run(async () => { for (const x of starter) await post("/attributes", x); }, "Saved.")}>{t("Add a starter list for property work")}</button></p>}
    {open && !open.code && form}
    {kinds.map(([kind, title]) => {
      const own = definitions.filter(d => d.kind === kind);
      return own.length > 0 && <section key={kind}><h3>{t(title)}</h3>{own.map(d => (
        <div key={d.code}><div className="listrow">
          <div><b>{t(d.name)}</b><small>{[t(ways.find(([k]) => k === d.valueType)[1]), d.choices.join(" < "), d.hasExpiry && t("expires"), `${t("Used")}: ${d.inUse}`].filter(Boolean).join(" · ")}</small></div>
          <div className="rowend"><button type="button" className="btn" onClick={() => setOpen({ ...d, choices: d.choices.join(", ") })}>{t("Edit")}</button>
            {!d.inUse && <button type="button" className="btn" onClick={() => run(() => post(`/attributes/${d.code}/remove`, {}), "Removed.")}>{t("Remove")}</button>}</div>
        </div>{open?.code === d.code && form}</div>
      ))}</section>;
    })}
  </Card>;
}

// People, what they can do and what they are doing. Accounts and passwords are under Administration.
export function People() {
  const { isAdmin } = useSession();
  const t = useT(), { toast } = useUi(), { signedIn } = useSession(), [params, setParams] = useSearchParams(), [version, setVersion] = useState(0);
  const { data, error } = useApi("/attributes", version), [problem, setProblem] = useState(""), [search, setSearch] = useState(""), [name, setName] = useState(""), [newPerson, setNewPerson] = useState(false);
  // After a save the page keeps what it shows until the new data is there.
  const [kept, setKept] = useState(null);
  if (data && data !== kept) setKept(data);
  const shown = data ?? kept;
  if (!shown) return <Loading error={error} />;
  const tab = params.get("tab") ?? "", catalogue = tab === "catalogue", who = params.get("person");
  const run = async (work, done, after) => {
    setProblem("");
    try { await work(); toast(done); after?.(); } catch (e) { setProblem(e.message); window.scrollTo({ top: 0 }); }
    setVersion(v => v + 1);
  };
  const person = shown.people.find(p => p.person === who) ?? (who ? { person: who, account: "", active: true, roles: [], done: [], open: 0, grants: [] } : null);
  const list = shown.people.filter(p => [p.person, p.account, ...p.roles.map(r => r.role), ...p.grants.map(g => g.name)].join(" ").toLowerCase().includes(search.trim().toLowerCase()));
  const go = next => { setProblem(""); setParams(next); };
  const of = (p, kind) => p.grants.filter(g => g.kind === kind);
  return <>
    <Heading title="People and skills" sub="Who works on projects, what they can do, their certificates and their experience. Steps of a project can ask for these, and then only people who have them can be assigned.">
      {signedIn && <Link className="btn" to="/admin">{t("Accounts and passwords")}</Link>}
    </Heading>
    <nav className="property-tabs" aria-label={t("People and skills")}>
      <Link to="/people" className={tab ? "" : "active"}>{t("People")}</Link>
      <Link to="/people?tab=roles" className={tab === "roles" ? "active" : ""}>{t("Roles")}</Link>
      <Link to="/people?tab=catalogue" className={catalogue ? "active" : ""}>{t("Skills and certificates")}</Link>
      <Link to="/people?tab=tasks" className={tab === "tasks" ? "active" : ""}>{t("Tasks")}</Link>
    </nav>
    {problem && <p className="error" role="alert">{t(problem)}</p>}
    {tab === "roles" ? <Roles run={run} /> : tab === "tasks" ? <Tasks run={run} /> : catalogue ? <Catalogue definitions={shown.definitions} run={run} />
      : person ? <><p><button type="button" className="btn" onClick={() => go({})}>← {t("All people")}</button></p>
        <PersonPage key={person.person} person={person} definitions={shown.definitions} run={run} toCatalogue={() => go({ tab: "catalogue" })} /></>
      : <Card title="People">
        <div className="searchrow"><input aria-label={t("Search by name, role or skill")} placeholder={t("Search by name, role or skill")} value={search} onChange={e => setSearch(e.target.value)} /></div>
        <div className="tablewrap"><table>
          <thead><tr>{["Name", "Roles on projects", "Skills", "Certificates", "Experience", "Open work"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
          <tbody>{list.map(p => <tr key={p.person}>
            <td><button type="button" className="linklike" onClick={() => go({ person: p.person })}><b>{p.person}</b></button>{p.outside && <small>{t("No account")}{!p.active && ` · ${t("Not active")}`}</small>}</td>
            <td>{[...new Set(p.roles.map(r => t(r.role)))].join(", ") || "—"}</td>
            <td>{of(p, "skill").map(g => `${t(g.name)}${g.value !== "yes" ? ` (${g.value})` : ""}`).join(", ") || "—"}</td>
            <td>{of(p, "certification").map(g => <div key={g.id}>{t(g.name)} <Validity record={g} /></div>)}{!of(p, "certification").length && "—"}</td>
            <td>{[...of(p, "experience").map(g => `${t(g.name)}: ${g.value}`), p.done.length > 0 && `${t("Steps done here")}: ${p.done.reduce((n, d) => n + d.count, 0)}`].filter(Boolean).join(", ") || "—"}</td>
            <td>{p.open || "—"}</td>
          </tr>)}</tbody>
        </table></div>
        {!list.length && <p className="statfoot">{t("Nobody found.")}</p>}
        {newPerson
          ? <EditPanel title="Someone without an account"><ContactForm onCancel={() => setNewPerson(false)} onSave={values => run(() => post("/people", values), "Saved.", () => { setNewPerson(false); go({ person: values.name.trim() }); })} /></EditPanel>
          : <p className="mt"><button type="button" className="btn" onClick={() => setNewPerson(true)}>{t(signedIn ? "＋ Someone without an account" : "＋ Add a person")}</button> {isAdmin && <Link className="btn" to="/admin">{t("＋ Add an account")}</Link>} <span className="statfoot">{t("For an outside advocate or surveyor who will not sign in. People who sign in get an account under Administration.")}</span></p>}
        {!signedIn && <form className="searchrow mt" onSubmit={e => { e.preventDefault(); if (name.trim()) go({ person: name.trim() }); }}><input aria-label={t("Name of another person")} placeholder={t("Name of another person")} maxLength={100} value={name} onChange={e => setName(e.target.value)} /><button className="btn">{t("Open")}</button></form>}
      </Card>}
  </>;
}
