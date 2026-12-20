import { useState } from "react";
import { post, useApi } from "../api.js";
import { Card, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { longDay, year } from "../../server/clock.js";

// The days that the due dates skip.
export function Holidays() {
  const t = useT(), { toast } = useUi(), [version, setVersion] = useState(0), [values, setValues] = useState({ day: "", name: "" });
  const { data } = useApi("/holidays", version);
  if (!data) return null;
  const run = async (path, body) => { try { await post(path, body); setVersion(v => v + 1); return true; } catch (e) { toast(e.message); return false; } };
  return (
    <Card title="Working days" className="mb">
      <p className="statfoot">{t("When a step can begin, its due date is set from its working days. Sundays and the days below are skipped. Dates already set do not move.")}</p>
      {data.national.map(h => <div className="listrow" key={h.day}><span>{t(h.name)}</span><span className="statfoot">{longDay(`${year()}-${h.day}`).slice(0, 6)} · {t("every year")}</span></div>)}
      {data.items.map(h => <div className="listrow" key={h.day}><span>{h.name}</span><span className="statfoot">{longDay(h.day)} {data.canEdit && <button type="button" className="btn" aria-label={`${t("Remove")} ${h.name}`} onClick={() => run(`/holidays/${h.day}/remove`, {})}>{t("Remove")}</button>}</span></div>)}
      {data.canEdit && <form className="form mt" onSubmit={async e => { e.preventDefault(); if (await run("/holidays", values)) setValues({ day: "", name: "" }); }}>
        <label>{t("Day")}<input type="date" required value={values.day} onChange={e => setValues({ ...values, day: e.target.value })} /></label>
        <label>{t("Name of the holiday")}<input required maxLength={80} value={values.name} onChange={e => setValues({ ...values, name: e.target.value })} /></label>
        <button className="btn full">{t("Add holiday")}</button>
      </form>}
    </Card>
  );
}
