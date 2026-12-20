// The Property Passport tab, and the summary of it shown on the overview.
import { when } from "../../server/clock.js";
import { Link } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Facts, Loading, Meter, Pill, Table, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import "./titles.css";

const percent = c => Math.round((c.done / c.total) * 100);

function usePassport(property) {
  const { version } = useUi();
  return useApi(`/passport/${property.id}`, version);
}

export function RecordStatus({ property }) {
  const t = useT(), { data } = usePassport(property);
  if (!data) return null;
  const latest = data.history[0];
  return (
    <Card className="mb" title="Recorded status" aside={<Link className="btn" to={`/properties/${property.id}/passport`}>{t("Open Property Passport")}</Link>}>
      <p className="statfoot">{t("From records entered in this portal only.")}</p>
      <Meter label="Information completeness" value={percent(data.completeness)} />
      <div className="status-grid">{data.sections.map(s => <div className="listrow" key={s.key}><span>{t(s.title)}</span><Pill>{s.status}</Pill></div>)}</div>
      <div className="listrow"><span>{t("Open title observations")}</span><b>{data.observations.length}</b></div>
      <div className="listrow"><span>{t("Latest activity")}</span><b>{latest ? `${latest.subject} · ${t(latest.action)} · ${when(latest.at)}` : "—"}</b></div>
      {!!data.actions.length && <><h3>{t("Upcoming actions")}</h3><ul>{data.actions.map(a => <li key={a}>{t(a)}</li>)}</ul></>}
    </Card>
  );
}

export default function Passport({ property }) {
  const t = useT(), { data, error } = usePassport(property), { isOwner } = useSession();
  if (!data) return <Loading error={error} />;
  const { done, total } = data.completeness;
  return (
    <div className="passport">
      <Card title="Digital Property Passport" aside={<button type="button" className="btn primary no-print" onClick={() => window.print()}>{t("Print / Save as PDF")}</button>}>
        <h3>{data.propertyId} · {data.propertyName}</h3>
        {data.sample && <p className="pill amber">{t("SAMPLE PROPERTY")}</p>}
        <p>{t("This is a consolidated record kept by PropIntel. It is not a government ownership record, a legal opinion or a certificate.")}</p>
        <p className="statfoot">{t("Prepared on")}: {when(data.generatedAt)}</p>
        <Meter label="Information completeness" value={percent(data.completeness)} />
        <p className="statfoot">{done} / {total} {t("sections have recorded information. This does not measure legal soundness.")}</p>
      </Card>
      {data.sections.map(s => (
        <Card className="mt" key={s.key} title={s.title} aside={<Pill>{s.status}</Pill>}>
          {s.summary && <p className="statfoot">{t(s.summary)}</p>}
          {s.facts && <Facts items={s.facts} />}
          {s.table && <Table {...s.table} />}
        </Card>
      ))}
      {isOwner
        ? <p className="statfoot">{t("Review notes, drafts and working history are not included in this view. It is not a clearance of title.")}</p>
        : <>
        <Card className="mt" title="Title observations">
          {data.observations.length
            ? data.observations.map((o, i) => <div className="listrow" key={i}><div><b>{t(o.text)}</b><small>{o.detail}</small></div><Pill>{o.severity}</Pill></div>)
            : <p className="statfoot">{t("Nothing to show.")}</p>}
        </Card>
        <Card className="mt" title="Deed drafts prepared">
          <p>{data.drafts.length ? data.drafts.map(n => t(n)).join(", ") : "—"}</p>
          <p className="statfoot">{t("Drafts are not executed or registered documents.")}</p>
        </Card>
        <Card className="mt" title="Verification history">
          {data.history.length
            ? data.history.map((h, i) => <div className="listrow" key={i}><div><b>{h.subject} · {t(h.action)}</b><small>{h.actor} · {when(h.at)}{h.comment && ` · ${h.comment}`}</small></div></div>)
            : <p className="statfoot">{t("Nothing to show.")}</p>}
        </Card>
        </>}
    </div>
  );
}
