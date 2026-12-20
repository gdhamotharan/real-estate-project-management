import { useState } from "react";
import { post, useApi } from "../api.js";
import { Card, Heading, Loading, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import "./apps.css";

const screens = [
  ["jobs", "Job list", "Assigned properties with their sync status."],
  ["detail", "Property detail", "Legal records pulled in by office staff, past visits and directions."],
  ["visit", "Site visit form", "Location, checklist, photos and notes, filled on site and saved offline."],
  ["sync", "Sync", "Visits saved on the phone are sent when there is signal."],
  ["report", "Combined report", "Legal records and field findings merged into one score. Prepared in the office and viewed on the phone."],
];
const tones = { Synced: "green", "Saved, not synced": "amber", "Not visited": "red" };
const filters = ["All", "Not visited", "Saved, not synced", "Synced"];

function Badge({ state }) {
  const t = useT();
  return <span className={`pill ${tones[state]}`}>{t(state)}</span>;
}

function Line({ label, value, tone }) {
  const t = useT();
  return <div className="fa-line"><span>{t(label)}</span><b className={tone ? `fa-${tone}` : ""}>{t(value)}</b></div>;
}

const Checks = ({ checks }) => checks.map(([label, value, ok]) => <Line key={label} label={label} value={value} tone={ok ? "ok" : "warn"} />);

function Where({ job }) {
  const t = useT();
  return (
    <div className="fa-card">
      <b className="fa-title">{job.name}</b>
      <div className="fa-sub">{job.address}</div>
      <div className="fa-sub">{t(`Survey ${job.survey}`)} · {job.owner}</div>
    </div>
  );
}

function Jobs({ jobs, open, go }) {
  const t = useT();
  const [filter, setFilter] = useState("All"), [q, setQ] = useState("");
  const waiting = jobs.filter(j => j.state === "Saved, not synced").length;
  const shown = jobs.filter(j => (filter === "All" || j.state === filter) && [j.name, j.address, j.survey, j.owner].join(" ").toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <>
      {waiting > 0 && <button type="button" className="fa-banner" onClick={() => go("sync")}>{t(`${waiting} waiting to sync`)} →</button>}
      <input className="fa-input" aria-label={t("Search visits")} placeholder={t("⌕ Search visits")} value={q} onChange={e => setQ(e.target.value)} />
      <div className="fa-chips">
        {filters.map(f => <button type="button" key={f} className="fa-chip" aria-pressed={filter === f} onClick={() => setFilter(f)}>{t(f)}</button>)}
      </div>
      {shown.map(job => (
        <button type="button" className="fa-card fa-job" key={job.id} onClick={() => open(job.id)}>
          <b className="fa-title">{job.name}</b>
          <span className="fa-sub">{job.address}</span>
          <span className="fa-sub">{t(`Survey ${job.survey}`)} · {job.owner}</span>
          <span><Badge state={job.state} /></span>
        </button>
      ))}
      {!shown.length && <p className="fa-sub">{t("Nothing to show.")}</p>}
    </>
  );
}

function Detail({ job, go }) {
  const t = useT(), { toast } = useUi();
  const v = job.visit;
  return (
    <>
      <Where job={job} />
      <button type="button" className="fa-btn outline" onClick={() => toast("Not connected yet: demo only.")}>{t("Get directions")}</button>
      <h4>{t("Legal record summary")}</h4>
      <div className="fa-card"><Checks checks={job.checks} /><Line label="Guideline value" value={job.guideline} /></div>
      <h4>{t("Latest visit")}</h4>
      <div className="fa-card">
        {v ? (
          <>
            <b>{t(v.date)} · {v.time}</b>
            <Line label="Construction stage" value={v.stage} />
            <Line label="Boundary matches record" value={v.boundary} />
            <Line label="Photos attached" value={String(v.photos.length)} />
            <Badge state={job.state} />
          </>
        ) : <div className="fa-sub">{t("No visit recorded yet.")}</div>}
      </div>
      <button type="button" className="fa-btn" onClick={() => go("visit")}>{t("＋ Record a site visit")}</button>
      <button type="button" className="fa-btn outline" disabled={!v} onClick={() => go("report")}>{t("View combined report")}</button>
    </>
  );
}

function Visit({ job, options, saved }) {
  const t = useT(), { toast, changed } = useUi();
  const [form, setForm] = useState({ stage: "", occupancy: "", boundary: "", photos: [], notes: "" });
  const [busy, setBusy] = useState(false);
  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const ready = form.stage && form.occupancy && form.boundary;

  const group = (key, label) => (
    <fieldset>
      <legend>{t(label)}</legend>
      <div className="fa-chips">
        {options[key].map(o => <button type="button" key={o} className="fa-chip" aria-pressed={form[key] === o} onClick={() => set(key, o)}>{t(o)}</button>)}
      </div>
    </fieldset>
  );
  const save = async () => {
    setBusy(true);
    try {
      await post("/field-app/visits", { propertyId: job.id, ...form });
      changed();
      toast("Visit saved on the phone.");
      saved();
    } catch (error) {
      toast(error.message);
      setBusy(false);
    }
  };

  return (
    <>
      <Where job={job} />
      <fieldset>
        <legend>{t("Location")}</legend>
        <div className="fa-card fa-line"><b className="fa-ok">✓ 13.0847, 80.2097</b><span>±6 m</span></div>
      </fieldset>
      {group("stage", "Construction stage")}
      {group("occupancy", "Occupancy status")}
      {group("boundary", "Boundary matches record?")}
      <fieldset>
        <legend>{t("Photos")}</legend>
        <div className="fa-photos">
          {options.photos.map(name => {
            const taken = form.photos.includes(name);
            return (
              <button type="button" key={name} className="fa-photo" aria-pressed={taken}
                onClick={() => set("photos", taken ? form.photos.filter(x => x !== name) : [...form.photos, name])}>
                <span aria-hidden="true">{taken ? "✓" : "＋"}</span>{t(name)}
              </button>
            );
          })}
        </div>
      </fieldset>
      <fieldset>
        <legend>{t("Notes")}</legend>
        <textarea className="fa-input" rows="2" maxLength="200" aria-label={t("Notes")} placeholder={t("Anything else worth recording")} value={form.notes} onChange={e => set("notes", e.target.value)} />
      </fieldset>
      <button type="button" className="fa-btn" disabled={!ready || busy} onClick={save}>{t("Save visit (offline)")}</button>
      {!ready && <p className="fa-sub">{t("Choose stage, occupancy and boundary to save.")}</p>}
    </>
  );
}

function Sync({ jobs, online }) {
  const t = useT(), { toast, changed } = useUi();
  const waiting = jobs.filter(j => j.state === "Saved, not synced");
  const sync = async () => {
    try {
      await post("/field-app/sync", {});
      changed();
      toast("All visits synced.");
    } catch (error) {
      toast(error.message);
    }
  };
  return (
    <>
      <div className={`fa-banner ${online ? "online" : ""}`}>{t(online ? "Online" : "No signal: visits stay on the phone")}</div>
      <h4>{t("Waiting to sync")}</h4>
      {waiting.map(j => (
        <div className="fa-card" key={j.id}><b className="fa-title">{j.name}</b><div className="fa-sub">{t(j.visit.date)} · {j.visit.time} · {t("Photos")}: {j.visit.photos.length}</div></div>
      ))}
      {!waiting.length && <div className="fa-card fa-sub">{t("Everything is synced.")}</div>}
      <button type="button" className="fa-btn" disabled={!online || !waiting.length} onClick={sync}>{t("Sync now")}</button>
    </>
  );
}

function Report({ job }) {
  const t = useT(), { toast } = useUi();
  const { visit: v, report } = job;
  if (!report) return <><Where job={job} /><div className="fa-card fa-sub">{t("The report is available after a site visit.")}</div></>;
  return (
    <>
      <Where job={job} />
      <div className="fa-card fa-center">
        <div className="fa-sub">{t("Overall confidence score")}</div>
        <div className="fa-ring" style={{ "--score": `${report.score}%` }}><span><b>{report.score}</b>/ 100</span></div>
        <div className="fa-sub">{t("Legal records + site visit combined")}</div>
      </div>
      <h4>{t("Legal check")}</h4>
      <div className="fa-card"><Checks checks={job.checks} /><Line label="Guideline value" value={job.guideline} /></div>
      <h4>{t("Field visit findings")}</h4>
      <div className="fa-card">
        <Line label="Boundary matches record" value={v.boundary} tone={v.boundary === "Yes" ? "ok" : "warn"} />
        <Line label="Construction stage" value={v.stage} />
        <Line label="Occupancy status" value={v.occupancy} />
        <Line label="Photos attached" value={String(v.photos.length)} />
        {v.notes && <p className="fa-sub">{v.notes}</p>}
      </div>
      {report.values.length > 0 && (
        <>
          <h4>{t("Estimated value")}</h4>
          <div className="fa-card">{report.values.map(([k, x]) => <Line key={k} label={k} value={x} />)}</div>
        </>
      )}
      <button type="button" className="fa-btn" onClick={() => toast("Not connected yet: demo only.")}>{t("Download PDF report")}</button>
    </>
  );
}

function Phone({ screen, job, data, online, go, open, inert }) {
  const t = useT();
  const title = { jobs: "Property Visits", detail: "Property Details", visit: "Record Visit", sync: "Sync", report: "Property Report" }[screen];
  const back = { detail: "jobs", visit: "detail", report: "detail" }[screen];
  return (
    <div className="fa-phone" inert={inert}>
      <div className="fa-screen">
        <div className="fa-top">
          {back && <button type="button" aria-label={t("Back")} onClick={() => go(back)}>←</button>}
          <b>{t(title)}</b>
          <span className="fa-signal">{t(online ? "Online" : "Offline")}</span>
        </div>
        {/* The key starts each screen at the top, with an empty form. */}
        <div className="fa-body" key={`${screen}-${job.id}`}>
          {screen === "jobs" && <Jobs jobs={data.jobs} open={open} go={go} />}
          {screen === "detail" && <Detail job={job} go={go} />}
          {screen === "visit" && <Visit job={job} options={data.options} saved={() => go("detail")} />}
          {screen === "sync" && <Sync jobs={data.jobs} online={online} />}
          {screen === "report" && <Report job={job} />}
        </div>
        <div className="fa-tabs">
          <button type="button" aria-current={screen !== "sync" ? "page" : undefined} onClick={() => go("jobs")}>{t("Visits")}</button>
          <button type="button" aria-current={screen === "sync" ? "page" : undefined} onClick={() => go("sync")}>{t("Sync")}</button>
        </div>
      </div>
    </div>
  );
}

export default function Apps() {
  const t = useT(), { version } = useUi();
  const { data, error } = useApi("/field-app", version);
  const [view, setView] = useState("prototype");
  const [screen, go] = useState("jobs");
  const [selected, setSelected] = useState("PROP-2026-00245");
  const [online, setOnline] = useState(true);
  const job = data && (data.jobs.find(j => j.id === selected) || data.jobs[0]);
  const open = id => { setSelected(id); go("detail"); };

  return (
    <>
      <Heading title="Apps" sub="Mobile field app for site visits: a clickable wireframe with sample data.">
        {[["prototype", "Clickable prototype"], ["all", "All screens"]].map(([key, label]) => (
          <button type="button" key={key} className={`btn ${view === key ? "primary" : ""}`} aria-pressed={view === key} onClick={() => setView(key)}>{t(label)}</button>
        ))}
      </Heading>
      {!data ? <Loading error={error} /> : view === "all" ? (
        <div className="fa-board">
          {screens.map(([key, name], i) => (
            <figure key={key}>
              <figcaption>{i + 1} · {t(name)}</figcaption>
              <Phone screen={key} job={job} data={data} online={online} go={go} open={open} inert />
            </figure>
          ))}
        </div>
      ) : (
        <div className="fa-layout">
          <Phone screen={screen} job={job} data={data} online={online} go={go} open={open} />
          <Card title="How the screens connect" aside="Property Field App">
            <ol className="fa-steps">
              {screens.map(([key, name, text]) => (
                <li key={key}>
                  <button type="button" aria-current={screen === key ? "step" : undefined} onClick={() => go(key)}>
                    <b>{t(name)}</b><span>{t(text)}</span>
                  </button>
                </li>
              ))}
            </ol>
            <label className="fa-toggle">
              <input type="checkbox" checked={online} onChange={e => setOnline(e.target.checked)} />
              {t("Phone has signal")}
            </label>
          </Card>
        </div>
      )}
    </>
  );
}
