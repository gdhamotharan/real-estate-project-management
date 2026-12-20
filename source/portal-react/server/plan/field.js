// Site visits from the field app. A visit is made on the phone, kept there until there is signal, and sent here once:
// its id is made on the phone, so sending it again changes nothing. Photos follow one by one, each checked against the
// fingerprint (SHA-256) the phone took when the photo was made. The .NET API keeps the same rules (Services/Plan).
// The pages use this file too, so it uses nothing that only Node has.
import { boundaryArea } from "./extra.js";

export const hazards = ["HT line", "Lake or lake buffer", "Drain or nala", "Quarry", "Dumping ground", "Planned road (CDP, PRR)", "Structure on the land", "Encroachment", "No road access"];
export const accessTypes = ["Tar road", "Concrete road", "Gravel road", "Mud road", "Cart track", "No access"];
export const SITE_RADIUS = 500;

// Metres between two points on the earth.
export function distance([lat1, lng1], [lat2, lng2]) {
  const r = Math.PI / 180, a = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lng2 - lng1) * r) / 2) ** 2;
  return Math.round(2 * 6371008.8 * Math.asin(Math.sqrt(a)));
}
// Where a parcel is: its recorded location, or the middle of its boundary.
export function pinOf(parcel) {
  if (parcel?.location) return parcel.location.split(",").map(Number);
  const b = parcel?.boundary ?? [];
  return b.length ? [b.reduce((s, q) => s + q[0], 0) / b.length, b.reduce((s, q) => s + q[1], 0) / b.length] : null;
}

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const num = v => (v === "" || v === null || v === undefined ? null : Number.isFinite(Number(v)) ? Number(v) : NaN);
const when = v => { const s = text(v, 40); return s && !Number.isNaN(Date.parse(s)) ? new Date(s).toISOString() : ""; };
const point = (lat, lng) => { const a = num(lat), b = num(lng); return a !== null && b !== null && !Number.isNaN(a) && !Number.isNaN(b) && Math.abs(a) <= 90 && Math.abs(b) <= 180 ? [a, b] : null; };

// A visit as sent by the phone, checked. `parcel` is the parcel of the activity, for the distance from its pin.
export function readVisit(body, { parcel, radius = SITE_RADIUS, now }) {
  const id = text(body?.id, 60);
  if (!/^[A-Za-z0-9-]{8,60}$/.test(id)) return { error: "The visit has no id from the phone" };
  const inn = body?.checkIn ?? {}, at = when(inn.at);
  if (!at) return { error: "Check in on the site first" };
  if (Date.parse(at) > Date.parse(now) + 10 * 60000) return { error: "The check-in time is in the future: check the phone's clock" };
  const spot = point(inn.lat, inn.lng);
  if (!spot) return { error: "The check-in has no position" };
  const pin = pinOf(parcel), away = pin ? distance(spot, pin) : null, outside = away !== null && away > radius;
  const reason = text(inn.reason, 300);
  if (outside && !reason) return { error: `The check-in is ${away} m from the parcel: give the reason` };
  const outT = when(body?.checkOut?.at);
  if (outT && outT < at) return { error: "The check-out is before the check-in" };
  const f = body?.form ?? {}, width = num(f.roadWidth);
  if (Number.isNaN(width) || (width !== null && (width < 0 || width > 200))) return { error: "Enter the road width in metres" };
  if (f.access && !accessTypes.includes(f.access)) return { error: "Choose the kind of access" };
  const boundary = Array.isArray(body?.boundary) ? body.boundary.map(q => point(q?.[0], q?.[1])) : [];
  if (boundary.some(q => !q) || (boundary.length && boundary.length < 3) || boundary.length > 500) return { error: "The walked boundary needs three to 500 corners" };
  const photos = (Array.isArray(body?.photos) ? body.photos : []).slice(0, 40).map(x => ({
    id: text(x?.id, 60), label: text(x?.label, 100), at: when(x?.at), position: point(x?.lat, x?.lng), accuracy: num(x?.accuracy), heading: num(x?.heading),
    hash: text(x?.hash, 64).toLowerCase(), size: num(x?.size), uploaded: false,
  }));
  if (photos.some(x => !/^[A-Za-z0-9-]{8,60}$/.test(x.id) || !x.label || !x.at || !/^[0-9a-f]{64}$/.test(x.hash))) return { error: "Each photo needs its id, label, time and fingerprint" };
  return {
    visit: {
      id, checkIn: { at, position: spot, accuracy: num(inn.accuracy), distance: away, outside, reason, mockLocation: inn.mockLocation === true },
      checkOut: outT ? { at: outT, position: point(body.checkOut.lat, body.checkOut.lng) } : null,
      form: { roadWidth: width, access: text(f.access, 40), hazards: (Array.isArray(f.hazards) ? f.hazards : []).filter(h => hazards.includes(h)), observations: text(f.observations, 4000) },
      boundary, boundaryArea: boundaryArea(boundary), photos, device: text(body?.device, 200),
    },
  };
}

// How complete a visit is, out of 100, and what is missing.
export function completeness(visit, required) {
  const taken = new Set(visit.photos.map(p => p.label)), missing = required.filter(r => !taken.has(r));
  const parts = [
    ["Checked in", 15, 1], ["Required photos", 45, required.length ? (required.length - missing.length) / required.length : 1],
    ["Boundary walked", 15, visit.boundary.length >= 3 ? 1 : 0], ["Road and access", 15, (visit.form.roadWidth !== null ? 0.5 : 0) + (visit.form.access ? 0.5 : 0)],
    ["Checked out", 10, visit.checkOut ? 1 : 0],
  ];
  return { score: Math.round(parts.reduce((s, [, w, d]) => s + w * d, 0)), missing: [...missing.map(m => `Photo: ${m}`), ...parts.filter(([, , d]) => d < 1 && d >= 0).filter(([n]) => n !== "Required photos").map(([n]) => n)] };
}
