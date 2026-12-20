// The deeds about a property or a plot, oldest first, as the certificates print them: who gave and who received, the
// deed each came from and whether that one is in the certificates too, and a mortgage with no release found.
// Read by software; nothing here is a record until a person accepts it. The idea is PropDesk's History.
import { useState } from "react";
import { useApi } from "../api.js";
import { Card, Loading, Pill, useUi } from "../components.jsx";
import { shownDay } from "../dates.js";
import { useT } from "../i18n/index.jsx";

const tone = { transfer: "blue", mortgage: "amber", release: "green", other: "grey" };

export default function DeedHistory({ path, title = "Deeds in the certificates, oldest first", withRelated = false }) {
  const t = useT(), { version } = useUi(), [related, setRelated] = useState(false), [open, setOpen] = useState(() => new Set());
  const { data, error } = useApi(`${path}${related ? `${path.includes("?") ? "&" : "?"}related=true` : ""}`, version);
  const [kept, setKept] = useState(null);
  if (data && data !== kept) setKept(data);
  const d = data ?? kept;
  if (!d) return <Loading error={error} />;
  const missing = d.items.filter(x => x.line.cameFrom.some(s => !s.found)).length, loans = d.items.filter(x => x.line.discharge === "none").length;
  const more = key => setOpen(old => { const next = new Set(old); next.has(key) ? next.delete(key) : next.add(key); return next; });
  return (
    <Card className="mt" title={title} aside={<span className="statfoot">{d.items.length} {t("deeds")} · {d.certificates} {t(d.certificates === 1 ? "certificate" : "certificates")}</span>}>
      {!d.certificates && <p className="statfoot">{t("No certificate has been read for this yet.")}</p>}
      {d.certificates > 0 && <>
        <p className="statfoot">{t("Read by software from the certificates. “Came from” is the earlier deed a deed names as its source: ✓ when that deed is in the certificates too.")}</p>
        {(missing > 0 || loans > 0) && <p className="hint" role="note">
          {missing > 0 && <span>{missing} {t(missing === 1 ? "deed names a source that is not in the certificates." : "deeds name a source that is not in the certificates.")} </span>}
          {loans > 0 && <span>{loans} {t(loans === 1 ? "mortgage has no release in the certificates." : "mortgages have no release in the certificates.")}</span>}
        </p>}
        {withRelated && <label className="check"><input type="checkbox" checked={related} onChange={e => setRelated(e.target.checked)} />{t("Also entries that may be about this property")}</label>}
        {!d.items.length && <p className="statfoot">{t("No entry of these certificates names this property.")}</p>}
        <ol className="deedline">
          {d.items.map(({ line: l, recorded }) => (
            <li key={l.key} className={l.kind}>
              <div className="deedhead">
                <b>{shownDay(l.date) || t("no date")}</b> <Pill tone={tone[l.kind]}>{l.type}</Pill>
                <span className="statfoot">{t("doc")} {l.doc || t("no number")} · {l.office}</span>
                {l.certificates > 1 && <span className="statfoot">· {t("in")} {l.certificates} {t("certificates")}</span>}
                {l.relation === "related" && <Pill tone="grey">may be this property</Pill>}
                {recorded ? <Pill tone={recorded.status === "Verified" ? "green" : "blue"}>{`${recorded.id} · ${t(recorded.status)}`}</Pill> : d.registers ? <Pill tone="amber">Not recorded yet</Pill> : null}
              </div>
              <dl className="deedfacts">
                <dt>{t(l.giver)}</dt><dd>{l.from.join("; ") || "—"}</dd>
                <dt>{t(l.receiver)}</dt><dd>{l.to.join("; ") || "—"}</dd>
                <dt>{t("Property")}</dt><dd>{[l.plot && `${t("Plot")} ${l.plot}`, l.survey && `S.No. ${l.survey}`, l.extent].filter(Boolean).join(" · ") || "—"}</dd>
                {l.value && <><dt>{t("Value")}</dt><dd>{l.value}</dd></>}
                {l.discharge && <><dt>{t("Loan")}</dt><dd>{l.discharge === "none" ? <Pill tone="red">no release found</Pill> : <>{t("released by")} {l.discharge}</>}</dd></>}
                {l.cameFrom.length > 0 && <><dt>{t("Came from")}</dt><dd>{l.cameFrom.map(s => <span key={s.doc} className={s.found ? "found" : "notfound"}>{s.doc} {s.found ? "✓" : `(${t("not in the certificates")})`} </span>)}</dd></>}
              </dl>
              {l.note && <p className="statfoot">{open.has(l.key) || l.note.length <= 140 ? l.note : `${l.note.slice(0, 140)}… `}{l.note.length > 140 && <button type="button" className="linklike" onClick={() => more(l.key)}>{t(open.has(l.key) ? "Show less" : "Show all")}</button>}</p>}
            </li>
          ))}
        </ol>
      </>}
    </Card>
  );
}
