// The site visits of a land, as the tracker's visit sheets keep them: who was sent, when, visited or not, what was
// seen, and whether the land is critical. Rules in server/siteVisits.js.
import { useState } from "react";
import { post, useApi } from "../../api.js";
import { Card, Loading, Pill, useUi } from "../../components.jsx";
import { day, formValues } from "./kit.jsx";

const tone = { Planned: "blue", Visited: "green", "Not visited": "amber", Cancelled: "grey" };

export function SiteVisits({ id, t, query, as = {} }) {
  const { version, changed, toast } = useUi(), { data, error } = useApi(`/opportunities/${id}/visits${query}`, version);
  const [open, setOpen] = useState(null), [assigning, setAssigning] = useState(false);
  if (!data) return <Loading error={error} />;
  const send = async (path, body, note) => {
    try { await post(`${path}${query}`, { ...body, ...as }); changed(); toast(t(note)); setOpen(null); setAssigning(false); return true; } catch (e) { toast(e.message); return false; }
  };
  const submit = (path, note, extra = {}) => e => { e.preventDefault(); const v = formValues(e.target); send(path, { ...v, ...extra, critical: extra.critical ?? (v.critical === "on" ? true : undefined) }, note); };
  return <Card title={`${data.items.length} ${t(data.items.length === 1 ? "site visit" : "site visits")}`} aside={<button type="button" className="btn primary" onClick={() => setAssigning(!assigning)}>{t("＋ Assign a visit")}</button>}>
    {assigning && <form className="form mb" onSubmit={submit(`/opportunities/${id}/visits`, "Visit assigned")}>
      <label>{t("Team member")}<span className="need"> *</span><input name="assignee" list="visit-people" required /></label>
      <datalist id="visit-people">{data.people.map(p => <option key={p} value={p} />)}</datalist>
      <label>{t("Planned for")}<input type="date" name="plannedOn" /></label>
      <label className="full">{t("What to check")}<input name="note" placeholder={t("Road access, boundaries, encroachment…")} /></label>
      <label className="check"><input type="checkbox" name="critical" /> {t("Critical land")}</label>
      <label>{t("Why critical")}<input name="criticalNote" /></label>
      <button className="btn primary">{t("Assign")}</button>
    </form>}
    {data.items.map(v => <div className="listrow roomy" key={v.id}>
      <div>
        <b>{v.assignee}</b> <Pill tone={tone[v.status]}>{t(v.status)}</Pill>{v.critical && <> <Pill tone="red">{t("Critical")}</Pill></>}
        <small>{[v.id, v.plannedOn && `${t("planned")} ${day(v.plannedOn)}`, v.visitedOn && `${t("visited")} ${day(v.visitedOn)}`, v.source !== "Entered" && v.source].filter(Boolean).join(" · ")}</small>
        {v.note && <small>{t("To check")}: {v.note}</small>}
        {v.comments && <small>{t("Seen")}: {v.comments}</small>}
        {v.reason && <small className="warn-text">{v.status === "Cancelled" ? t("Cancelled") : t("Not visited")}: {v.reason}</small>}
        {v.critical && v.criticalNote && <small className="warn-text">{t("Critical")}: {v.criticalNote}</small>}
        {open === v.id && <>
          {["Planned", "Not visited"].includes(v.status) && <>
            <form className="form mt" onSubmit={submit(`/site-visits/${v.id}`, "Visit recorded", { status: "Visited" })}>
              <label>{t("Visited on")}<input type="date" name="visitedOn" /></label>
              <label className="full">{t("What was seen")}<span className="need"> *</span><textarea name="comments" rows={2} required /></label>
              <button className="btn primary">{t("Record the visit")}</button>
            </form>
            <form className="form mt" onSubmit={submit(`/site-visits/${v.id}`, "Saved", { status: "Not visited" })}>
              <label className="full">{t("Not visited because")}<input name="reason" required /></label>
              <button className="btn">{t("Not visited")}</button>
            </form>
          </>}
          <form className="form mt" onSubmit={submit(`/site-visits/${v.id}`, "Saved", { critical: !v.critical })}>
            {!v.critical && <label className="full">{t("Why critical")}<input name="criticalNote" required /></label>}
            <button className="btn">{t(v.critical ? "No longer critical" : "Mark critical")}</button>
          </form>
          <h4>{t("History")}</h4>{(v.history ?? []).slice().reverse().map((h, i) => <small key={i} className="block">{new Date(h.at).toLocaleString("en-IN")} · {h.by} · {h.text}</small>)}
        </>}
      </div>
      <div className="rowend"><button type="button" className="btn" onClick={() => setOpen(open === v.id ? null : v.id)}>{t(open === v.id ? "Close" : "Open")}</button></div>
    </div>)}
    {!data.items.length && <p className="statfoot">{t("No site visit yet. Assign one to a team member with ＋ Assign a visit.")}</p>}
  </Card>;
}
