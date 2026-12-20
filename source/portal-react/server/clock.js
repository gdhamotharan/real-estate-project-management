// The day, the time and the year as they are in India, wherever the server or the browser is.
// Moments are still stored in UTC. The .NET API has the same in Services/Clock.cs.
export const ZONE = "Asia/Kolkata";

const parts = at => Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" })
  .formatToParts(at).map(p => [p.type, p.value]));

// 2026-12-16
export const today = (at = new Date()) => { const p = parts(at); return `${p.year}-${p.month}-${p.day}`; };
export const year = (at = new Date()) => parts(at).year;
// 2026-12-16 07:20
export const stamp = at => { const d = new Date(at), p = parts(d); return `${today(d)} ${p.hour}:${p.minute}`; };
// 16 Dec 2026, and 07:20 AM
export const longDay = (at = new Date()) => new Date(at).toLocaleDateString("en-GB", { timeZone: ZONE, day: "2-digit", month: "short", year: "numeric" });
export const clockTime = (at = new Date()) => new Date(at).toLocaleTimeString("en-US", { timeZone: ZONE, hour: "2-digit", minute: "2-digit" });
// 16 Dec 2026, 07:20
export const when = at => new Date(at).toLocaleString("en-GB", { timeZone: ZONE, dateStyle: "medium", timeStyle: "short" });
