import { useState } from "react";
import { post, useApi } from "../api.js";
import { Card, EditPanel, Heading, Loading, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { longDay } from "../../server/clock.js";
import { DemoRequests } from "./Settings.jsx";

const rule = "At least 10 characters, with a capital letter, a small letter and a number. No email is sent: give the password to the person yourself.";
const blank = { name: "", adminName: "", adminEmail: "", adminPassword: "" };

function Form({ start, fields, button, onSave, onCancel }) {
  const t = useT(), [values, setValues] = useState(start), [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const input = (key, label, props = {}) => fields.includes(key) && <label className={key === "name" ? "full" : ""}>{t(label)}<input required maxLength={100} {...props} value={values[key]} onChange={e => setValues({ ...values, [key]: e.target.value })} /></label>;
  return (
    <form className="form" onSubmit={async e => { e.preventDefault(); setBusy(true); setError(""); try { await onSave(values); } catch (x) { setError(x.message); setBusy(false); } }}>
      {input("name", "Name of the organization", { maxLength: 80 })}
      {input("adminName", "Name of its administrator")}
      {input("adminEmail", "Email address", { type: "email" })}
      {input("adminPassword", "First password", { type: "password", autoComplete: "new-password", minLength: 10 })}
      {fields.includes("adminPassword") && <p className="statfoot full">{t(rule)}</p>}
      {error && <p className="error full" role="alert">{t(error)}</p>}
      <button className="btn primary" disabled={busy}>{t(button)}</button>
      <button type="button" className="btn" onClick={onCancel}>{t("Cancel")}</button>
    </form>
  );
}

// For the platform administrator: the organizations and who runs each one. Their records are not shown here or anywhere else.
export function Organizations() {
  const t = useT(), { toast } = useUi(), [version, setVersion] = useState(0), [open, setOpen] = useState("");
  const { data, error } = useApi("/tenants", version), [kept, setKept] = useState(null);
  if (data && data !== kept) setKept(data);
  const shown = data ?? kept;
  if (!shown) return <Loading error={error} />;
  const save = async (path, body, done) => { await post(path, body); toast(done); setOpen(""); setVersion(v => v + 1); };
  const toggle = async o => {
    if (o.active && !window.confirm(`${o.name}: ${t("Everyone of this organization is signed out and cannot sign in. Nothing is deleted. Switch it off?")}`)) return;
    try { await save(`/tenants/${o.code}`, { active: !o.active }, "Saved."); } catch (e) { toast(e.message); }
  };
  return <>
    <Heading title="Organizations" sub="Each organization has its own properties, projects, people and settings, and never sees those of another. You see who runs them, not their records.">
      {open !== "new" && <button type="button" className="btn primary" onClick={() => setOpen("new")}>{t("＋ New organization")}</button>}
    </Heading>
    {open === "new" && <div className="mb"><EditPanel title="New organization"><Form start={blank} fields={["name", "adminName", "adminEmail", "adminPassword"]} button="Add organization" onCancel={() => setOpen("")} onSave={v => save("/tenants", v, "Organization added.")} /></EditPanel></div>}
    {shown.items.map(o => <Card key={o.code} title={o.name} className="mb" aside={<Pill tone={o.active ? "green" : "red"}>{o.active ? "Active" : "Switched off"}</Pill>}>
      <p className="statfoot">{t("Accounts")}: {o.accounts} · {t("Since")} {longDay(o.createdAt)}</p>
      <h3>{t("Administrators")}</h3>
      {o.administrators.map(a => <div className="listrow" key={a.email}><div><b>{a.name}</b><small>{a.email}</small></div>{!a.active && <Pill tone="red">Disabled</Pill>}</div>)}
      {open === `${o.code}/name` ? <EditPanel title="Renaming" name={o.name}><Form start={{ name: o.name }} fields={["name"]} button="Save" onCancel={() => setOpen("")} onSave={v => save(`/tenants/${o.code}`, v, "Saved.")} /></EditPanel>
        : open === `${o.code}/admin` ? <EditPanel title="Administrator of" name={o.name}><p className="statfoot" style={{ padding: "10px 14px 0" }}>{t("For an administrator in the list above, the same email address sets a new password.")}</p>
          <Form start={{ ...blank, adminName: o.administrators[0]?.name ?? "", adminEmail: o.administrators[0]?.email ?? "" }} fields={["adminName", "adminEmail", "adminPassword"]} button="Save" onCancel={() => setOpen("")} onSave={({ adminName, adminEmail, adminPassword }) => save(`/tenants/${o.code}`, { adminName, adminEmail, adminPassword }, "Saved.")} /></EditPanel>
        : <div className="stepactions mt">
          <button type="button" className="btn" onClick={() => setOpen(`${o.code}/name`)}>{t("Rename")}</button>
          <button type="button" className="btn" onClick={() => setOpen(`${o.code}/admin`)}>{t("Administrator or password")}</button>
          <button type="button" className="btn" onClick={() => toggle(o)}>{t(o.active ? "Switch off" : "Switch on")}</button>
        </div>}
    </Card>)}
    <DemoRequests />
  </>;
}
