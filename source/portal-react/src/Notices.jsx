// The bell in the top bar: what wants this person's attention now. The API works it out from the steps each time.
import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { longDay } from "../server/clock.js";
import { useApi } from "./api.js";
import { useT } from "./i18n/index.jsx";

const MINUTES = 3;

export function Notices() {
  const t = useT(), { pathname, search } = useLocation(), box = useRef();
  const as = new URLSearchParams(search).get("as"), query = as ? `?as=${encodeURIComponent(as)}` : "";
  const [open, setOpen] = useState(false), [version, setVersion] = useState(0);
  const { data } = useApi(`/notices${query}`, version);
  // What the plans want of this person: decisions, overdue and blocked work, payments due.
  const { data: planned } = useApi(`/plan-notices${query}`, version);
  const plans = planned?.items ?? [], planKinds = [...new Set(plans.map(x => x.kind))];
  useEffect(() => {
    const again = () => setVersion(v => v + 1), timer = setInterval(again, MINUTES * 60000);
    // Also when the person comes back to this window: others may have done something meanwhile.
    const seen = () => document.visibilityState === "visible" && again();
    window.addEventListener("propintel:saved", again);
    window.addEventListener("focus", again);
    document.addEventListener("visibilitychange", seen);
    return () => { clearInterval(timer); window.removeEventListener("propintel:saved", again); window.removeEventListener("focus", again); document.removeEventListener("visibilitychange", seen); };
  }, []);
  // And on every change of page.
  useEffect(() => setVersion(v => v + 1), [pathname]);
  useEffect(() => setOpen(false), [pathname, search]);
  useEffect(() => {
    if (!open) return;
    const away = e => { if (e.type === "keydown" ? e.key === "Escape" : !box.current?.contains(e.target)) setOpen(false); };
    document.addEventListener("mousedown", away); document.addEventListener("keydown", away);
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", away); };
  }, [open]);
  const items = data?.items ?? [], kinds = [...new Set(items.map(x => x.kind))];
  return (
    <div className="notices" ref={box}>
      <button type="button" className="btn" aria-expanded={open} aria-label={`${t("Reminders")}: ${items.length + plans.length}`} onClick={() => setOpen(!open)}>🔔{items.length + plans.length > 0 && <b className="count">{items.length + plans.length > 99 ? "99+" : items.length + plans.length}</b>}</button>
      {open && <div className="noticelist" role="region" aria-label={t("Reminders")}>
        <b>{t("Reminders")}</b>
        {!items.length && !plans.length && <p className="statfoot">{t("Nothing is waiting for you.")}</p>}
        {planKinds.map(kind => { const own = plans.filter(x => x.kind === kind); return <section key={`plan-${kind}`}>
          <h3>{t("Plan")}: {t(kind)} ({own.length})</h3>
          {own.slice(0, 5).map((x, i) => <Link key={`${x.projectId}-${x.tab}-${x.id}-${i}`} to={`/projects/${x.projectId}/plan/${x.tab}${query}${x.id ? `#${x.id}` : ""}`} onClick={() => setOpen(false)}>
            <b>{x.text}</b><small>{[x.project, x.dueOn && `${t("Due date")} ${longDay(x.dueOn)}`].filter(Boolean).join(" · ")}</small>
          </Link>)}
          {own.length > 5 && <small>＋{own.length - 5} {t("more")}</small>}
        </section>; })}
        {kinds.map(kind => { const own = items.filter(x => x.kind === kind); return <section key={kind}>
          <h3>{t(kind)} ({own.length})</h3>
          {own.slice(0, 5).map(x => <Link key={`${x.projectId}-${x.key}`} to={`/projects/${x.projectId}${query}#property-${x.propertyId || "project"}`} onClick={() => setOpen(false)}>
            <b>{t(x.step)}</b><small>{[x.project, x.property, x.assignee, x.dueOn && `${t("Due date")} ${longDay(x.dueOn)}`].filter(Boolean).join(" · ")}</small>
          </Link>)}
          {own.length > 5 && <small>＋{own.length - 5} {t("more")}</small>}
        </section>; })}
      </div>}
    </div>
  );
}
