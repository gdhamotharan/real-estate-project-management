// Dates on the screens are written one way: 18 Dec 2026, and 18 Dec 2026, 14:05 for a moment.
// Days are kept as 2026-12-18; a day is a day, so it is shown without moving it across time zones.
import { ZONE } from "../server/clock.js";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function shownDay(value) {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(value ?? "");
  return m ? `${m[3]} ${MONTHS[Number(m[2]) - 1]} ${m[1]}` : value || "";
}

export function shownWhen(at) {
  if (!at) return "";
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return String(at);
  const p = Object.fromEntries(new Intl.DateTimeFormat("en-GB", { timeZone: ZONE, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(d).map(x => [x.type, x.value]));
  return `${shownDay(`${p.year}-${p.month}-${p.day}`)}, ${p.hour}:${p.minute}`;
}
