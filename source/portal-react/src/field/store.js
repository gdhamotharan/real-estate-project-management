// What the field app keeps on the phone, so a whole day without signal loses nothing: the day's tasks as last fetched,
// every visit as it is made, and every photo as a file. Sync sends visits first, then their photos one at a time.
// Competitor surveys are kept the same way and sent after the visits.
// A visit's id is made here, and the server ignores a visit it already has, so sending twice changes nothing.
import { getJson as request, post, upload, UNREACHABLE } from "../api.js";

const DB = "propintel-field", VERSION = 2;
let opened;
function db() {
  opened ??= new Promise((resolve, reject) => {
    const r = indexedDB.open(DB, VERSION);
    r.onupgradeneeded = () => { const d = r.result; for (const name of ["kv", "visits", "photos", "surveys"]) if (!d.objectStoreNames.contains(name)) d.createObjectStore(name, { keyPath: name === "kv" ? "key" : "id" }); };
    r.onsuccess = () => resolve(r.result);
    r.onerror = () => reject(r.error);
  });
  return opened;
}
const run = async (name, mode, work) => { const d = await db(); return new Promise((resolve, reject) => { const tx = d.transaction(name, mode), out = work(tx.objectStore(name)); tx.oncomplete = () => resolve(out?.result ?? out); tx.onerror = () => reject(tx.error); }); };
const all = name => run(name, "readonly", s => s.getAll());
const one = (name, id) => run(name, "readonly", s => s.get(id));
const put = (name, value) => run(name, "readwrite", s => s.put(value));

export const getValue = async key => (await one("kv", key))?.value;
export const setValue = (key, value) => put("kv", { key, value });
export const visits = () => all("visits");
export const visit = id => one("visits", id);
// Each change to a visit raises its version; sync sends the visit again only when there is a newer version.
export const saveVisit = v => put("visits", { ...v, version: (v.version ?? 0) + 1, savedAt: new Date().toISOString() });
export const photosOf = async visitId => (await all("photos")).filter(p => p.visitId === visitId);
export const savePhoto = p => put("photos", p);
export const photo = id => one("photos", id);
export const surveys = () => all("surveys");
export const saveSurvey = s => put("surveys", s);

// A new id that no other phone will make.
export const newId = () => (crypto.randomUUID ? crypto.randomUUID() : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`);
export async function fingerprint(blob) {
  const bytes = await blob.arrayBuffer(), hash = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(hash)].map(b => b.toString(16).padStart(2, "0")).join("");
}

// What waits to be sent: visits not yet sent in their latest version, and photos not yet received.
export async function pending() {
  const list = (await visits()).filter(v => v.checkIn), photos = await all("photos");
  return {
    visits: list.filter(v => (v.sentVersion ?? 0) < v.version),
    photos: photos.filter(p => !p.uploaded && list.some(v => v.id === p.visitId)),
    surveys: (await surveys()).filter(s => !s.sent),
    failed: list.filter(v => v.error).length + photos.filter(p => p.error).length + (await surveys()).filter(s => s.error && !s.sent).length,
  };
}

// Sends what waits. Stops at the first sign of no signal and says so; a refusal is kept on its item with the reason.
export async function sync(as) {
  const query = as ? `?as=${encodeURIComponent(as)}` : "", sent = { visits: 0, photos: 0, surveys: 0, offline: false, errors: [] };
  const { visits: queued } = await pending();
  for (const v of queued) {
    try {
      await post(`/projects/${v.projectId}/plan/visits${query}`, { ...body(v), key: `${v.id}-${v.version}`, ...(as ? { as } : {}) });
      await put("visits", { ...(await visit(v.id)), sentVersion: v.version, error: "" });
      sent.visits++;
    } catch (e) {
      if (e.message === UNREACHABLE) { sent.offline = true; return sent; }
      await put("visits", { ...(await visit(v.id)), error: e.message }); sent.errors.push(e.message);
    }
  }
  // Competitor surveys. A project new to the list is added first, at the place the survey was made, and its id kept,
  // so a second try does not add it again; if someone else added it meanwhile, the survey goes to theirs.
  for (const s of (await surveys()).filter(x => !x.sent)) {
    try {
      let id = s.competitorId;
      if (!id) {
        try { id = (await post(`/competitors${query}`, { ...s.newCompetitor, ...(as ? { as } : {}) })).id; }
        catch (e) {
          if (!/already in the list/.test(e.message)) throw e;
          const found = await request(`/competitors?q=${encodeURIComponent(s.newCompetitor.name)}${as ? `&as=${encodeURIComponent(as)}` : ""}`);
          id = found.items.find(c => c.name.toLowerCase() === s.newCompetitor.name.toLowerCase() && c.microMarket.toLowerCase() === (s.newCompetitor.microMarket ?? "").toLowerCase())?.id;
          if (!id) throw e;
        }
        await saveSurvey({ ...s, competitorId: id });
      }
      if (s.placeHere) await post(`/competitors${query}`, { id, location: s.placeHere, onlyIfMissing: true, ...(as ? { as } : {}) }).catch(e => { if (e.message === UNREACHABLE) throw e; });
      await post(`/competitors/${id}/surveys${query}`, { ...s.survey, key: s.id, ...(as ? { as } : {}) });
      await saveSurvey({ ...s, competitorId: id, sent: true, error: "" }); sent.surveys++;
    } catch (e) {
      if (e.message === UNREACHABLE) { sent.offline = true; return sent; }
      await saveSurvey({ ...s, error: e.message }); sent.errors.push(e.message);
    }
  }
  const all_ = await visits(), photos = (await all("photos")).filter(p => !p.uploaded);
  for (const p of photos) {
    const v = all_.find(x => x.id === p.visitId);
    if (!v || (v.sentVersion ?? 0) < 1) continue;
    const form = new FormData();
    if (as) form.append("as", as);
    form.append("photoId", p.id); form.append("file", p.blob, `${p.id}.jpg`);
    try {
      await upload(`/projects/${v.projectId}/plan/visits/${v.id}/photos${query}`, form);
      await savePhoto({ ...p, uploaded: true, error: "" }); sent.photos++;
    } catch (e) {
      if (e.message === UNREACHABLE) { sent.offline = true; return sent; }
      await savePhoto({ ...p, error: e.message }); sent.errors.push(e.message);
    }
  }
  return sent;
}

// The visit as the server reads it.
export function body(v) {
  return {
    id: v.id, activityId: v.activityId, checkIn: v.checkIn, checkOut: v.checkOut ?? null, form: v.form, boundary: v.boundary ?? [], device: navigator.userAgent.slice(0, 200),
    photos: (v.photos ?? []).map(p => ({ id: p.id, label: p.label, at: p.at, lat: p.lat, lng: p.lng, accuracy: p.accuracy, heading: p.heading, hash: p.hash, size: p.size })),
  };
}
