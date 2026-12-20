// Administration for the .NET API: accounts, services, document templates and outside connections.
import { when } from "../../server/clock.js";
import { useState } from "react";
import { post, useApi } from "../api.js";
import { Card, Heading, Loading, Modal, Pill, Table, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";

const authNames = { none: "No key", apiKey: "API key in a header", bearer: "Bearer token", basic: "User name and password" };

// A form in a dialog. `fields` returns the inputs for the current values.
function Editor({ title, initial, path, onClose, children }) {
  const t = useT(), { toast, changed } = useUi();
  const [values, setValues] = useState(initial);
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const set = (name, value) => setValues(v => ({ ...v, [name]: value }));
  const bind = name => ({ value: values[name] ?? "", onChange: e => set(name, e.target.value) });
  const check = name => ({ type: "checkbox", checked: !!values[name], onChange: e => set(name, e.target.checked) });
  const send = async event => {
    event.preventDefault();
    setBusy(true);
    setError("");
    // An empty number box means "not set".
    const data = Object.fromEntries(Object.entries(values).map(([k, v]) => [k, v === "" && ["fee", "turnaroundDays", "timeoutSeconds"].includes(k) ? null : v]));
    for (const k of ["fee", "turnaroundDays", "timeoutSeconds"]) if (typeof data[k] === "string") data[k] = Number(data[k]);
    try {
      await post(path, data);
      changed();
      toast("Saved.");
      onClose();
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };
  return (
    <Modal title={title} onClose={onClose}>
      <form className="form" onSubmit={send}>
        {children({ values, set, bind, check })}
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary full" disabled={busy}>{t("Save")}</button>
      </form>
    </Modal>
  );
}

const Options = ({ list }) => {
  const t = useT();
  return list.map(x => (Array.isArray(x) ? <option key={x[0]} value={x[0]}>{t(x[1])}</option> : <option key={x} value={x}>{t(x)}</option>));
};

function useList(path) {
  const { version } = useUi();
  return useApi(path, version);
}

function Users() {
  const t = useT(), [editing, setEditing] = useState(null);
  const { data, error } = useList("/users");
  const properties = useList("/properties").data;
  if (!data) return <Loading error={error} />;
  const adding = editing && !editing.id;
  return (
    <>
      <Card title="Accounts" aside={<button type="button" className="btn primary" onClick={() => setEditing({ role: "Operations", properties: [] })}>{t("＋ Add account")}</button>}>
        <div className="tablewrap"><table>
          <thead><tr>{["Name", "Email", "Role", "Status", ""].map((h, i) => <th key={i} scope="col">{h && t(h)}</th>)}</tr></thead>
          <tbody>{data.users.map(u => (
            <tr key={u.id}>
              <td><strong>{u.name}</strong></td><td>{u.email}</td><td>{t(u.role)}</td>
              <td><Pill tone={u.active ? "green" : "blue"}>{u.active ? "Active" : "Disabled"}</Pill></td>
              <td><button type="button" className="btn" onClick={() => setEditing(u)}>{t("Edit")}</button></td>
            </tr>
          ))}</tbody>
        </table></div>
        <p className="statfoot">{t("Accounts are disabled, not deleted, so history stays attributable. No email is sent: give the password to the person yourself.")}</p>
      </Card>
      <Card className="mt" title="Sign-in history" aside="Latest 30">
        <Table headers={["When", "Email", "Event"]} rows={data.signIns.map(s => [when(s.at), s.email, s.action])} />
      </Card>
      {editing && (
        <Editor title={adding ? "Add account" : editing.name} path={adding ? "/users" : `/users/${editing.id}`} onClose={() => setEditing(null)}
          initial={adding ? { name: "", email: "", role: "Operations", password: "", properties: [] } : { role: editing.role, active: editing.active, password: "", properties: editing.properties }}>
          {({ values, set, bind, check }) => <>
            {adding && <>
              <label>{t("Name")}<input {...bind("name")} required maxLength={100} /></label>
              <label>{t("Email")}<input type="email" {...bind("email")} required /></label>
            </>}
            <label>{t("Role")}<select {...bind("role")}><Options list={data.roles} /></select></label>
            <label>{t(adding ? "Password" : "New password (leave blank to keep)")}<input type="password" autoComplete="new-password" {...bind("password")} required={adding} /></label>
            {!adding && <label className="rb-check full"><input {...check("active")} />{t("Account is active")}</label>}
            {values.role === "Property owner" && (
              <fieldset className="full checks">
                <legend>{t("Properties this person may see")}</legend>
                {properties?.items.map(p => (
                  <label key={p.id} className="check">
                    <input type="checkbox" checked={values.properties.includes(p.id)} onChange={e => set("properties", e.target.checked ? [...values.properties, p.id] : values.properties.filter(x => x !== p.id))} />
                    {p.id} · {p.name}
                  </label>
                ))}
              </fieldset>
            )}
          </>}
        </Editor>
      )}
    </>
  );
}

function Services() {
  const types = useApi("/project-types"), t = useT(), [editing, setEditing] = useState(null);
  const { data, error } = useList("/config/services");
  if (!data) return <Loading error={error} />;
  return (
    <>
      <Card title="Services offered" aside={<button type="button" className="btn primary" onClick={() => setEditing({ category: data.categories[0], active: true })}>{t("＋ Add service")}</button>}>
        <div className="tablewrap"><table>
          <thead><tr>{["Service", "Category", "Fee (₹)", "Days", "Status", ""].map((h, i) => <th key={i} scope="col">{h && t(h)}</th>)}</tr></thead>
          <tbody>{data.items.map(s => (
            <tr key={s.id}>
              <td><span className="wrap"><strong>{t(s.name)}</strong></span></td><td>{t(s.category)}</td><td>{s.fee?.toLocaleString("en-IN") ?? "—"}</td><td>{s.turnaroundDays ?? "—"}</td>
              <td><Pill tone={s.active ? "green" : "blue"}>{s.active ? "Offered" : "Not offered"}</Pill></td>
              <td><button type="button" className="btn" onClick={() => setEditing(s)}>{t("Edit")}</button></td>
            </tr>
          ))}</tbody>
        </table></div>
        <p className="statfoot">{t("Turnaround days give a new request its due date. Fees are recorded here but not yet charged.")}</p>
      </Card>
      {editing && (
        <Editor title={editing.id ? "Edit service" : "Add service"} path={editing.id ? `/config/services/${editing.id}` : "/config/services"} onClose={() => setEditing(null)}
          initial={{ name: "", description: "", documentType: "", projectType: "general", fee: "", turnaroundDays: "", ...editing, ...(editing.fee == null && { fee: "" }), ...(editing.turnaroundDays == null && { turnaroundDays: "" }) }}>
          {({ values, bind, check }) => <>
            <label className="full">{t("Service name")}<input {...bind("name")} required maxLength={150} /></label>
            <label>{t("Category")}<select {...bind("category")}><Options list={data.categories} /></select></label>
            {values.category === "Deed drafting" && (
              <label>{t("Document it drafts")}<select {...bind("documentType")} required><option value="">—</option><Options list={data.documentTypes.map(d => [d.id, d.name])} /></select></label>
            )}
            <label className="full">{t("Description")}<input {...bind("description")} maxLength={300} /></label>
            <label>{t("Project type it starts")}<select {...bind("projectType")}><Options list={(types.data?.items ?? [{ code: "general", name: "General" }]).map(x => [x.code, x.name])} /></select></label>
            <label>{t("Fee (₹)")}<input type="number" min="0" step="0.01" {...bind("fee")} /></label>
            <label>{t("Turnaround days")}<input type="number" min="0" step="1" {...bind("turnaroundDays")} /></label>
            <label className="rb-check full"><input {...check("active")} />{t("Offered to customers")}</label>
          </>}
        </Editor>
      )}
    </>
  );
}

function Templates() {
  const t = useT(), { toast, changed } = useUi();
  const { data, error } = useList("/config/templates");
  if (!data) return <Loading error={error} />;
  const choose = async (templateId, choice) => {
    try {
      await post("/config/templates", { templateId, ...choice });
      changed();
    } catch (e) {
      toast(e.message);
    }
  };
  return (
    <Card title="Document templates" aside="Which templates are offered, and which is chosen first">
      {data.types.map(type => (
        <div key={type.id}>
          <h3>{t(type.name)}</h3>
          {data.items.filter(x => x.type === type.id).map(x => (
            <div className="listrow" key={x.id}>
              <div><b>{x.builtIn ? t(x.name) : x.name}</b><small>{t(x.builtIn ? "Built in" : "Added by your organisation")}</small></div>
              <div className="rowend">
                <label className="check"><input type="checkbox" checked={x.offered} onChange={e => choose(x.id, { offered: e.target.checked })} />{t("Offered")}</label>
                <label className="check"><input type="radio" name={`default-${type.id}`} checked={x.isDefault} disabled={!x.offered} onChange={() => choose(x.id, { default: true })} />{t("Default")}</label>
              </div>
            </div>
          ))}
        </div>
      ))}
      <p className="statfoot">{t("Template wording is edited on the Deeds & Documents page.")}</p>
    </Card>
  );
}

function Connections() {
  const t = useT(), { changed, toast } = useUi();
  const { data, error } = useList("/config/integrations");
  const [editing, setEditing] = useState(null);
  const [testing, setTesting] = useState("");
  if (!data) return <Loading error={error} />;
  const test = async item => {
    setTesting(item.key);
    try {
      const answer = await post(`/config/integrations/${item.key}/test`, {});
      toast(answer.ok ? "Connection answered." : "Connection failed.");
    } catch (e) {
      toast(e.message);
    }
    setTesting("");
    changed();
  };
  return (
    <>
      <Card title="External connections" aside={<button type="button" className="btn primary" onClick={() => setEditing({ category: "Other" })}>{t("＋ Add connection")}</button>}>
        <p className="statfoot">{t("Settings and a connection test only. No feature sends data to these services yet.")}</p>
        {data.items.map(i => (
          <div className="listrow" key={i.key}>
            <div>
              <b>{t(i.name)}</b>
              <small>{t(i.category)} · {i.baseUrl || t("No address set")}{i.testedAt && ` · ${t("Last test")} ${when(i.testedAt)}: ${i.testResult}`}</small>
            </div>
            <div className="rowend">
              <Pill tone={i.enabled ? "green" : "blue"}>{i.enabled ? "Switched on" : "Switched off"}</Pill>
              <button type="button" className="btn" disabled={!i.baseUrl || testing === i.key} onClick={() => test(i)}>{t(testing === i.key ? "Testing…" : "Test")}</button>
              <button type="button" className="btn" onClick={() => setEditing(i)}>{t("Configure")}</button>
            </div>
          </div>
        ))}
      </Card>
      {editing && (
        <Editor title={editing.key ? "Configure connection" : "Add connection"} path={editing.key ? `/config/integrations/${editing.key}` : "/config/integrations"} onClose={() => setEditing(null)}
          initial={{ name: "", category: "Other", baseUrl: "", authType: "none", headerName: "", userName: "", secret: "", clearSecret: false, timeoutSeconds: 15, enabled: false, ...editing }}>
          {({ values, bind, check }) => <>
            <label>{t("Name")}<input {...bind("name")} required maxLength={100} /></label>
            <label>{t("Category")}<select {...bind("category")}><Options list={data.categories} /></select></label>
            <label className="full">{t("Service address")}<input {...bind("baseUrl")} placeholder="https://" maxLength={500} /></label>
            <label>{t("Sign-in method")}<select {...bind("authType")}><Options list={data.authTypes.map(a => [a, authNames[a]])} /></select></label>
            <label>{t("Time limit (seconds)")}<input type="number" min="1" max="120" {...bind("timeoutSeconds")} /></label>
            {values.authType === "apiKey" && <label className="full">{t("Header name")}<input {...bind("headerName")} placeholder="X-Api-Key" /></label>}
            {values.authType === "basic" && <label className="full">{t("User name")}<input {...bind("userName")} autoComplete="off" /></label>}
            {values.authType !== "none" && <>
              <label className="full">{t("Key or password")}<input type="password" autoComplete="new-password" {...bind("secret")} placeholder={editing.hasSecret ? t("Saved. Leave blank to keep it.") : ""} /></label>
              {editing.hasSecret && <label className="rb-check full"><input {...check("clearSecret")} />{t("Remove the saved key")}</label>}
            </>}
            <label className="rb-check full"><input {...check("enabled")} />{t("Switched on")}</label>
          </>}
        </Editor>
      )}
    </>
  );
}

export function DemoRequests() {
  const t = useT(), { changed, toast } = useUi();
  const { data, error } = useList("/demo-requests");
  if (!data) return <Loading error={error} />;
  const handled = async id => {
    try {
      await post(`/demo-requests/${id}/handled`, {});
      changed();
    } catch (e) {
      toast(e.message);
    }
  };
  return (
    <Card title="Demo requests">
      <p className="statfoot">{t("Requests from the website form. No email is sent when one arrives.")}</p>
      {!data.length && <p>{t("Nothing to show.")}</p>}
      {data.map(r => (
        <div className="listrow filerow" key={r.id}>
          <div>
            <b>{r.name}</b> <Pill tone={r.handledBy ? "green" : "amber"}>{r.handledBy ? "Handled" : "New"}</Pill>
            <small>{r.organization} · {r.role} · {r.email}{r.phone && ` · ${r.phone}`}</small>
            <small>{t("Interested in")}: {r.interest || "—"} · {when(r.at)}</small>
            {r.message && <small>{r.message}</small>}
          </div>
          {!r.handledBy && <button type="button" className="btn" onClick={() => handled(r.id)}>{t("Mark handled")}</button>}
        </div>
      ))}
    </Card>
  );
}

const sections = [["demo", "Demo requests", DemoRequests], ["users", "Accounts", Users], ["services", "Services", Services], ["templates", "Document templates", Templates], ["connections", "External connections", Connections]];

export default function Settings() {
  // Requests from the public website go to whoever runs the installation.
  const { user } = useSession(), offered = sections.filter(([key]) => key !== "demo" || user?.receivesRequests);
  const t = useT(), [chosen, setChosen] = useState("users");
  const Section = sections.find(s => s[0] === chosen)[2];
  return (
    <>
      <Heading title="Administration" sub="Accounts, services, document templates and connections to outside services." />
      <nav className="property-tabs" aria-label={t("Administration")}>
        {offered.map(([key, label]) => <button type="button" key={key} className={key === chosen ? "active" : ""} aria-pressed={key === chosen} onClick={() => setChosen(key)}>{t(label)}</button>)}
      </nav>
      <Section />
    </>
  );
}
