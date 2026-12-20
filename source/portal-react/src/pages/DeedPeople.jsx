import { Fragment, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Loading, Pill } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { shownDay } from "../dates.js";

const tones = { "Latest buyer": "green", "Received, not passed on": "green", "Passed it on": "blue", "Earlier owner or seller": "grey", Lender: "amber", Borrower: "amber" };
const money = v => (v ? ` · ${v}` : "");

// One person: from whom they got the property, to whom they passed it, with whom they signed, and every deed.
function Person({ x }) {
  const t = useT();
  const line = (l, i) => <li key={i}>{l.name} <small className="statfoot">· {t(l.type)} · {shownDay(l.date) || t("no date")} · {l.doc}</small></li>;
  return <div className="relcard">
    <div><h4>{t("Got it from")}</h4>{x.gotFrom.length ? <ul>{x.gotFrom.map(line)}</ul> : <p className="statfoot">{t("Nobody in these records: this person appears only as a giver.")}</p>}</div>
    <div><h4>{t("Passed it to")}</h4>{x.passedTo.length ? <ul>{x.passedTo.map(line)}</ul> : <p className="statfoot">{t("Nobody: this person appears only as a receiver.")}</p>}</div>
    <div><h4>{t("Signed together with")}</h4>{x.with.length ? <p>{x.with.join(", ")}</p> : <p className="statfoot">{t("Always signed alone.")}</p>}
      {x.spellings.length > 1 && <><h4>{t("Also written as")}</h4><p>{x.spellings.filter(n => n !== x.name).join("; ")}</p></>}
      <h4>{t("Deeds")}</h4><ul>{x.deeds.map(d => <li key={d.id}>{d.doc || t("no number")} · {shownDay(d.date) || t("no date")} · {t(d.type)} · <b>{t(d.side)}</b> <small className="statfoot">· {d.source}</small></li>)}</ul></div>
  </div>;
}

// Everyone named in the deeds of a property, read from its certificates and its ownership register. Taken from PropDesk (web/src/pages/People.jsx).
// With `path`, the same view for another set of deeds, such as all the certificates of a project.
export default function DeedPeople({ property, path }) {
  const t = useT(), [q, setQ] = useState(""), [asked, setAsked] = useState(""), [all, setAll] = useState(false), [view, setView] = useState("people"), [open, setOpen] = useState(null), [shown, setShown] = useState(60);
  useEffect(() => { const timer = setTimeout(() => setAsked(q), 300); return () => clearTimeout(timer); }, [q]);
  const { data, error } = useApi(path ? `${path}${path.includes("?") ? "&" : "?"}q=${encodeURIComponent(asked)}` : `/deed-people/${property.id}?q=${encodeURIComponent(asked)}${all ? "&all=true" : ""}`);
  const [kept, setKept] = useState(null);
  if (data && data !== kept) setKept(data);
  const d = data ?? kept;
  if (!d) return <Loading error={error} />;
  const v = d.view;
  return <>
    <Card className="mb" title="People in the deeds" aside={<span className="statfoot">{v.total} {t("people")} · {v.transactions} {t("deeds")}</span>}>
      {path && <p className="statfoot">{t("Different spellings of one name are joined only when every word agrees; two names in one deed are never joined.")}</p>}
      {!path && <p className="statfoot">{d.sources.length
        ? `${t("Read from")} ${d.sources.map(s => `${s.name} (${s.entries} ${t("entries")})`).join(", ")}${t(", and the ownership register")}. ${t("Different spellings of one name are joined only when every word agrees; two names in one deed are never joined.")}`
        : t("No certificate of this property has been read yet; only the ownership register is used.")}</p>}
      {!path && !d.sources.length && <p><Link className="btn" to={`/properties/${property.id}/documents`}>{t("Open Documents")}</Link></p>}
      <div className="searchrow">
        <input type="search" aria-label={t("Search a name")} placeholder={t("Search a name, in English or Tamil")} value={q} onChange={e => setQ(e.target.value)} />
        <span className="property-tabs inline">
          <button type="button" className={view === "people" ? "active" : ""} aria-pressed={view === "people"} onClick={() => setView("people")}>{t("People")}</button>
          <button type="button" className={view === "deeds" ? "active" : ""} aria-pressed={view === "deeds"} onClick={() => setView("deeds")}>{t("Who dealt with whom")}</button>
        </span>
      </div>
      {(d.others > 0 || all) && <label className="check"><input type="checkbox" checked={all} onChange={e => setAll(e.target.checked)} />{t("Also entries about other plots in the same certificates")} ({d.others})</label>}
    </Card>
    {!v.items.length && <Card><p className="statfoot">{asked ? t("No name matches.") : t("No names could be read for this property.")}</p></Card>}
    {v.items.length > 0 && view === "people" && <Card className="mb">
      <div className="tablewrap"><table>
        <thead><tr>{["Name", "Part in the deeds", "Gave", "Received", "Years"].map(h => <th key={h} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{v.items.slice(0, shown).map(x => <Fragment key={x.key}>
          <tr><td><button type="button" className="linklike" aria-expanded={open === x.key} onClick={() => setOpen(open === x.key ? null : x.key)}><b>{x.name}</b></button>{x.spellings.length > 1 && <small> ({x.spellings.length} {t("spellings")})</small>}</td>
            <td><Pill tone={tones[x.role] ?? "grey"}>{t(x.role)}</Pill></td><td>{x.gave || "—"}</td><td>{x.received || "—"}</td><td>{x.first ? (x.first === x.last ? x.first : `${x.first}–${x.last}`) : "—"}</td></tr>
          {open === x.key && <tr><td colSpan={5}><Person x={x} /></td></tr>}
        </Fragment>)}</tbody>
      </table></div>
      {v.items.length > shown && <button type="button" className="btn mt" onClick={() => setShown(shown + 200)}>{t("Show more")} ({v.items.length - shown})</button>}
    </Card>}
    {v.items.length > 0 && view === "deeds" && <Card className="mb" title="Who dealt with whom">
      <p className="statfoot">{t("Each row is one registered document, oldest first. Those on the left gave; those on the right received. What each side is called depends on the document.")}</p>
      <div className="tablewrap"><table>
        <thead><tr>{["Date", "From (seller or giver)", "", "To (buyer or receiver)", "Document", "Property"].map((h, i) => <th key={i} scope="col">{t(h)}</th>)}</tr></thead>
        <tbody>{v.deeds.map(x => <tr key={x.id}>
          <td className="nowrap">{shownDay(x.date) || "—"}</td>
          <td>{x.fromNames.join(", ") || "—"}<small className="block statfoot">{t(x.giver)}</small></td><td aria-hidden="true">→</td>
          <td>{x.toNames.join(", ") || "—"}<small className="block statfoot">{t(x.receiver)}</small></td>
          <td>{t(x.type)}<small className="block statfoot">{x.doc || t("no number")}{money(x.value)}{x.relation === "other" ? ` · ${t("another plot")}` : x.relation === "share" ? ` · ${t("another share of this plot")}` : x.relation === "related" ? ` · ${t("may be this property")}` : ""}</small></td>
          <td>{[x.plot && `${t("Plot")} ${x.plot}`, x.survey && `S.No. ${x.survey}`, x.extent].filter(Boolean).join(" · ") || "—"}<small className="block statfoot">{x.source}</small></td>
        </tr>)}</tbody>
      </table></div>
    </Card>}
    {v.groups.length > 0 && <Card className="mb" title="Who signed together">
      <p className="statfoot">{t("People on the same side of the same document: often family members or co-owners. Check the deed to confirm the relationship.")}</p>
      <ul>{v.groups.map((g, i) => <li key={i}><Pill tone={g.side === "gave" ? "grey" : "blue"}>{t(g.side === "gave" ? "gave together" : "received together")}</Pill> {g.names.join(" · ")} <small className="statfoot">{g.docs} {t(g.docs === 1 ? "deed" : "deeds")}</small></li>)}</ul>
    </Card>}
  </>;
}
