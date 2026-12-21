import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { post, useApi } from "../api.js";
import { Card, Heading, Loading, Modal, PropertyLink, Stats, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import { StatusPill } from "./Board.jsx";
import { NewProject } from "./Projects.jsx";

// Starting the project that answers a request: the usual form, with what the request says already filled in.
function StartProject({ request, onClose }) {
  const navigate = useNavigate(), { toast, changed } = useUi(), { signedIn } = useSession(), t = useT();
  const { data, error } = useApi("/projects");
  if (!data) return <Modal title="New project" onClose={onClose}><Loading error={error} /></Modal>;
  return <NewProject choices={data.choices} people={data.people} projects={data.items} types={data.types} signedIn={signedIn} onClose={onClose}
    start={{ requestId: request.id, name: `${t(request.service)} · ${request.propertyName}`, propertyIds: [request.propertyId], type: data.types.some(x => x.code === request.projectType) ? request.projectType : "general" }}
    onCreated={p => { changed(); toast("Project created."); navigate(`/projects/${p.id}`); }} />;
}

function Decline({ request, path, onClose }) {
  const t = useT(), { toast, changed } = useUi(), [reason, setReason] = useState(""), [error, setError] = useState("");
  return (
    <Modal title="Decline the request" onClose={onClose}>
      <form className="form" onSubmit={async e => { e.preventDefault(); try { await post(`${path}/${request.id}/decline`, { reason }); changed(); toast("Request declined."); onClose(); } catch (x) { setError(x.message); } }}>
        <p className="full">{request.id} · {t(request.service)} · {request.propertyName}</p>
        <label className="full">{t("Reason")}<input required maxLength={200} value={reason} onChange={e => setReason(e.target.value)} /></label>
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary">{t("Decline")}</button><button type="button" className="btn" onClick={onClose}>{t("Cancel")}</button>
      </form>
    </Modal>
  );
}

// Requests of either kind. `columns` are [heading, cell] pairs after the service.
export function RequestTable({ items, path, columns }) {
  const t = useT(), [open, setOpen] = useState(null);
  return <>
    <div className="tablewrap"><table>
      <thead><tr>{["Reference", "Property", "Service", ...columns.map(c => c[0]), "Status", "Project"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
      <tbody>{items.map(r => (
        <tr key={r.id}>
          <td><strong>{r.id}</strong></td>
          <td><PropertyLink id={r.propertyId}>{r.propertyName}</PropertyLink><br /><small>{r.propertyId}</small></td>
          <td>{t(r.service)}</td>
          {columns.map(([h, cell]) => <td key={h}>{cell(r)}</td>)}
          <td><StatusPill value={r.status} />{r.note && <><br /><small>{r.note}</small></>}</td>
          <td>{r.projectId ? <Link to={`/projects/${r.projectId}`}>{r.project}</Link>
            : r.canStart ? <span className="rowend"><button type="button" className="btn soft" onClick={() => setOpen(["start", r])}>{t("Start project")}</button><button type="button" className="btn" onClick={() => setOpen(["decline", r])}>{t("Decline")}</button></span> : "—"}</td>
        </tr>
      ))}</tbody>
    </table></div>
    {!items.length && <p className="statfoot">{t("Nothing to show.")}</p>}
    {open?.[0] === "start" && <StartProject request={open[1]} onClose={() => setOpen(null)} />}
    {open?.[0] === "decline" && <Decline request={open[1]} path={path} onClose={() => setOpen(null)} />}
  </>;
}

export function Requests() {
  const { open, version } = useUi(), t = useT(), { data, error } = useApi("/requests", version);
  return <>
    <Heading title="Due-diligence requests" sub="Checks asked for on the survey numbers of a land: title, encumbrance, RTC, survey and legal review. A request becomes a project; from then on its status is that of the project.">
      <button type="button" className="btn primary" onClick={() => open("request")}>{t("＋ New request")}</button>
    </Heading>
    {!data ? <Loading error={error} /> : <>
      <Stats items={data.stats} />
      <Card title="Requests"><RequestTable items={data.items} path="/requests" columns={[["Assigned to", r => t(r.assignee)], ["Requested", r => t(r.requestedOn)], ["Due", r => t(r.dueOn)]]} /></Card>
    </>}
  </>;
}
