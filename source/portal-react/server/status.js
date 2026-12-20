// What a property's work says about it. Nobody types a status: it follows from the steps of its projects.
// The .NET API has the same rules in Services/StatusRules.cs. The pages use this file too.
export const propertyStates = ["Not in a project", "Not started", "In progress", "On hold", "Delayed", "Completed"];
export const stepStates = ["Not started", "In progress", "Waiting outside", "Submitted", "Returned", "On hold", "Approved"];

// Work waiting for an outside office is not late on the person; the office is late instead (checks.js).
export const isOverdue = (step, day) => !!step.dueOn && step.dueOn < day && !["Approved", "Waiting outside"].includes(step.status);

// When an open step wants attention. The week is the next seven days.
export const dueGroups = ["Overdue", "Today", "This week", "Later", "No due date"];
export function dueGroup(dueOn, day) {
  if (!dueOn) return "No due date";
  if (dueOn <= day) return dueOn < day ? "Overdue" : "Today";
  return Date.parse(dueOn) - Date.parse(day) <= 7 * 864e5 ? "This week" : "Later";
}

// The steps of a project that concern a property: its own, or those of the whole project when it has none of its own.
export const stepsFor = (steps, propertyId) => {
  const own = steps.filter(s => s.propertyId === propertyId);
  return own.length ? own : steps.filter(s => !s.propertyId);
};

// `lists` are the steps that concern the property, one list for each project it is in.
export function propertyState(lists, day) {
  const some = lists.filter(l => l.length), open = some.filter(l => l.some(s => s.status !== "Approved")), steps = open.flat();
  const status = !some.length ? "Not in a project" : !open.length ? "Completed"
    : steps.some(s => s.status === "On hold") ? "On hold" : steps.some(s => isOverdue(s, day)) ? "Delayed"
    : steps.some(s => s.status !== "Not started") ? "In progress" : "Not started";
  // Where it stands: the open steps of the lowest stage.
  const now = open.flatMap(l => { const left = l.filter(s => s.status !== "Approved"), stage = Math.min(...left.map(s => s.stage)); return left.filter(s => s.stage === stage).map(s => s.title); });
  return { status, stage: [...new Set(now)].join(" / ") };
}

// The worst thing that is open: title observations and legal findings. Never "no risk": only what was recorded is known.
export function riskOf(observations, openFindings, recorded) {
  if (openFindings || observations.some(o => o.severity === "High")) return "High";
  // A "Low" observation is a note for the reader, not something open.
  if (observations.some(o => o.severity !== "Low")) return "Medium";
  return recorded ? "Nothing open" : "Not assessed";
}
