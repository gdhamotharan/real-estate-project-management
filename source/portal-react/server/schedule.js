// The dates of a step that has a number of working days. The .NET API has the same rules in Services/WorkDays.cs.
export const MAX_DAYS = 250;
// Off every year. Sundays are off too. An organization adds its other holidays.
export const nationalHolidays = [["01-26", "Republic Day"], ["08-15", "Independence Day"], ["10-02", "Gandhi Jayanti"]].map(([day, name]) => ({ day, name }));

const after = (day, n) => new Date(Date.parse(day) + n * 864e5).toISOString().slice(0, 10);
export const isOff = (day, holidays) => new Date(day).getUTCDay() === 0 || nationalHolidays.some(h => day.endsWith(h.day)) || holidays.includes(day);

// Work of `days` working days from `day` on. The first working day counts as one.
export function workDates(day, days, holidays) {
  let at = day;
  while (isOff(at, holidays)) at = after(at, 1);
  const startOn = at;
  for (let left = days - 1; left > 0;) { at = after(at, 1); if (!isOff(at, holidays)) left--; }
  return { startOn, dueOn: at };
}

// What was entered as a number of days, or null if it is not one.
export const readDays = v => { const n = v === undefined || v === null || v === "" ? 0 : Number(v); return Number.isInteger(n) && n >= 0 && n <= MAX_DAYS ? n : null; };

// Why a step is worth a reminder, the most pressing first. A person gets one reminder for a step.
export const noticeKinds = ["Waiting for your approval", "Overdue", "The office is late", "Returned to you", "The person no longer holds what is needed", "Due soon", "Nobody is assigned", "No due date: the person has other work then", "Ready to start"];
export const SOON = 2;
export const isSoon = (dueOn, day) => !!dueOn && dueOn >= day && dueOn <= after(day, SOON);
