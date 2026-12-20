// The field app: a phone screen for site visits. It works without signal all day: tasks are kept from the last time
// there was signal, and every visit and photo is saved on the phone first and sent when signal returns.
// Installable on Android and iPhone from the browser ("Add to Home screen").
import { useCallback, useEffect, useRef, useState } from "react";
import { useApi } from "../api.js";
import { useSession } from "../session.jsx";
import { boundaryArea } from "../../server/plan/extra.js";
import { accessTypes as defaultAccess, distance, hazards as defaultHazards } from "../../server/plan/field.js";
import { productTypes, sources, stages } from "../../server/market.js";
import { fingerprint, getValue, newId, pending, photosOf, saveSurvey, saveVisit, savePhoto, setValue, surveys as loadSurveys, sync, visit as loadVisit, visits as loadVisits } from "./store.js";
import "./field.css";

const SQFT = 43560, GUNTA = 1089;
const acres = sqft => { const a = Math.floor(sqft / SQFT + 1e-9), g = Math.round((sqft - a * SQFT) / GUNTA); return `${a} ac ${g} g`; };
const time = iso => (iso ? new Date(iso).toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }) : "");
const dayOf = iso => (iso ? new Date(iso).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) : "");

// The person in the mock API, which has no sign-in: chosen once on this phone.
function useWho() {
  const { signedIn, user } = useSession();
  const [as, setAs] = useState(() => { const given = new URLSearchParams(location.search).get("as"); if (given) localStorage.setItem("propintel.field.as", given); return given ?? localStorage.getItem("propintel.field.as") ?? ""; });
  const choose = name => { localStorage.setItem("propintel.field.as", name); setAs(name); };
  return { signedIn, name: signedIn ? user.name : as, as: signedIn ? "" : as, choose };
}

// The phone's position, followed while the app is open. Accuracy is in metres.
function usePosition(active) {
  const [fix, setFix] = useState(null), [error, setError] = useState("");
  useEffect(() => {
    if (!active) return;
    if (!navigator.geolocation) { setError("This phone cannot give its position."); return; }
    const id = navigator.geolocation.watchPosition(p => { setFix({ lat: p.coords.latitude, lng: p.coords.longitude, accuracy: Math.round(p.coords.accuracy), at: new Date(p.timestamp).toISOString() }); setError(""); },
      e => setError(e.code === 1 ? "Allow location for this site in the browser settings." : "The position could not be read. Move into the open."), { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
    return () => navigator.geolocation.clearWatch(id);
  }, [active]);
  return { fix, error };
}

// The way the phone faces, in degrees from north, where the phone can tell.
function useHeading() {
  const heading = useRef(null);
  useEffect(() => {
    const read = e => { heading.current = typeof e.webkitCompassHeading === "number" ? Math.round(e.webkitCompassHeading) : e.absolute && typeof e.alpha === "number" ? Math.round(360 - e.alpha) % 360 : heading.current; };
    window.addEventListener("deviceorientationabsolute", read); window.addEventListener("deviceorientation", read);
    return () => { window.removeEventListener("deviceorientationabsolute", read); window.removeEventListener("deviceorientation", read); };
  }, []);
  return heading;
}

// Photos are made smaller on the phone (longest side 1600 px) before they are kept, so a day of visits fits.
async function shrink(file) {
  try {
    const img = await createImageBitmap(file), scale = Math.min(1, 1600 / Math.max(img.width, img.height));
    const canvas = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * scale), height: Math.round(img.height * scale) });
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    return await new Promise(r => canvas.toBlob(b => r(b ?? file), "image/jpeg", 0.8));
  } catch { return file; }
}

export default function FieldApp() {
  const who = useWho(), [online, setOnline] = useState(navigator.onLine), [tasks, setTasks] = useState(null), [lists, setLists] = useState({ hazards: defaultHazards, accessTypes: defaultAccess });
  const [screen, setScreen] = useState({ name: "today" }), [queue, setQueue] = useState({ visits: [], photos: [], surveys: [], failed: 0 }), [note, setNote] = useState(""), [mine, setMine] = useState([]), [mySurveys, setMySurveys] = useState([]);
  const query = who.as ? `?as=${encodeURIComponent(who.as)}` : "";
  // Fetched again each time the person comes back to the day's list.
  const [tick, setTick] = useState(0);
  useEffect(() => { if (screen.name === "today") setTick(n => n + 1); }, [screen.name]);
  const fresh = useApi(who.name || who.signedIn ? `/field-tasks${query}` : "", tick);
  const refresh = useCallback(async () => { setQueue(await pending()); setMine(await loadVisits()); setMySurveys(await loadSurveys()); }, []);

  // The installable app: its manifest and the worker that keeps it working without signal.
  useEffect(() => {
    if (!document.querySelector('link[rel="manifest"]')) document.head.append(Object.assign(document.createElement("link"), { rel: "manifest", href: `${import.meta.env.BASE_URL}field.webmanifest` }));
    if (import.meta.env.PROD && "serviceWorker" in navigator) navigator.serviceWorker.register(`${import.meta.env.BASE_URL}field-sw.js`, { scope: import.meta.env.BASE_URL }).catch(() => {});
    document.title = "PropIntel Field";
  }, []);
  // The day's tasks: from the server when there is signal, kept on the phone for when there is not.
  useEffect(() => { if (fresh.data) { setTasks(fresh.data.items); setLists({ hazards: fresh.data.hazards ?? defaultHazards, accessTypes: fresh.data.accessTypes ?? defaultAccess }); setValue(`tasks:${who.name}`, fresh.data).catch(() => {}); } }, [fresh.data]);
  useEffect(() => { if (fresh.error && !tasks) getValue(`tasks:${who.name}`).then(kept => { if (kept) { setTasks(kept.items); setLists({ hazards: kept.hazards, accessTypes: kept.accessTypes }); } else setTasks([]); }); }, [fresh.error]);
  useEffect(() => { refresh(); }, [screen, refresh]);
  // Sends what waits whenever signal comes back, and every two minutes.
  const sendNow = useCallback(async (quiet) => {
    if (!navigator.onLine) { if (!quiet) setNote("No signal: everything is kept on this phone."); return; }
    const r = await sync(who.as); await refresh();
    if (!quiet || r.visits || r.photos || r.surveys) setNote(r.offline ? "Signal was lost; the rest will go later." : r.errors.length ? `${r.errors.length} could not be sent: see Sync.` : `Sent ${r.visits} visit(s), ${r.photos} photo(s) and ${r.surveys} competitor survey(s).`);
  }, [who.as, refresh]);
  useEffect(() => {
    const up = () => { setOnline(true); setTick(n => n + 1); sendNow(true); }, down = () => setOnline(false), timer = setInterval(() => sendNow(true), 120000);
    window.addEventListener("online", up); window.addEventListener("offline", down);
    return () => { clearInterval(timer); window.removeEventListener("online", up); window.removeEventListener("offline", down); };
  }, [sendNow]);

  if (!who.signedIn && !who.name) return <ChooseWho choose={who.choose} />;
  const waiting = queue.visits.length + queue.photos.length + queue.surveys.length;
  return <div className="fa">
    <header className="fa-top">
      <b>PropIntel Field</b>
      <span className={`fa-signal ${online ? "on" : "off"}`}>{online ? "Signal" : "No signal"}</span>
      <button type="button" className="fa-sync" onClick={() => setScreen({ name: "sync" })}>{waiting ? `${waiting} to send` : "All sent"}{queue.failed > 0 && " ⚠"}</button>
    </header>
    {note && <p className="fa-note" role="status" onClick={() => setNote("")}>{note}</p>}
    {screen.name === "today" && <Today tasks={tasks} mine={mine} who={who} open={(task, visitId) => setScreen({ name: "visit", task, visitId })} offline={!!fresh.error} retry={() => setTick(n => n + 1)} market={() => setScreen({ name: "market" })} surveysToday={mySurveys.filter(s => s.at?.slice(0, 10) === new Date().toISOString().slice(0, 10)).length} />}
    {screen.name === "market" && <Market who={who} query={query} done={async () => { setScreen({ name: "today" }); await sendNow(true); }} back={() => setScreen({ name: "today" })} />}
    {screen.name === "visit" && <Visit task={screen.task} visitId={screen.visitId} lists={lists} who={who} done={async () => { setScreen({ name: "today" }); await sendNow(true); }} back={() => setScreen({ name: "today" })} />}
    {screen.name === "sync" && <SyncScreen queue={queue} mine={mine} surveys={mySurveys} tasks={tasks ?? []} send={() => sendNow(false)} back={() => setScreen({ name: "today" })} online={online} />}
    <footer className="fa-foot"><a href={`${import.meta.env.BASE_URL}dashboard`} target="_blank" rel="noopener noreferrer">Office portal ↗</a>{!who.signedIn && <button type="button" onClick={() => who.choose("")}>Working as {who.name} · change</button>}</footer>
  </div>;
}

function ChooseWho({ choose }) {
  const { data } = useApi("/projects");
  return <div className="fa"><header className="fa-top"><b>PropIntel Field</b></header>
    <section className="fa-card"><h2>Who is working?</h2><p className="fa-muted">This preview has no sign-in. The real app uses your account.</p>
      {(data?.people ?? []).map(p => <button key={p} type="button" className="fa-btn" onClick={() => choose(p)}>{p}</button>)}
      {data && !data.people?.length && <p className="fa-muted">No people yet: add them in the office view.</p>}
    </section></div>;
}

function Today({ tasks, mine, who, open, offline, retry, market, surveysToday }) {
  if (!tasks) return <p className="fa-muted fa-pad">Loading the day's work…</p>;
  return <main className="fa-list">
    {offline && <p className="fa-warn">{navigator.onLine ? "The server did not answer" : "No signal"}: showing the work as it was last fetched. {navigator.onLine && <button type="button" className="fa-link" onClick={retry}>Try again</button>}</p>}
    <h1>Today, {who.name}</h1>
    {!tasks.length && <section className="fa-card">
      <h2>No site work for you yet</h2>
      <p className="fa-muted">Site inspections and boundary surveys appear here when your project manager assigns them to you. Pull down or come back to this screen to check again.</p>
      <details className="fa-more"><summary>For project managers</summary>
        <p className="fa-muted">Site work is assigned in the office portal on a computer: open the project, then <b>Plan and land</b> › <b>Work breakdown</b>, open the site inspection and choose its owner.</p>
      </details>
    </section>}
    {tasks.map(t => {
      const own = mine.filter(v => v.activityId === t.activityId), going = own.find(v => !v.checkOut);
      return <article key={`${t.projectId}-${t.activityId}`} className="fa-task">
        <div><b>{t.activity}</b><small>{t.project}</small>{t.parcel && <small>{t.parcel.name}{t.parcel.village && `, ${t.parcel.village}`}{t.parcel.surveys.length > 0 && ` · Sy. No. ${t.parcel.surveys.join(", ")}`}</small>}
          {(t.visits.length > 0 || own.length > 0) && <small>{Math.max(t.visits.length, own.filter(v => v.checkOut).length)} visit(s) recorded</small>}</div>
        <div className="fa-row">
          {t.parcel?.pin && <a className="fa-btn ghost" href={`https://www.google.com/maps/dir/?api=1&destination=${t.parcel.pin.join(",")}`} target="_blank" rel="noopener noreferrer">Directions</a>}
          <button type="button" className="fa-btn" onClick={() => open(t, going?.id)}>{going ? "Continue visit" : "Start visit"}</button>
        </div>
      </article>;
    })}
    <section className="fa-card">
      <h2>Competing projects</h2>
      <p className="fa-muted">Visited or called a competing project? Record its price, sales and stage.{surveysToday > 0 && ` ${surveysToday} recorded today.`}</p>
      <button type="button" className="fa-btn" onClick={market}>Competitor survey</button>
    </section>
  </main>;
}

// A competitor survey: choose a project near where you stand (or add one there), then what you learnt. Saved on the
// phone first; the list of projects nearby is kept from the last time there was signal.
const nf = v => (v === "" ? null : Number(v));
function Market({ who, query, done, back }) {
  const { fix, error } = usePosition(true), [chosen, setChosen] = useState(null), [kept, setKept] = useState(null), [q, setQ] = useState(""), [typed, setTyped] = useState("");
  // Typing pauses for a moment before the search goes.
  useEffect(() => { const id = setTimeout(() => setQ(typed.trim()), 400); return () => clearTimeout(id); }, [typed]);
  const found = useApi(q.length > 1 ? `/competitors${query}${query ? "&" : "?"}q=${encodeURIComponent(q)}` : "");
  const near = fix ? `${fix.lat.toFixed(2)},${fix.lng.toFixed(2)}` : "", sep = query ? "&" : "?";
  const fresh = useApi(near ? `/competitors${query}${sep}near=${near}&radius=10` : "");
  useEffect(() => { if (fresh.data) setValue("competitors:near", fresh.data.items.map(c => ({ id: c.id, name: c.name, developer: c.developer, microMarket: c.microMarket, type: c.type, location: c.location, latest: c.latest && { on: c.latest.on, quotedPrice: c.latest.quotedPrice, soldUnits: c.latest.soldUnits, launchedUnits: c.latest.launchedUnits } }))).catch(() => {}); }, [fresh.data]);
  useEffect(() => { if (fresh.error || !navigator.onLine) getValue("competitors:near").then(x => setKept(x ?? [])); }, [fresh.error]);
  const items = (q.length > 1 && found.data ? found.data.items : fresh.data?.items ?? kept ?? []).map(c => ({ ...c, away: fix && c.location ? Math.round(distance([fix.lat, fix.lng], c.location.split(",").map(Number)) / 100) / 10 : null })).sort((a, b) => (a.away ?? 99) - (b.away ?? 99));
  if (chosen) return <SurveyEntry chosen={chosen} fix={fix} back={() => setChosen(null)} done={done} who={who} />;
  return <main className="fa-list">
    <button type="button" className="fa-back" onClick={back}>‹ Today</button>
    <h1>Competitor survey</h1>
    <Fix fix={fix} error={error} away={null} radius={0} />
    <label>Find by name<input type="search" value={typed} onChange={e => setTyped(e.target.value)} placeholder="Project or developer" /></label>
    {!fresh.data && kept && <p className="fa-warn">No signal: these are the projects kept from the last time.</p>}
    {fix && !fresh.data && !kept && <p className="fa-muted">Finding projects near you…</p>}
    {items.map(c => <article key={c.id} className="fa-task" onClick={() => setChosen(c)}>
      <div><b>{c.name}</b><small>{c.developer}{c.microMarket && ` · ${c.microMarket}`} · {c.type}{c.away !== null && ` · ${c.away} km`}</small>
        <small>{c.latest ? `Last surveyed ${dayOf(c.latest.on)}${c.latest.quotedPrice ? ` · ₹${c.latest.quotedPrice}/sq ft` : ""}` : "Never surveyed"}</small></div>
      <button type="button" className="fa-btn">Survey</button>
    </article>)}
    {(fresh.data || kept) && !items.length && <p className="fa-muted">{q.length > 1 ? "No project by that name." : "No competing project recorded within 10 km. Projects with no location yet are found by name."}</p>}
    <button type="button" className="fa-btn ghost big" onClick={() => setChosen({ id: "", name: "" })}>Not in the list: add a project here</button>
  </main>;
}

function SurveyEntry({ chosen, fix, back, done, who }) {
  const isNew = !chosen.id, [busy, setBusy] = useState(false), [problem, setProblem] = useState("");
  const [f, setF] = useState({ name: "", developer: "", type: productTypes[0], microMarket: chosen.microMarket ?? "", source: sources[0], stage: "", launchedUnits: "", soldUnits: "", enquiredSize: "", quotedPrice: "", negotiatedPrice: "", gstPercent: "5", note: "" });
  const set = k => e => setF({ ...f, [k]: e.target.value });
  const save = async e => {
    e.preventDefault();
    const sold = nf(f.soldUnits), launched = nf(f.launchedUnits), quoted = nf(f.quotedPrice), negotiated = nf(f.negotiatedPrice);
    // The same checks as the server, so a refusal is seen here and not after the day is over.
    if (isNew && !f.name.trim()) return setProblem("Name the project.");
    if (sold !== null && launched !== null && sold > launched) return setProblem("More units sold than launched.");
    if (quoted && negotiated && negotiated > quoted) return setProblem("The negotiated price is above the quoted price.");
    if (!quoted && !negotiated && sold === null) return setProblem("Record at least a price or the units sold.");
    setBusy(true);
    const survey = { on: new Date().toISOString().slice(0, 10), source: f.source, stage: f.stage, launchedUnits: launched, soldUnits: sold, enquiredSize: nf(f.enquiredSize), quotedPrice: quoted, negotiatedPrice: negotiated, gstPercent: nf(f.gstPercent), note: f.note.trim() };
    await saveSurvey({ id: newId(), at: new Date().toISOString(), by: who.name, competitorId: chosen.id, name: isNew ? f.name.trim() : chosen.name, survey,
      // A project with no location yet takes the place of a site visit to it.
      placeHere: !isNew && !chosen.location && f.source === "Site visit" && fix && fix.accuracy <= 50 ? `${fix.lat.toFixed(6)},${fix.lng.toFixed(6)}` : "",
      newCompetitor: isNew ? { name: f.name.trim(), developer: f.developer.trim(), type: f.type, microMarket: f.microMarket.trim(), location: fix ? `${fix.lat.toFixed(6)},${fix.lng.toFixed(6)}` : "" } : null, sent: false });
    done();
  };
  return <main className="fa-list">
    <button type="button" className="fa-back" onClick={back}>‹ Projects</button>
    <h1>{isNew ? "A new project" : chosen.name}</h1>
    <form className="fa-card" onSubmit={save}>
      {!isNew && !chosen.location && <p className="fa-muted">This project has no location yet. A site visit survey records where you stand as its location.</p>}
      {isNew && <>
        <label>Project name<input value={f.name} onChange={set("name")} required /></label>
        <label>Developer<input value={f.developer} onChange={set("developer")} /></label>
        <label>Product<select value={f.type} onChange={set("type")}>{productTypes.map(x => <option key={x}>{x}</option>)}</select></label>
        <label>Micro-market<input value={f.microMarket} onChange={set("microMarket")} placeholder="For example Hoskote" /></label>
        <p className="fa-muted">{fix ? `Its location is taken as where you stand (±${fix.accuracy} m).` : "No position yet: the project will be added without a location."}</p>
      </>}
      <label>How you learnt this<select value={f.source} onChange={set("source")}>{sources.filter(x => x !== "Imported").map(x => <option key={x}>{x}</option>)}</select></label>
      <label>Construction stage<select value={f.stage} onChange={set("stage")}><option value="">Not seen</option>{stages.map(x => <option key={x}>{x}</option>)}</select></label>
      <div className="fa-row"><label>Units launched<input inputMode="numeric" value={f.launchedUnits} onChange={set("launchedUnits")} /></label><label>Units sold<input inputMode="numeric" value={f.soldUnits} onChange={set("soldUnits")} /></label></div>
      <label>Size asked about (sq ft)<input inputMode="numeric" value={f.enquiredSize} onChange={set("enquiredSize")} /></label>
      <div className="fa-row"><label>Quoted ₹/sq ft<input inputMode="numeric" value={f.quotedPrice} onChange={set("quotedPrice")} /></label><label>After bargaining<input inputMode="numeric" value={f.negotiatedPrice} onChange={set("negotiatedPrice")} /></label></div>
      <label>GST %<input inputMode="decimal" value={f.gstPercent} onChange={set("gstPercent")} /></label>
      <label>Notes (offers, amenities, buyer mood)<textarea rows={3} value={f.note} onChange={set("note")} /></label>
      {problem && <p className="fa-warn">{problem}</p>}
      <button className="fa-btn big" disabled={busy}>Save the survey</button>
      <p className="fa-muted">Saved on this phone and sent when there is signal.</p>
    </form>
  </main>;
}

const steps = [["in", "Check in"], ["photos", "Photos"], ["walk", "Boundary"], ["site", "Site"], ["out", "Check out"]];
function Visit({ task, visitId, lists, who, done, back }) {
  const [v, setV] = useState(null), [step, setStep] = useState("in"), [photos, setPhotos] = useState([]);
  const { fix, error } = usePosition(true), heading = useHeading();
  useEffect(() => { (async () => {
    const kept = visitId && await loadVisit(visitId);
    const made = kept ?? { id: newId(), projectId: task.projectId, activityId: task.activityId, parcelId: task.parcel?.id ?? "", by: who.name, form: { roadWidth: "", access: "", hazards: [], observations: "" }, boundary: [], photos: [], version: 0 };
    setV(made); setPhotos(await photosOf(made.id)); if (made.checkIn) setStep("photos");
  })(); }, []);
  // Every change is saved on the phone at once.
  const change = async next => { const saved = { ...v, ...next }; setV(saved); await saveVisit(saved); };
  if (!v) return <p className="fa-muted fa-pad">Opening…</p>;
  const pin = task.parcel?.pin, away = fix && pin ? distance([fix.lat, fix.lng], pin) : null;
  return <main className="fa-visit">
    <button type="button" className="fa-back" onClick={back}>‹ Today</button>
    <h1>{task.activity}</h1><p className="fa-muted">{task.parcel?.name ?? task.project}</p>
    <nav className="fa-steps">{steps.map(([k, label]) => <button key={k} type="button" className={step === k ? "on" : ""} disabled={k !== "in" && !v.checkIn} onClick={() => setStep(k)}>{label}{k === "photos" && v.checkIn ? ` ${new Set(v.photos.map(p => p.label)).size}/${task.photos.length}` : ""}</button>)}</nav>
    <Fix fix={fix} error={error} away={away} radius={task.radius} />
    {step === "in" && <CheckIn v={v} fix={fix} away={away} radius={task.radius} change={change} next={() => setStep("photos")} />}
    {step === "photos" && <Photos v={v} task={task} fix={fix} heading={heading} photos={photos} setPhotos={setPhotos} change={change} />}
    {step === "walk" && <Walk v={v} fix={fix} task={task} change={change} />}
    {step === "site" && <Site v={v} lists={lists} change={change} />}
    {step === "out" && <CheckOut v={v} task={task} fix={fix} change={change} done={done} />}
  </main>;
}

function Fix({ fix, error, away, radius }) {
  if (error) return <p className="fa-warn">{error}</p>;
  if (!fix) return <p className="fa-muted">Finding your position…</p>;
  return <p className={`fa-fix ${fix.accuracy > 30 ? "rough" : ""}`}>Position to ±{fix.accuracy} m{away !== null && ` · ${away} m from the parcel`}{away !== null && away > radius && " (outside the site)"}{fix.accuracy > 30 && " · move into the open for a better fix"}</p>;
}

function CheckIn({ v, fix, away, radius, change, next }) {
  const [reason, setReason] = useState(v.checkIn?.reason ?? ""), outside = away !== null && away > radius;
  if (v.checkIn) return <section className="fa-card"><h2>Checked in at {time(v.checkIn.at)}</h2><p className="fa-muted">±{v.checkIn.accuracy} m{v.checkIn.distance !== null && v.checkIn.distance !== undefined && ` · ${v.checkIn.distance} m from the parcel`}</p><button type="button" className="fa-btn" onClick={next}>Photos ›</button></section>;
  return <section className="fa-card"><h2>Check in</h2>
    <p className="fa-muted">Records where and when the visit began. Stand on the land.</p>
    {outside && <label>Why are you {away} m from the parcel?<textarea value={reason} onChange={e => setReason(e.target.value)} rows={2} /></label>}
    <button type="button" className="fa-btn big" disabled={!fix || (outside && !reason.trim())} onClick={async () => { await change({ checkIn: { at: new Date().toISOString(), lat: fix.lat, lng: fix.lng, accuracy: fix.accuracy, distance: away, reason: reason.trim() } }); next(); }}>Check in here</button>
  </section>;
}

function Photos({ v, task, fix, heading, photos, setPhotos, change }) {
  const input = useRef(null), [label, setLabel] = useState(""), [busy, setBusy] = useState(false);
  const take = l => { setLabel(l); input.current.value = ""; input.current.click(); };
  const got = async file => {
    if (!file) return;
    setBusy(true);
    const blob = await shrink(file), hash = await fingerprint(blob), id = newId();
    const meta = { id, label, at: new Date().toISOString(), lat: fix?.lat ?? null, lng: fix?.lng ?? null, accuracy: fix?.accuracy ?? null, heading: heading.current, hash, size: blob.size };
    await savePhoto({ id, visitId: v.id, projectId: v.projectId, blob, uploaded: false, ...meta });
    await change({ photos: [...v.photos, meta] }); setPhotos(await photosOf(v.id)); setBusy(false);
  };
  const urls = useRef(new Map()), url = p => { if (!urls.current.has(p.id)) urls.current.set(p.id, URL.createObjectURL(p.blob)); return urls.current.get(p.id); };
  useEffect(() => () => urls.current.forEach(u => URL.revokeObjectURL(u)), []);
  return <section className="fa-card"><h2>Photos</h2>
    <p className="fa-muted">Each photo keeps the position, the direction the phone faced and the time. Take them in the app, not from the gallery.</p>
    <input ref={input} type="file" accept="image/*" capture="environment" hidden onChange={e => got(e.target.files?.[0])} />
    {[...task.photos, "Other"].map(l => { const taken = photos.filter(p => p.label === l); return <div key={l} className="fa-shot">
      <div><b>{l}</b>{l !== "Other" && !taken.length && <small className="fa-need">needed</small>}</div>
      <div className="fa-thumbs">{taken.map(p => <img key={p.id} src={url(p)} alt={l} title={`${time(p.at)} · ±${p.accuracy ?? "?"} m · ${p.heading ?? "?"}°`} />)}</div>
      <button type="button" className="fa-btn" disabled={busy || !fix} onClick={() => take(l)}>{taken.length ? "Another" : "Take"}</button>
    </div>; })}
    {!fix && <p className="fa-warn">Waiting for a position before photos can be taken.</p>}
  </section>;
}

function Walk({ v, fix, task, change }) {
  const area = boundaryArea(v.boundary ?? []), rough = fix && fix.accuracy > 15;
  return <section className="fa-card"><h2>Walk the boundary</h2>
    <p className="fa-muted">Stand at each corner in turn and add it. This is a check on the extent, not a survey.</p>
    <p className="fa-big">{(v.boundary ?? []).length} corner(s){area > 0 && ` · ${acres(area)}`}{task.parcel?.extent > 0 && ` (on record ${acres(task.parcel.extent)})`}</p>
    {rough && <p className="fa-warn">The position is only good to ±{fix.accuracy} m: wait a moment at the corner.</p>}
    <div className="fa-row">
      <button type="button" className="fa-btn big" disabled={!fix} onClick={() => change({ boundary: [...(v.boundary ?? []), [Number(fix.lat.toFixed(7)), Number(fix.lng.toFixed(7))]] })}>Add this corner</button>
      <button type="button" className="fa-btn ghost" disabled={!(v.boundary ?? []).length} onClick={() => change({ boundary: v.boundary.slice(0, -1) })}>Undo</button>
    </div>
    {(v.boundary ?? []).length > 0 && <ol className="fa-corners">{v.boundary.map((q, i) => <li key={i}>{q[0].toFixed(6)}, {q[1].toFixed(6)}</li>)}</ol>}
  </section>;
}

function Site({ v, lists, change }) {
  const f = v.form, set = (k, val) => change({ form: { ...f, [k]: val } });
  const [listening, setListening] = useState(false);
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  const speak = () => {
    const r = new Speech(); r.lang = "en-IN"; r.interimResults = false;
    r.onresult = e => set("observations", `${f.observations ? `${f.observations} ` : ""}${e.results[0][0].transcript}`); r.onend = () => setListening(false);
    setListening(true); r.start();
  };
  return <section className="fa-card"><h2>The site</h2>
    <label>Road width (metres)<input type="number" inputMode="decimal" min="0" max="200" value={f.roadWidth} onChange={e => set("roadWidth", e.target.value)} />{f.roadWidth !== "" && <small className="fa-muted"> about {Math.round(Number(f.roadWidth) * 3.281)} feet</small>}</label>
    <label>Access<select value={f.access} onChange={e => set("access", e.target.value)}><option value="">Choose…</option>{lists.accessTypes.map(a => <option key={a}>{a}</option>)}</select></label>
    <fieldset><legend>Hazards seen</legend>{lists.hazards.map(h => <label key={h} className="fa-check"><input type="checkbox" checked={f.hazards.includes(h)} onChange={e => set("hazards", e.target.checked ? [...f.hazards, h] : f.hazards.filter(x => x !== h))} /> {h}</label>)}</fieldset>
    <label>What you saw<textarea rows={4} value={f.observations} onChange={e => set("observations", e.target.value)} /></label>
    {Speech && <button type="button" className="fa-btn ghost" disabled={listening} onClick={speak}>{listening ? "Listening…" : "🎤 Speak a note"}</button>}
  </section>;
}

function CheckOut({ v, task, fix, change, done }) {
  const taken = new Set(v.photos.map(p => p.label)), missing = task.photos.filter(l => !taken.has(l));
  const minutes = v.checkIn ? Math.round((Date.now() - Date.parse(v.checkIn.at)) / 60000) : 0;
  if (v.checkOut) return <section className="fa-card"><h2>Checked out at {time(v.checkOut.at)}</h2><p className="fa-muted">The visit is saved on this phone and will be sent with its photos.</p><button type="button" className="fa-btn" onClick={done}>Back to today</button></section>;
  return <section className="fa-card"><h2>Check out</h2>
    <p>{minutes} minutes on site · {v.photos.length} photo(s) · {(v.boundary ?? []).length} corner(s)</p>
    {missing.length > 0 && <p className="fa-warn">Photos still needed: {missing.join(", ")}</p>}
    {!v.form.access && <p className="fa-warn">The access is not recorded.</p>}
    <button type="button" className="fa-btn big" onClick={async () => { await change({ checkOut: { at: new Date().toISOString(), lat: fix?.lat ?? null, lng: fix?.lng ?? null } }); done(); }}>Check out and send</button>
    <p className="fa-muted">Checking out sends the visit report for review in the office.</p>
  </section>;
}

function SyncScreen({ queue, mine, surveys, tasks, send, back, online }) {
  const name = v => tasks.find(t => t.activityId === v.activityId)?.activity ?? v.activityId;
  return <main className="fa-list">
    <button type="button" className="fa-back" onClick={back}>‹ Today</button>
    <h1>Sync</h1>
    <p>{queue.visits.length} visit(s), {queue.photos.length} photo(s) and {queue.surveys.length} competitor survey(s) wait to be sent.{!online && " There is no signal now: they will go when it returns."}</p>
    <button type="button" className="fa-btn big" disabled={!online} onClick={send}>Send now</button>
    <h2>On this phone</h2>
    {[...mine].sort((a, b) => ((b.checkIn?.at ?? "") < (a.checkIn?.at ?? "") ? -1 : 1)).map(v => <article key={v.id} className="fa-task">
      <div><b>{name(v)}</b><small>{dayOf(v.checkIn?.at)} {time(v.checkIn?.at)}{v.checkOut ? ` – ${time(v.checkOut.at)}` : " · not checked out"} · {v.photos.length} photo(s)</small>
        <small>{!v.checkIn ? "Not started" : (v.sentVersion ?? 0) >= v.version ? "Sent" : "Waiting to send"}{v.error && ` · Refused: ${v.error}`}</small></div>
    </article>)}
    {!mine.length && <p className="fa-muted">No visits on this phone yet.</p>}
    {surveys.length > 0 && <h2>Competitor surveys</h2>}
    {[...surveys].sort((a, b) => (a.at < b.at ? 1 : -1)).map(s => <article key={s.id} className="fa-task">
      <div><b>{s.name}</b><small>{dayOf(s.at)} {time(s.at)}{s.survey.quotedPrice ? ` · ₹${s.survey.quotedPrice}/sq ft` : ""}{s.newCompetitor ? " · new project" : ""}</small>
        <small>{s.sent ? "Sent" : "Waiting to send"}{s.error && !s.sent && ` · Refused: ${s.error}`}</small></div>
    </article>)}
  </main>;
}
