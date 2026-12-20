// Legal review of a property: what the records say an advocate should look at, gathered from the title chain,
// the registers and the reports. Nothing here is an opinion; each line leads to the record it comes from.
import { Link } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Loading, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { StatusPill } from "./Board.jsx";

const tones = { High: "red", Medium: "amber", Low: "blue" };

export function LegalReview({ property: p }) {
  const t = useT(), { version } = useUi();
  const titles = useApi(`/titles/${p.id}`, version), legal = useApi(`/legal/${p.id}`, version), reports = useApi("/property-reports", version), overview = useApi(`/properties/${p.id}/overview`, version);
  if (!titles.data || !legal.data) return <Loading error={titles.error || legal.error} />;
  const open = legal.data.items.filter(i => i.record.finding === "Open" && i.record.status !== "Withdrawn");
  const pending = [...titles.data.chain.filter(e => e.status === "Pending verification").map(e => [`${e.id} · ${e.type}`, "ownership"]),
    ...legal.data.items.filter(i => i.record.status === "Pending verification").map(i => [`${i.record.id} · ${i.record.type}`, i.record.kind === "Litigation" ? "litigation" : i.record.kind === "Approval" ? "approvals" : "encumbrance"])];
  const own = (reports.data?.items ?? []).filter(r => r.propertyId === p.id);
  const steps = (overview.data?.steps ?? []).filter(s => /legal|title|EC|opinion/i.test(s.step));
  const ready = legal.data.readiness;
  return <>
    <div className="grid two">
      <Card title="Points for an advocate" aside={<Pill tone={titles.data.observations.some(o => o.severity === "High") || open.length ? "red" : "blue"}>{`${titles.data.observations.length + open.length}`}</Pill>}>
        <p className="statfoot">{t("From the title chain and the registers of this property. They are prompts for a person, not conclusions.")}</p>
        {titles.data.observations.map((o, i) => <div className="listrow" key={i}><div><b>{t(o.text)}</b><small>{o.detail}</small></div><Pill tone={tones[o.severity]}>{o.severity}</Pill></div>)}
        {open.map(i => <div className="listrow" key={i.record.id}><div><b>{t(i.record.type)}: {t("Open")}</b><small>{[i.record.id, i.record.reference, i.record.authority, i.record.notes].filter(Boolean).join(" · ")}</small></div><Pill tone="red">High</Pill></div>)}
        {!titles.data.observations.length && !open.length && <p>{t(titles.data.chain.length || legal.data.items.length ? "The checks found nothing to raise. This does not clear the title." : "Nothing is recorded yet, so nothing can be checked. Start with Ownership & Title and the Encumbrance register, or read an EC on the Documents tab.")}</p>}
      </Card>
      <Card title="Ready for a transaction?" aside={<span className="statfoot">{ready.done} / {ready.total}</span>}>
        {ready.items.map(i => <div className="listrow" key={i.text}><span>{i.done ? "✓" : "○"} {t(i.text)}</span></div>)}
        <p className="statfoot"><Link to={`/properties/${p.id}/risk`}>{t("Open Risk Analysis")}</Link></p>
      </Card>
    </div>
    <div className="grid two mt">
      <Card title="Waiting for verification" aside={<Pill tone={pending.length ? "amber" : "green"}>{`${pending.length}`}</Pill>}>
        {pending.map(([text, tab]) => <div className="listrow" key={text}><span>{text}</span><Link className="btn" to={`/properties/${p.id}/${tab}`}>{t("Open")}</Link></div>)}
        {!pending.length && <p className="statfoot">{t("No record is waiting for a second person.")}</p>}
      </Card>
      <Card title="Legal work and reports">
        {steps.map((s, i) => <div className="listrow" key={i}><div><b>{t(s.step)}</b><small>{[s.project, s.assignee || t("Not assigned"), s.dueOn].filter(Boolean).join(" · ")}</small></div><StatusPill value={s.status} /></div>)}
        {own.map(r => <div className="listrow" key={r.id}><div><Link to={`/report-builder?report=${r.id}`}><b>{r.title}</b></Link><small>{r.id} · r{r.revision}</small></div><Pill>{r.status}</Pill></div>)}
        {!steps.length && !own.length && <p className="statfoot">{t("No legal step is open and no report is written for this property.")}</p>}
        <p className="mt"><Link className="btn" to="/report-builder">{t("Write a report")}</Link></p>
      </Card>
    </div>
  </>;
}
