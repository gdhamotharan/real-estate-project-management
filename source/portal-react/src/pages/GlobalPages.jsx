import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ext } from "./plan/kit.jsx";
import { ReportsTabs } from "./plan/Portfolio.jsx";
import { post } from "../api.js";
import { useSession } from "../session.jsx";
import { useApi } from "../api.js";
import { Card, Demo, Heading, Loading, Modal, PropertyLink, Rows, Stats, Table, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { RequestTable } from "./Requests.jsx";
import { longDay } from "../../server/clock.js";

const property = r => <><PropertyLink id={r.propertyId}>{r.propertyName}</PropertyLink><br /><small>{r.propertyId}</small></>;

// The rows of a page as a file that a spreadsheet opens. Lists inside a row are joined; other nested values are left out.
function download(name, rows) {
  const keys = [...new Set(rows.flatMap(r => Object.keys(r)))].filter(k => rows.some(r => r[k] === null || typeof r[k] !== "object" || Array.isArray(r[k])));
  const cell = v => `"${String(Array.isArray(v) ? v.join("; ") : v ?? "").replace(/"/g, '""')}"`;
  const text = [keys.map(cell).join(","), ...rows.map(r => keys.map(k => cell(r[k])).join(","))].join("\r\n");
  const link = Object.assign(document.createElement("a"), { href: URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" })), download: `${name}.csv` });
  link.click();
  URL.revokeObjectURL(link.href);
}

function Page({ path, title, sub, action, children }) {
  const { version } = useUi(), t = useT();
  const { data, error } = useApi(path, version);
  // What the page lists: its items, or its first list of records.
  const rows = data && (Array.isArray(data.items) ? data.items : Object.values(data).find(v => Array.isArray(v) && v.length && typeof v[0] === "object" && !Array.isArray(v[0])));
  return (
    <>
      <Heading title={title} sub={sub}>{rows?.length > 0 && <button type="button" className="btn" onClick={() => download(path.slice(1), rows)}>{t("↓ Export")}</button>}{action}</Heading>
      {data ? <>{data.stats && <Stats items={data.stats} />}{children(data)}</> : <Loading error={error} />}
    </>
  );
}

// A customer or partner organization: added, or changed. One that is no longer worked with is set Inactive, not removed.
function PartnerForm({ start, lists, onClose }) {
  const t = useT(), { changed, toast } = useUi();
  const [values, setValues] = useState({ name: "", segment: lists.segments[0], contact: "", status: "Active", ...start }), [error, setError] = useState("");
  const bind = key => ({ value: values[key] ?? "", onChange: e => setValues({ ...values, [key]: e.target.value }) });
  const save = async e => {
    e.preventDefault();
    try { await post(start ? `/partners/${start.id}` : "/partners", values); changed(); toast("Saved."); onClose(); } catch (x) { setError(x.message); }
  };
  return (
    <Modal title={start ? start.name : "Add organization"} onClose={onClose}>
      <form className="form" onSubmit={save}>
        <label className="full">{t("Organization")}<input required maxLength={150} {...bind("name")} /></label>
        <label>{t("Kind")}<select {...bind("segment")}>{[...lists.segments, ...(start?.segment && !lists.segments.includes(start.segment) ? [start.segment] : [])].map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
        <label>{t("Status")}<select {...bind("status")}>{lists.states.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
        <label className="full">{t("Contact")}<input maxLength={200} {...bind("contact")} /></label>
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary full">{t("Save")}</button>
      </form>
    </Modal>
  );
}

// The people the company works with on land: brokers, advocates, surveyors, liaison agents and banks; and, as their
// own view, every landowner recorded on the lands, with what each holds.
export function Partners() {
  const t = useT(), { signedIn, user } = useSession(), [editing, setEditing] = useState(null), [params] = useSearchParams();
  const may = !signedIn || ["Administrator", "Operations"].includes(user.role), owners = params.get("view") === "landowners";
  const tabs = <nav className="property-tabs" aria-label={t("Brokers & partners")}>
    <Link to="/partners" className={owners ? "" : "active"}>{t("Brokers & partners")}</Link>
    <Link to="/partners?view=landowners" className={owners ? "active" : ""}>{t("Landowners")}</Link>
  </nav>;
  if (owners) return <><Heading title="Landowners" sub="Every landowner recorded on your lands, with the lands, survey numbers and extent each holds. Contact details stay on each land's Parcels tab." />{tabs}<Landowners /></>;
  return (
    <Page path="/partners" title="Brokers & partners" sub="The people and firms you work with on land: brokers, advocates, surveyors, liaison agents and banks." action={may && <button type="button" className="btn primary" onClick={() => setEditing({})}>{t("＋ Add")}</button>}>
      {data => <>
        {tabs}
        <Card title="Organizations">
          <Table headers={["ID", "Organization", "Kind", "Contact", "Status", ""]} status={[4]}
            rows={data.items.map(p => [p.id, p.name, p.segment, p.contact, p.status, may && <button type="button" className="btn" onClick={() => setEditing(p)}>{t("Edit")}</button>])} />
        </Card>
        {editing && <PartnerForm start={editing.id ? editing : null} lists={data} onClose={() => setEditing(null)} />}
      </>}
    </Page>
  );
}

function Landowners() {
  const t = useT(), { version } = useUi(), { data, error } = useApi("/land-owners", version), [q, setQ] = useState("");
  if (!data) return <Loading error={error} />;
  const words = q.trim().toLowerCase(), rows = data.items.filter(o => !words || `${o.name} ${o.relation} ${o.surveys.join(" ")} ${o.lands.map(l => l.name).join(" ")}`.toLowerCase().includes(words));
  return <Card title={`${data.items.length} ${t("landowners")}`}>
    <div className="searchrow mb"><input value={q} onChange={e => setQ(e.target.value)} aria-label={t("Search")} placeholder={t("Name, relation, survey number or land")} /></div>
    <div className="tablewrap"><table className="compact">
      <thead><tr>{["Landowner", "Lands", "Survey numbers", "Extent"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
      <tbody>{rows.map(o => <tr key={o.id || o.name}>
        <td><b>{o.name}</b>{(o.relation || o.id) && <small className="block">{[o.relation, o.id].filter(Boolean).join(" · ")}</small>}</td>
        <td>{o.lands.map((l, i) => <span key={l.id}>{i > 0 && ", "}<Link to={`/land/${l.id}/land`}>{l.name}</Link></span>)}{!o.lands.length && "—"}</td>
        <td>{o.surveys.join(", ") || "—"}</td>
        <td>{o.extent ? ext(o.extent, "acre-gunta") : "—"}</td>
      </tr>)}</tbody>
    </table></div>
    {!rows.length && <p className="statfoot">{t(data.items.length ? "No landowner matches." : "No landowner is recorded yet. Owners are added on a land's Parcels tab.")}</p>}
  </Card>;
}

export function Reports() {
  const t = useT();
  return (
    <Page path="/reports" title="Reports & Analytics" sub="Reports made, and how long the work takes. Steps are those of the projects you may open." action={<Link className="btn primary" to="/report-builder">{t("Open Report Builder")}</Link>}>
      {data => (<><ReportsTabs active="reports" />
        <div className="grid two">
          <Card title="Recent reports">
            <Table headers={["Reference", "Report", "Property", "Begun", "Status"]} status={[4]}
              rows={data.recent.map(r => [<Link to={`/report-builder?report=${r.id}`}>{r.id}</Link>, r.title, property(r), longDay(r.createdAt), r.status])} />
          </Card>
          <Card title="Time taken by step" aside="Approved steps">
            <Table headers={["Step", "Approved", "Average days"]} rows={data.performance.map(r => [r.step, `${r.approved}`, r.averageDays === null ? "—" : `${r.averageDays}`])} />
            <p className="statfoot">{t("From the first start of a step to its last approval.")}</p>
          </Card>
        </div></>
      )}
    </Page>
  );
}

// Pick the property and the service first; the request form opens with both filled in.
function StartService() {
  const { open } = useUi(), t = useT();
  const properties = useApi("/properties"), types = useApi("/service-types");
  const start = event => {
    event.preventDefault();
    const form = new FormData(event.target);
    open("service", { propertyId: form.get("propertyId"), service: form.get("service") });
  };
  if (!properties.data || !types.data) return <Loading error={properties.error || types.error} />;
  return (
    <form className="searchrow startservice" onSubmit={start}>
      <select name="propertyId" aria-label={t("Property")}>{properties.data.items.map(p => <option key={p.id} value={p.id}>{p.id} · {p.name}</option>)}</select>
      <select name="service" aria-label={t("Service")}>{types.data.map(s => <option key={s} value={s}>{t(s)}</option>)}</select>
      <button className="btn primary">{t("Continue")}</button>
    </form>
  );
}

// Reports made with the Report Builder.
function BuiltReports() {
  const { version } = useUi(), t = useT();
  const { data, error } = useApi("/property-reports", version);
  return (
    <Card title="Reports from Report Builder" aside={<Link className="btn primary" to="/report-builder">{t("Open Report Builder")}</Link>}>
      {!data ? <Loading error={error} /> : (
        <Table headers={["Report ID", "Property", "Report title", "Revision", "Status", "Open"]} status={[4]}
          rows={data.items.map(r => [r.id, property(r), r.title, String(r.revision), r.status, <Link className="btn soft" to={`/report-builder?report=${r.id}`}>{t("Open")}</Link>])} />
      )}
    </Card>
  );
}

export function ReportCenter() {
  const { open } = useUi(), t = useT();
  return (
    <Page path="/report-center" title="Reports & Analytics" sub="The report library, finalized documents and deed-writing requests."
      action={<button type="button" className="btn primary" onClick={() => open("service")}>{t("＋ New document request")}</button>}>
      {data => (
        <>
          <ReportsTabs active="documents" />
          <BuiltReports />
          <Card className="mt" title="Document services" aside="Request management">
            <RequestTable items={data.services} path="/service-requests" columns={[["Stage", r => t(r.stage)]]} />
          </Card>
          <Card className="mt" title="Start a service from a registered property" aside="Select property first">
            <p className="statfoot">{t("The service request will inherit verified property particulars and linked source documents, then ask for missing party or transaction details.")}</p>
            <StartService />
          </Card>
        </>
      )}
    </Page>
  );
}

export const Admin = () => (
  <Page path="/admin" title="Administration" sub="Users, roles, service templates and integrations." action={<Demo primary>＋ Invite user</Demo>}>
    {data => (
      <>
        <Card title="Users and roles">
          <Table headers={["Name", "Role", "Access", "Status"]} status={[3]} rows={data.users.map(u => [u.name, u.role, u.access, u.status])} />
        </Card>
        <div className="grid two mt">
          <Card title="Integrations"><Rows items={data.integrations} tone="blue" /></Card>
          <Card title="Service templates"><Rows items={data.templates} label="Configurable" tone="blue" /></Card>
        </div>
      </>
    )}
  </Page>
);
