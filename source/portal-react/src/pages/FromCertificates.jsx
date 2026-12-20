// On a property's Encumbrance tab: what its certificates show about it, entry by entry, and which entries are already
// in its registers. The certificates are the property's own and those of its project, also one uploaded when it was registered.
import { useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Loading, Pill, useUi } from "../components.jsx";
import { shownDay } from "../dates.js";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import { Extraction } from "./Extraction.jsx";

const key = doc => String(doc ?? "").replace(/\s+/g, "");

export default function FromCertificates({ property }) {
  const t = useT(), { version } = useUi(), { user } = useSession(), [reading, setReading] = useState(null), [all, setAll] = useState(false);
  const read = useApi(`/deed-people/${property.id}`, version), legal = useApi(`/legal/${property.id}`, version), titles = useApi(`/titles/${property.id}`, version);
  if (!read.data) return <Loading error={read.error} />;
  const sources = read.data.sources, deeds = read.data.view.deeds.filter(d => d.source !== "Ownership register" && ["mine", "related"].includes(d.relation));
  const recorded = new Map([
    ...(legal.data?.items ?? []).map(x => x.record).filter(r => r.status !== "Withdrawn").map(r => [key(r.reference), [r.id, r.status]]),
    ...(titles.data?.chain ?? []).map(r => [key(r.documentNo), [r.id, r.status]]),
  ]);
  const mayRead = ["Administrator", "Operations", "Advocate", "Deed writer", "Surveyor", "Valuer"].includes(user?.role);
  const mine = deeds.filter(d => d.relation === "mine"), shown = all ? deeds : mine;
  const open = shown.filter(d => !recorded.has(key(d.doc))).length;
  return <>
    <Card className="mb" title="What the certificates show for this property" aside={sources.length > 0 && <Pill tone={open ? "amber" : "green"}>{open ? `${open} ${t("not recorded yet")}` : "All recorded"}</Pill>}>
      {!sources.length && <p className="hint" role="note">{t("No Encumbrance Certificate has been uploaded for this property or its project. Upload it under Documents, or on the project's Certificates tab.")} <Link className="btn" to={`/properties/${property.id}/documents`}>{t("Open Documents")}</Link></p>}
      {sources.length > 0 && <>
        <p className="statfoot">{t("Read by software from the certificates below. An entry counts only once a person has accepted it into the registers and a second person has verified it.")}</p>
        {sources.map(s => <div className="listrow" key={s.id}>
          <span><b>{s.name}</b><br /><small>{s.period} · {s.entries} {t("entries")}{!s.own && ` · ${t("certificate of the project")}`}</small></span>
          {mayRead && <button type="button" className="btn primary" onClick={() => setReading({ id: s.id, name: s.name })}>{t("Read entries into records")}</button>}
        </div>)}
        {shown.length > 0 && <div className="tablewrap mt"><table>
          <thead><tr>{["Date", "Document", "From (seller or giver)", "To (buyer or receiver)", "In the registers"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
          <tbody>{shown.map(d => { const r = recorded.get(key(d.doc)); return <tr key={d.id}>
            <td className="nowrap">{shownDay(d.date) || "—"}</td>
            <td><b>{t(d.type)}</b><small className="block statfoot">{d.doc || t("no number")}{d.value ? ` · ${d.value}` : ""}{d.relation === "related" ? ` · ${t("may be this property")}` : ""}</small></td>
            <td>{d.fromNames.join(", ") || "—"}<small className="block statfoot">{t(d.giver)}</small></td>
            <td>{d.toNames.join(", ") || "—"}<small className="block statfoot">{t(d.receiver)}</small></td>
            <td>{r ? <><Pill tone={r[1] === "Verified" ? "green" : "blue"}>{r[1]}</Pill><small className="block statfoot">{r[0]}</small></> : <Pill tone="amber">Not recorded yet</Pill>}</td>
          </tr>; })}</tbody>
        </table></div>}
        {!shown.length && <p className="statfoot mt">{t("No entry of these certificates names this property.")}</p>}
        {deeds.length > mine.length && <label className="check mt"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} />{t("Also entries that may be about this property")} ({deeds.length - mine.length})</label>}
      </>}
    </Card>
    {reading && <Extraction path={`/documents/${property.id}`} item={reading} onClose={() => setReading(null)} />}
  </>;
}
