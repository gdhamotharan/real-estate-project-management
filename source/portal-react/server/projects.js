// Projects: property work managed as one job, with its own team, workflow and history.
// The .NET API has the same rules in Controllers/ProjectsController.cs.
// The mock has no sign-in, so the page says who is acting; the .NET API uses the signed-in person.

import { today } from "./clock.js";
import { currentTenant, defaultTenant, inTenant, tenantOf, tenantsOf } from "./tenants.js";
import { isOverdue, propertyState, stepStates, stepsFor as stepsOfProperty } from "./status.js";
import { placeStage } from "./stages.js";
import { isOff, isSoon, nationalHolidays, noticeKinds, readDays, workDates } from "./schedule.js";
import { officeLate, readApprover, readChecks, readOutside, standardChecks, tick } from "./checks.js";
import { holds, matchSkills, needsOf, readNeeds, MAX_NEEDS } from "./skills.js";

// Nobody named is the organization administrator; "@platform" is the platform administrator; otherwise the named person.
const viewerOf = name => { const n = text(name, 100), platform = n === "@platform"; return { name: platform ? "" : n, admin: !n || platform, platform }; };

export const projectRoles = ["Project manager", "Owner", "Field worker", "Advocate", "Surveyor", "Property valuer", "Bank valuer", "Other worker"];
const valuers = ["Property valuer", "Bank valuer"], MAX_STEPS = 99;

// A project has a type, and the type decides the steps. `scope: "property"` steps are made once for each
// property in the project, so each property goes through the workflow on its own; `scope: "project"` steps
// exist once for the whole project. A step can begin when every step of an earlier stage that concerns it is
// approved. Steps of one stage run side by side. `shared` steps hold papers the whole team may open;
// `valuation` steps ask for a figure.
const def = (title, roles, stage, more = {}) => ({ title, roles, stage, scope: "property", ...(standardChecks[title] ? { checks: standardChecks[title] } : {}), ...more });
const standardTypes = [
  {
    code: "general", name: "General", description: "The standard steps, once for the whole project.",
    steps: [
      def("Collect documents", ["Field worker", "Owner"], 1, { days: 5, shared: true, scope: "project" }),
      def("Legal check", ["Advocate"], 2, { days: 7, scope: "project" }),
      def("Survey and site visit", ["Surveyor"], 2, { days: 5, scope: "project" }),
      def("Property valuation", ["Property valuer"], 3, { days: 5, valuation: true, scope: "project" }),
      def("Bank valuation", ["Bank valuer"], 3, { days: 7, valuation: true, scope: "project" }),
      def("Owner review and close", ["Owner"], 4, { days: 3, scope: "project" }),
    ],
  },
  {
    code: "valuation", name: "Valuation", description: "A market value for each property, with an independent bank valuation.",
    steps: [
      def("Collect documents", ["Field worker", "Owner"], 1, { days: 5, shared: true }),
      def("Survey and site visit", ["Surveyor"], 2, { days: 5 }),
      def("Property valuation", ["Property valuer"], 3, { days: 5, valuation: true }),
      def("Bank valuation", ["Bank valuer"], 3, { days: 7, valuation: true }),
      def("Owner review and close", ["Owner"], 4, { days: 3, scope: "project" }),
    ],
  },
  {
    code: "due-diligence", name: "Due diligence", description: "Legal and title checks on each property before a purchase.",
    steps: [
      def("Collect documents", ["Field worker", "Owner"], 1, { days: 5, shared: true }),
      def("Legal check", ["Advocate"], 2, { days: 7 }),
      def("Survey and site visit", ["Surveyor"], 2, { days: 5 }),
      def("EC and title chain review", ["Advocate"], 3, { days: 7 }),
      def("Owner review and close", ["Owner"], 4, { days: 3, scope: "project" }),
    ],
  },
  {
    code: "patta", name: "Patta and revenue records", description: "Getting or correcting the patta of each property.",
    steps: [
      def("Collect documents", ["Field worker", "Owner"], 1, { days: 5, shared: true }),
      def("Check online records and A-register", ["Field worker", "Advocate"], 2, { days: 2 }),
      def("File the patta application", ["Owner", "Advocate"], 3, { days: 3 }),
      def("Follow up the field inspection", ["Field worker"], 4, { days: 15 }),
      def("Patta received and close", ["Owner"], 5, { days: 15 }),
    ],
  },
  {
    code: "loan", name: "Loan and mortgage", description: "Checks and charge registration for each property offered as security.",
    steps: [
      def("Collect documents", ["Field worker", "Owner"], 1, { days: 5, shared: true }),
      def("Legal check", ["Advocate"], 2, { days: 7 }),
      def("Bank valuation", ["Bank valuer"], 3, { days: 7, valuation: true }),
      def("Charge registration", ["Advocate"], 4, { days: 5 }),
      def("Release and close", ["Owner"], 5, { days: 5, scope: "project" }),
    ],
  },
];
// A key is never used twice, so history can never attach to a different step.
// `propertyId` is empty for a step of the whole project.
const newStep = (d, propertyId = "") => ({
  key: `S-${crypto.randomUUID().slice(0, 8)}`, title: d.title, roles: [...d.roles], stage: d.stage, valuation: !!d.valuation, shared: !!d.shared && !d.valuation,
  propertyId, requires: needsOf(d.requires, d.roles), matches: [], days: d.days ?? 0, dated: "", approver: d.approver ?? "", checks: (d.checks ?? []).map(c => ({ text: c.text, required: c.required, doneBy: "", doneOn: "" })), outside: null, assignee: "", startOn: "", dueOn: "", status: "Not started", note: "", value: "", submittedBy: "", details: null, location: "",
});
// The steps a list of definitions gives for these properties: property steps once for each, project steps once.
// A property step can be limited to some kinds of property (the first part of the property's type, such as "Residential").
const fits = (d, id, kindOf) => !d.kinds?.length || d.kinds.includes(kindOf(id));
const stepsFor = (definitions, propertyIds, kindOf) => definitions.flatMap(d =>
  d.scope === "property" ? propertyIds.filter(id => fits(d, id, kindOf)).map(id => newStep(d, id)) : [newStep(d)]);
// Definitions of an existing project's steps, so another project can use the same shape.
const definitionsOf = steps => {
  const seen = new Set();
  return ordered(steps).flatMap(s => {
    const scope = s.propertyId ? "property" : "project", id = JSON.stringify([scope, s.title, s.stage, s.roles, !!s.valuation, !!s.shared, needsOf(s.requires, s.roles), s.days ?? 0, s.approver ?? "", checksOf(s)]);
    if (seen.has(id)) return [];
    seen.add(id);
    return [{ title: s.title, roles: s.roles, stage: s.stage, valuation: s.valuation, shared: s.shared, scope, requires: needsOf(s.requires, s.roles), days: s.days ?? 0, approver: s.approver ?? "", checks: checksOf(s) }];
  });
};
// The items of a checklist, without who ticked them.
const checksOf = d => (d.checks ?? []).map(c => ({ text: c.text, required: c.required }));
const ordered = steps => [...steps].sort((a, b) => a.stage - b.stage);

// The valuer enters areas and rates; the totals are always worked out here, never taken from the page.
const directions = ["north", "south", "east", "west"];
export function appraise(input = {}) {
  const amount = key => {
    const raw = String(input[key] ?? "").replace(/,/g, "").trim();
    return raw === "" ? 0 : /^\d{1,12}(\.\d{1,2})?$/.test(raw) ? Number(raw) : NaN;
  };
  const d = Object.fromEntries(["landArea", "landRate", "guidelineRate", "buildingArea", "buildingRate", "depreciation", "forcedPercent"].map(k => [k, amount(k)]));
  if (Object.values(d).some(Number.isNaN)) return { error: "Enter areas, rates and percentages as numbers" };
  if (!d.landArea && !d.buildingArea) return { error: "Enter the land area or the building area" };
  if ((d.landArea && !d.landRate) || (d.buildingArea && !d.buildingRate)) return { error: "Enter a rate for each area" };
  if (d.depreciation > 100 || d.forcedPercent > 100) return { error: "A percentage cannot be more than 100" };
  const inspectedOn = text(input.inspectedOn, 10);
  if (inspectedOn && (!realDate(inspectedOn) || inspectedOn > today())) return { error: "Enter the inspection date; it cannot be in the future" };
  const landValue = Math.round(d.landArea * d.landRate);
  const buildingValue = Math.round(d.buildingArea * d.buildingRate * (1 - d.depreciation / 100));
  const marketValue = landValue + buildingValue;
  return {
    details: {
      ...d, landValue, buildingValue, marketValue,
      guidelineValue: Math.round(d.landArea * d.guidelineRate), forcedValue: Math.round((marketValue * d.forcedPercent) / 100),
      inspectedOn, ...Object.fromEntries(directions.map(k => [k, text(input[k], 200)])),
    },
  };
}

// Where the work was done, as the person's device reported it.
const place = v => {
  const m = /^(-?\d{1,2}\.\d{3,7}),\s?(-?\d{1,3}\.\d{3,7})$/.exec(text(v, 40));
  return m && Math.abs(m[1]) <= 90 && Math.abs(m[2]) <= 180 ? `${m[1]},${m[2]}` : "";
};
const daysLate = step => (step.dueOn && step.dueOn < today() ? Math.round((Date.parse(today()) - Date.parse(step.dueOn)) / 86400000) : 0);

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const realDate = v => /^\d{4}-\d\d-\d\d$/.test(v) && !Number.isNaN(Date.parse(v)) && new Date(v).toISOString().startsWith(v);

const rolesOf = (project, name) => project.members.filter(m => m.name === name).map(m => m.role);
const manages = (project, viewer) => viewer.admin || rolesOf(project, viewer.name).includes("Project manager");
// A property step waits only for earlier steps of its own property and of the whole project; a step of the whole
// project waits for every earlier step.
const blocked = (project, step) => project.steps.some(s => s.stage < step.stage && s.status !== "Approved" &&
  (!(step.propertyId ?? "") || !(s.propertyId ?? "") || s.propertyId === step.propertyId));
const overdue = step => isOverdue(step, today());

// Access comes from the role a person holds on this project; a role on another project gives nothing here.
// The source papers are open to the whole team. What a step produces is open to the person doing it and the
// manager, and to the others once approved. A valuer never sees the other valuation, so each stays independent.
function canRead(project, step, viewer) {
  if (manages(project, viewer) || (viewer.name && step.assignee === viewer.name)) return true;
  if (!rolesOf(project, viewer.name).length) return false;
  if (step.valuation && rolesOf(project, viewer.name).some(r => valuers.includes(r))) return false;
  if (step.shared) return true;
  return step.status === "Approved";
}

const canUpload = (project, step, viewer) =>
  manages(project, viewer) || (!!viewer.name && step.status !== "Approved" &&
    (step.assignee === viewer.name || (step.shared && rolesOf(project, viewer.name).some(r => step.roles.includes(r)))));

// Loans and charges are financial: the manager and the bank valuer keep them, and the owner may read them.
const seesLoans = (project, viewer) => manages(project, viewer) || rolesOf(project, viewer.name).some(r => r === "Bank valuer" || r === "Owner");
const keepsLoans = (project, viewer) => manages(project, viewer) || rolesOf(project, viewer.name).includes("Bank valuer");

// What this person may do with this step now. The page shows only these.
// The manager does the work of a step for a person who has no account: records that it began, and what was done.
const forOther = (project, step, viewer, outside) => manages(project, viewer) && !!step.assignee && step.assignee !== viewer.name && outside.has(step.assignee);
// Who the record names: an unnamed administrator is "Administrator", as in the history.
const actor = viewer => viewer.name || "Administrator";

function actions(project, step, viewer, outside = new Set()) {
  const manager = manages(project, viewer), mine = (!!viewer.name && step.assignee === viewer.name) || forOther(project, step, viewer, outside), list = [];
  const waiting = blocked(project, step);
  if (manager && step.status !== "Approved") list.push("assign");
  if (mine && !waiting && ["Not started", "Returned"].includes(step.status)) list.push("start");
  if (mine && !waiting && ["In progress", "Returned"].includes(step.status)) list.push("submit");
  if (mine && !waiting && step.status === "In progress") list.push("outside");
  if ((mine || manager) && step.status === "Waiting outside") list.push("back");
  // The approver role of the step approves; without one, the manager. Never the person who submitted or recorded it.
  const approves = step.approver ? viewer.admin || rolesOf(project, viewer.name).includes(step.approver) : manager;
  if ((approves || manager) && step.status === "Submitted" && step.submittedBy !== viewer.name && step.recordedBy !== actor(viewer)) {
    if (approves && !waiting) list.push("approve");
    list.push("return");
  }
  if (manager && step.status === "Approved") list.push("return");
  if (manager && ["Not started", "In progress", "Returned"].includes(step.status)) list.push("hold");
  if (manager && step.status === "On hold") list.push("resume");
  return list;
}

const summary = (project, typeName) => {
  const approved = project.steps.filter(s => s.status === "Approved").length;
  const open = project.steps.filter(s => s.status !== "Approved");
  const stage = Math.min(...open.map(s => s.stage));
  return {
    id: project.id, name: project.name, client: project.client, type: project.type ?? "general", typeName,
    status: open.length ? "Active" : "Completed",
    approved, total: project.steps.length,
    propertyIds: project.propertyIds,
    current: [...new Set(open.filter(s => s.stage === stage).map(s => s.title))],
    overdue: project.steps.filter(overdue).length,
  };
};

export function projectRoutes(app, { store, find, properties, findRequest, accounts = () => [] }) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const tenants = () => tenantsOf(store);
  const mine = () => store.projects().filter(inTenant);
  app.get("/api/tenants", (req, res) => res.json({ items: tenants().map(t => ({ ...t, projects: store.projects().filter(p => (p.tenant ?? defaultTenant.code) === t.code).length })) }));
  // Only the platform administrator adds an organization, which starts empty.
  app.post("/api/tenants", (req, res) => {
    if (!viewerOf(req.body?.as).platform) return fail(res, 403, "Only the platform administrator can add an organization");
    const name = text(req.body?.name, 80);
    if (!name) return fail(res, 400, "Name the organization");
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "org";
    let code = slug;
    for (let n = 2; tenants().some(t => t.code === code); n++) code = `${slug}-${n}`;
    store.saveTenant({ code, name });
    res.status(201).json({ code, name, projects: 0 });
  });
  // Skills, certifications and special features of people: definitions, and what each person holds (entity-attribute-value).
  const defs = () => store.attributeDefs().filter(d => d.tenant === currentTenant());
  const grants = () => store.grants().filter(g => g.tenant === currentTenant());
  // Judged on the day of the work: the due date, or today for a step without one. An expired certificate does not count.
  const match = (project, step, person, held = rolesOf(project, person)) =>
    matchSkills({ person, held, roles: step.roles, requires: step.requires, day: step.dueOn || today(), grants: grants(), definitions: defs() });
  const needs = (x, code) => needsOf(x.requires, x.roles).some(n => n.skill === code);

  // ---- The organization's catalogue: its own roles, what each role must hold, and the tasks steps are chosen from ----
  // The .NET API has the same in Controllers/CatalogueController.cs.
  const entries = kind => store.catalogue().filter(e => e.tenant === currentTenant() && e.kind === kind);
  const roleEntry = name => entries("role").find(e => e.code === name);
  // The pre-defined roles first, then the organization's own by name.
  const rolesNow = () => [...projectRoles, ...entries("role").map(e => e.code).filter(r => !projectRoles.includes(r)).sort()];
  // What a role asks of whoever holds it goes onto every step made for that role; a step may ask for more.
  const withRoleNeeds = (requires, roles) => needsOf([...needsOf(requires, roles), ...roles.flatMap(role => (roleEntry(role)?.needs ?? [])
    .filter(n => !needsOf(requires, roles).some(x => x.role === role && x.skill === n.skill)).map(n => ({ role, skill: n.skill, minimum: n.minimum ?? "" })))], roles);
  const roleNeeds = () => Object.fromEntries(entries("role").filter(e => e.needs?.length).map(e => [e.code, e.needs.map(n => ({ skill: n.skill, minimum: n.minimum ?? "" }))]));
  const roleAsks = skill => entries("role").some(e => (e.needs ?? []).some(n => n.skill === skill));
  const roleNeeded = step => ({ ...step, requires: withRoleNeeds(step.requires, step.roles) });
  const slugOf = (words, fallback) => words.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || fallback;
  const standardTasks = [...new Map(standardTypes.flatMap(t => t.steps).map(d => [d.title, d])).values()]
    .map(d => ({ code: slugOf(d.title, "task"), title: d.title, roles: d.roles, days: d.days ?? 0, valuation: !!d.valuation, shared: !!d.shared, approver: "", checks: checksOf(d), requires: [] }));
  const taskOut = (t, standard) => ({ code: t.code, title: t.title, roles: t.roles, days: t.days ?? 0, valuation: !!t.valuation, shared: !!t.shared, approver: t.approver ?? "", checks: checksOf(t), requires: needsOf(t.requires, t.roles), standard });
  const tasksNow = () => [...standardTasks.map(t => taskOut(t, true)), ...entries("task").sort((a, b) => (a.title < b.title ? -1 : a.title > b.title ? 1 : 0)).map(t => taskOut(t, false))];
  const roleUsed = name => mine().some(p => p.members.some(m => m.role === name) || stepsAndShapes(p).some(x => x.roles.includes(name) || x.approver === name))
    || types().some(t => t.steps.some(d => d.roles.includes(name) || d.approver === name)) || entries("task").some(t => t.roles.includes(name) || t.approver === name);
  const catalogue = () => ({
    roles: rolesNow().map(name => ({ name, description: roleEntry(name)?.description ?? "", standard: projectRoles.includes(name), needs: (roleEntry(name)?.needs ?? []).map(n => ({ skill: n.skill, minimum: n.minimum ?? "" })),
      people: new Set(mine().flatMap(p => p.members.filter(m => m.role === name).map(m => m.name))).size })),
    tasks: tasksNow(),
    skills: defs().sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)).map(d => ({ code: d.code, name: d.name, valueType: d.valueType, choices: d.choices })),
  });
  app.get("/api/catalogue", (req, res) => { if (!needsAdmin(req, res)) res.json(catalogue()); });
  // An administrator adds a role, or says what a role must hold. The pre-defined roles keep their names.
  app.post("/api/catalogue/roles", (req, res) => {
    if (needsAdmin(req, res)) return;
    const name = text(req.body?.name, 60), description = text(req.body?.description, 200), given = Array.isArray(req.body?.needs) ? req.body.needs : [];
    if (!name) return fail(res, 400, "Name the role");
    const known = rolesNow().find(r => r.toLowerCase() === name.toLowerCase());
    if (known && known !== name) return fail(res, 400, "That role is already in the list");
    if (name === "Project manager" && given.length) return fail(res, 400, "The project manager is chosen by an administrator; ask skills of the other roles");
    const { needs: read, error } = readNeeds(given.map(n => ({ role: name, skill: n?.skill, minimum: n?.minimum })), [name], defs());
    if (error) return fail(res, 400, error);
    store.saveCatalogue({ tenant: currentTenant(), kind: "role", code: name, description, needs: read.map(n => ({ skill: n.skill, minimum: n.minimum })) });
    res.status(known ? 200 : 201).json(catalogue());
  });
  app.post("/api/catalogue/roles/:name/remove", (req, res) => {
    if (needsAdmin(req, res)) return;
    const name = req.params.name;
    if (projectRoles.includes(name)) return fail(res, 409, "A pre-defined role cannot be removed");
    if (!roleEntry(name)) return fail(res, 404, "Role not found");
    if (roleUsed(name)) return fail(res, 409, "This role is in use, so it cannot be removed");
    store.removeCatalogue({ tenant: currentTenant(), kind: "role", code: name });
    res.json(catalogue());
  });
  // A task is what a workflow step is chosen from: its name, who can do it, how long it takes and what must be ticked.
  app.post("/api/catalogue/tasks", (req, res) => {
    if (needsAdmin(req, res)) return;
    const given = text(req.body?.code), title = text(req.body?.title, 100), existing = given ? entries("task").find(t => t.code === given) : null;
    if (given && standardTasks.some(t => t.code === given)) return fail(res, 409, "A pre-defined task cannot be changed. Add a task of your own");
    if (given && !existing) return fail(res, 404, "Task not found");
    if (!title) return fail(res, 400, "Name the task");
    if (tasksNow().some(t => t.code !== given && t.title.toLowerCase() === title.toLowerCase())) return fail(res, 400, "That task is already in the list");
    const roles = [...new Set(Array.isArray(req.body?.roles) ? req.body.roles : [])].filter(r => rolesNow().includes(r) && r !== "Project manager");
    if (!roles.length) return fail(res, 400, "Choose who can do this step");
    const days = readDays(req.body?.days);
    if (days === null) return fail(res, 400, "Enter the working days from 0 to 250");
    const { approver, error: whoError } = readApprover(req.body?.approver, rolesNow()), { checks, error: checkError } = readChecks(req.body?.checks);
    if (whoError || checkError) return fail(res, 400, whoError || checkError);
    const { needs: requires, error } = readNeeds(req.body?.requires, roles, defs());
    if (error) return fail(res, 400, error);
    let code = given;
    if (!code) { const slug = slugOf(title, "task"); code = slug; for (let n = 2; tasksNow().some(t => t.code === code); n++) code = `${slug}-${n}`; }
    const valuation = req.body?.valuation === true;
    store.saveCatalogue({ tenant: currentTenant(), kind: "task", code, title, roles, days, valuation, shared: req.body?.shared === true && !valuation, approver, checks, requires });
    res.status(given ? 200 : 201).json(catalogue());
  });
  app.post("/api/catalogue/tasks/:code/remove", (req, res) => {
    if (needsAdmin(req, res)) return;
    if (standardTasks.some(t => t.code === req.params.code)) return fail(res, 409, "A pre-defined task cannot be removed");
    if (!entries("task").some(t => t.code === req.params.code)) return fail(res, 404, "Task not found");
    store.removeCatalogue({ tenant: currentTenant(), kind: "task", code: req.params.code });
    res.json(catalogue());
  });
  const needLabel = n => `${nameOfDef(n.skill)}${n.minimum ? ` (at least ${n.minimum})` : ""}`;
  const stepsAndShapes = p => [...(p.shape ?? []), ...p.steps];
  const nameOfDef = code => defs().find(d => d.code === code)?.name ?? code;
  const attributeKinds = ["skill", "certification", "experience", "feature"], valueTypes = ["flag", "number", "text", "date", "choice"];
  const grantOut = g => ({ id: g.id, definition: g.definition, name: nameOfDef(g.definition), kind: defs().find(d => d.code === g.definition)?.kind ?? "", value: g.value, validFrom: g.validFrom, validTo: g.validTo, reference: g.reference, expired: !holds(g, today()) });
  const needsAdmin = (req, res) => !viewerOf(req.body?.as ?? req.query.as).admin && (fail(res, 403, "Only an administrator can do this"), true);
  // A person's roles, the steps they have open, and the approved ones they did: their experience here.
  const workOf = person => {
    const steps = mine().flatMap(p => p.steps), done = new Map();
    for (const s of steps) if (s.status === "Approved" && s.submittedBy === person) done.set(s.title, (done.get(s.title) ?? 0) + 1);
    return {
      roles: mine().flatMap(p => rolesOf(p, person).map(role => ({ projectId: p.id, project: p.name, role }))),
      open: steps.filter(s => s.assignee === person && s.status !== "Approved").length,
      done: [...done].map(([title, count]) => ({ title, count })).sort((a, b) => b.count - a.count || (a.title < b.title ? -1 : 1)),
    };
  };
  app.get("/api/attributes", (req, res) => {
    if (needsAdmin(req, res)) return;
    const used = code => grants().filter(g => g.definition === code).length + types().filter(t => t.steps.some(x => needs(x, code))).length + mine().filter(p => stepsAndShapes(p).some(x => needs(x, code))).length;
    const people = [...new Set([...grants().map(g => g.person), ...mine().flatMap(p => p.members.map(m => m.name)), ...outsiders().map(x => x.name)])].sort();
    const outside = name => outsiders().find(x => x.name === name && !x.account);
    res.json({
      definitions: defs().map(d => ({ code: d.code, name: d.name, kind: d.kind, valueType: d.valueType, choices: d.choices, hasExpiry: d.hasExpiry, inUse: used(d.code) })),
      people: people.map(person => ({ person, account: "", active: outside(person)?.active ?? true, outside: outside(person) ? outsideOut(outside(person), true) : null, ...workOf(person), grants: grants().filter(g => g.person === person).map(grantOut) })),
      kinds: attributeKinds, valueTypes,
    });
  });
  app.post("/api/attributes", (req, res) => {
    if (needsAdmin(req, res)) return;
    const name = text(req.body?.name, 80), kind = req.body?.kind, valueType = req.body?.valueType ?? "flag", given = text(req.body?.code);
    if (!name) return fail(res, 400, "Name the skill or certificate");
    if (!attributeKinds.includes(kind)) return fail(res, 400, "Choose skill, certification, experience or feature");
    if (!valueTypes.includes(valueType)) return fail(res, 400, "Choose how it is recorded");
    const choices = valueType === "choice" ? [...new Set((Array.isArray(req.body?.choices) ? req.body.choices : []).map(c => text(c, 60)).filter(Boolean))].slice(0, 30) : [];
    if (valueType === "choice" && choices.length < 2) return fail(res, 400, "Give at least two choices");
    if (given && !defs().some(d => d.code === given)) return fail(res, 404, "Skill or certificate not found");
    let code = given;
    if (!code) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "attribute";
      code = slug;
      for (let n = 2; store.attributeDefs().some(d => d.code === code); n++) code = `${slug}-${n}`;
    }
    const before = defs().find(d => d.code === given), held = grants().filter(g => g.definition === given);
    const asked = before && ([...types().flatMap(t => t.steps), ...mine().flatMap(stepsAndShapes), ...entries("task")].some(x => needs(x, given)) || roleAsks(given));
    if (before && (held.length || asked)) {
      // What is already recorded or asked for must keep its meaning.
      if (before.valueType !== valueType) return fail(res, 409, "This is in use, so how it is recorded cannot change");
      if (JSON.stringify(choices.filter(c => before.choices.includes(c))) !== JSON.stringify(before.choices)) return fail(res, 409, "Choices in use cannot be removed or put in another order");
      if (req.body?.hasExpiry === true && held.some(g => !g.validTo)) return fail(res, 409, "Some people hold this without an expiry date");
    }
    const saved = { code, tenant: currentTenant(), name, kind, valueType, choices, hasExpiry: req.body?.hasExpiry === true };
    store.saveAttributeDef(saved);
    res.status(given ? 200 : 201).json({ code, name, kind, valueType, choices, hasExpiry: saved.hasExpiry });
  });
  app.post("/api/attributes/people", (req, res) => {
    if (needsAdmin(req, res)) return;
    const person = text(req.body?.person, 100), d = defs().find(x => x.code === req.body?.definition);
    if (!person) return fail(res, 400, "Name the person");
    if (refused(person, false)) return fail(res, 400, refused(person, false));
    if (!d) return fail(res, 404, "Skill or certificate not found");
    const value = text(req.body?.value, 200), validFrom = text(req.body?.validFrom, 10), validTo = text(req.body?.validTo, 10);
    if (d.valueType === "number" && (value === "" || !Number.isFinite(Number(value)))) return fail(res, 400, "Enter a number");
    if (d.valueType === "date" && !realDate(value)) return fail(res, 400, "Enter a real date");
    if (d.valueType === "choice" && !d.choices.includes(value)) return fail(res, 400, "Choose one of the listed values");
    if (d.valueType === "text" && !value) return fail(res, 400, "Enter a value");
    if (d.valueType === "flag" && value && value !== "yes") return fail(res, 400, "A flag is recorded as yes, or left empty");
    if ((validFrom && !realDate(validFrom)) || (validTo && !realDate(validTo))) return fail(res, 400, "Enter real dates");
    if (d.hasExpiry && !validTo) return fail(res, 400, "Enter the date it expires");
    if (validFrom && validTo && validFrom > validTo) return fail(res, 400, "The start is after the expiry");
    const grant = { tenant: currentTenant(), person, definition: d.code, value: d.valueType === "flag" ? "yes" : value, validFrom, validTo, reference: text(req.body?.reference, 200) };
    grant.id = store.saveGrant(grant);
    res.status(201).json(grantOut(grant));
  });
  app.post("/api/attributes/people/:id/remove", (req, res) => {
    if (needsAdmin(req, res)) return;
    const found = grants().find(g => String(g.id) === req.params.id);
    if (!found) return fail(res, 404, "Not found");
    // The record is the proof that an assignment was allowed, so it stays while a step relies on it.
    if (mine().some(p => p.steps.some(s => (s.matches ?? []).some(m => m.grant === found.id)))) return fail(res, 409, "A step relies on this, so it cannot be removed");
    store.removeGrant(found.id);
    res.json({ id: found.id });
  });
  app.post("/api/attributes/:code/remove", (req, res) => {
    if (needsAdmin(req, res)) return;
    const d = defs().find(x => x.code === req.params.code);
    if (!d) return fail(res, 404, "Skill or certificate not found");
    if (grants().some(g => g.definition === d.code)) return fail(res, 409, "People hold this, so it cannot be removed");
    if (types().some(t => t.steps.some(x => needs(x, d.code))) || mine().some(p => stepsAndShapes(p).some(x => needs(x, d.code)))) return fail(res, 409, "A project type or project needs this, so it cannot be removed");
    if (roleAsks(d.code) || entries("task").some(x => needs(x, d.code))) return fail(res, 409, "A role or a task needs this, so it cannot be removed");
    store.removeAttributeDef(d.code);
    res.json({ code: d.code });
  });
  // People without an account, kept by an administrator. Names are unique, as account names are.
  const outsiders = () => store.people().filter(x => x.tenant === currentTenant());
  // The mock has no sign-in. Its accounts are the sample ones, and people added here who are marked as signing in.
  const offline = () => new Set(outsiders().filter(x => !x.account).map(x => x.name));
  const directory = () => [...accounts().map(name => ({ name, account: true, active: true })), ...outsiders().map(x => ({ name: x.name, account: !!x.account, active: x.active }))];
  const signsIn = () => directory().filter(x => x.account && x.active).map(x => x.name).sort();
  // Why a name cannot be put on a team, or empty. The .NET API has the same in ProjectsController.Refused.
  const refused = (name, manager) => {
    const known = directory().find(x => x.name === name);
    if (known && !known.account) return manager ? "The project manager needs an account" : known.active ? "" : "Choose a person from the list";
    return known ? "" : manager ? "Choose a person who has an account" : "Choose a person from the list";
  };
  // For each role, who of the organization holds what the open steps of that role need, and what the others miss.
  const fit = project => Object.fromEntries(rolesNow().filter(r => r !== "Project manager").map(role => {
    const steps = project.steps.filter(s => s.status !== "Approved" && s.roles.includes(role));
    return [role, directory().filter(x => x.active).sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0)).map(x => ({ name: x.name, missing: [...new Set(steps.flatMap(s =>
      matchSkills({ person: x.name, held: [role], roles: [role], requires: s.requires, day: s.dueOn || today(), grants: grants(), definitions: defs() })?.missing.map(needLabel) ?? []))] }))];
  }));
  const outsideOut = (x, contact) => ({ name: x.name, ...(contact ? { id: x.id, email: x.email, phone: x.phone, organization: x.organization, active: x.active } : {}) });
  const readPerson = body => {
    const email = text(body?.email, 150), phone = text(body?.phone, 20);
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return { error: "Enter a valid email address" };
    if (phone && !/^\+?[0-9 ]{6,20}$/.test(phone)) return { error: "Enter a phone number of digits" };
    return { email, phone, organization: text(body?.organization, 150) };
  };
  app.post("/api/people", (req, res) => {
    if (needsAdmin(req, res)) return;
    const name = text(req.body?.name, 100), contact = readPerson(req.body);
    if (!name) return fail(res, 400, "Enter the person's name");
    if (contact.error) return fail(res, 400, contact.error);
    if (directory().some(x => x.name.toLowerCase() === name.toLowerCase())) return fail(res, 400, "That name is already used");
    // Only in the mock: marks someone who would sign in, as an account does in the .NET API.
    const person = { tenant: currentTenant(), name, ...contact, active: true, ...(req.body?.account === true ? { account: true } : {}) };
    person.id = store.savePerson(person);
    res.status(201).json(outsideOut(person, true));
  });
  app.post("/api/people/:id", (req, res) => {
    if (needsAdmin(req, res)) return;
    const found = outsiders().find(x => String(x.id) === req.params.id), contact = readPerson(req.body);
    if (!found) return fail(res, 404, "Person not found");
    if (contact.error) return fail(res, 400, contact.error);
    const person = { ...found, ...contact, active: req.body?.active !== false };
    store.savePerson(person);
    res.json(outsideOut(person, true));
  });
  const get = id => mine().find(p => p.id === id);
  const kindOf = id => String(find(id)?.type ?? "").split("·")[0].trim().toLowerCase();
  // The pre-defined types are fixed. An administrator adds custom types, alone or based on any other type.
  const types = () => [...standardTypes, ...store.projectTypes().filter(t => !standardTypes.some(x => x.code === t.code) && (t.tenant ?? defaultTenant.code) === currentTenant())];
  const projectType = code => types().find(t => t.code === code);
  const typeName = project => projectType(project.type ?? "general")?.name ?? "General";
  const sum = project => summary(project, typeName(project));
  const defOut = d => ({ title: d.title, roles: d.roles, stage: d.stage, scope: d.scope, valuation: !!d.valuation, shared: !!d.shared, kinds: d.kinds ?? [], requires: needsOf(d.requires, d.roles), days: d.days ?? 0, approver: d.approver ?? "", checks: checksOf(d) });
  const typeOut = (t, projects) => ({
    code: t.code, name: t.name, description: t.description, steps: t.steps.map(defOut),
    builtin: standardTypes.some(x => x.code === t.code), basedOn: t.basedOn ?? "", basedOnName: projectType(t.basedOn ?? "")?.name ?? "",
    inUse: projects.filter(p => (p.type ?? "general") === t.code).length,
  });
  // There is no sign-in here: with nobody chosen the caller is the administrator, otherwise the chosen person.
  // Two kinds of administrator. The organization administrator (nobody chosen) runs one organization: its projects, project types,
  // skills and people. The platform administrator also adds organizations, and can act as the administrator of any. See viewerOf.
  const visible = (project, viewer) => !viewer.name || rolesOf(project, viewer.name).length > 0;
  const save = (project, actor, step, action, detail = "") => {
    setDates(project);
    store.saveProject(project, { projectId: project.id, at: new Date().toISOString(), actor: actor || "Administrator", step, action, detail });
  };

  // A step with a number of days gets its dates when it can begin. `dated` says who set them: "auto", "person", or "clash"
  // when its person is not free or not fit then, which leaves the dates to the manager. Dates set by a person are never changed.
  const holidays = () => store.holidays().filter(h => h.tenant === currentTenant());
  const setDates = project => {
    const off = holidays().map(h => h.day);
    // An earlier step was opened again: the dates come back when this one can begin.
    for (const s of project.steps) if (s.dated === "auto" && s.status === "Not started" && blocked(project, s)) Object.assign(s, { startOn: "", dueOn: "", dated: "" });
    for (const s of ordered(project.steps)) {
      if (!s.days || s.dated || s.dueOn || ["Approved", "On hold"].includes(s.status) || blocked(project, s)) continue;
      const dates = workDates(today(), s.days, off), m = s.assignee ? match(project, { ...s, ...dates }, s.assignee) : null;
      if (s.assignee && (!m || m.missing.length || clashFor(project, s, s.assignee, dates.startOn, dates.dueOn))) { s.dated = "clash"; continue; }
      Object.assign(s, dates, { dated: "auto" }, m ? { matches: m.found } : {});
    }
  };

  // The first unfinished step of another piece of work that holds this person on any of these days (whole days, both ends count).
  // Steps of the same project that concern the same property, or the whole project, are related and may share days.
  const clashFor = (project, step, assignee, from, to) => {
    let found = null;
    // This project as it is now, which may not be saved yet.
    for (const other of mine().map(p => (p.id === project.id ? project : p))) for (const s of other.steps) {
      if (s === step || s.key === step.key && other.id === project.id) continue;
      // Waiting for an outside office does not keep the person busy.
      if (s.assignee !== assignee || ["Approved", "Waiting outside"].includes(s.status) || !s.dueOn) continue;
      if (other.id === project.id && (!s.propertyId || !step.propertyId || s.propertyId === step.propertyId)) continue;
      if ((s.startOn || s.dueOn) <= to && s.dueOn >= from && (!found || s.dueOn < found.step.dueOn)) found = { project: other, step: s };
    }
    return found;
  };
  const clashMessage = ({ project, step }, assignee, viewer) => {
    const when = `${step.startOn || step.dueOn} – ${step.dueOn}`;
    if (!visible(project, viewer)) return `${assignee} is already booked on other work in that period (${when})`;
    const place = step.propertyId ? ` for ${find(step.propertyId)?.name ?? step.propertyId}` : "";
    return `${assignee} is already on "${step.title}"${place} in ${project.name} (${when}), which overlaps`;
  };

  // A step may be changed or removed only while nothing has happened on it.
  const untouched = (project, step) => step.status === "Not started" && !store.files(project.id).some(f => f.step === step.key);

  // Who on the team can be given the step, and what the others with one of its roles are missing.
  const candidates = (project, step) => {
    const all = [...new Set(project.members.map(m => m.name))].map(name => ({ name, m: match(project, step, name) })).filter(x => x.m);
    return {
      eligible: all.filter(x => !x.m.missing.length).map(x => x.name),
      lacking: all.filter(x => x.m.missing.length).map(x => ({ name: x.name, role: x.m.role, missing: x.m.missing.map(needLabel) })),
    };
  };

  const view = (project, viewer) => ({
    ...sum(project), description: project.description, requestId: project.requestId ?? "",
    canManage: manages(project, viewer),
    roles: rolesNow(),
    members: project.members,
    // Team members without an account; their contact details only for those who manage the project.
    outside: outsiders().filter(x => !x.account && project.members.some(m => m.name === x.name)).map(x => outsideOut(x, manages(project, viewer))),
    people: manages(project, viewer) ? directory().filter(x => x.active).map(x => x.name).sort() : [],
    fit: manages(project, viewer) ? fit(project) : {},
    tasks: manages(project, viewer) ? tasksNow() : [], roleNeeds: manages(project, viewer) ? roleNeeds() : {},
    properties: project.propertyIds.map(find).filter(Boolean).map(p => ({ id: p.id, name: p.name, address: p.address, owner: p.owner, survey: p.survey, area: p.area })),
    loans: seesLoans(project, viewer) ? project.loans ?? [] : [],
    seesLoans: seesLoans(project, viewer), keepsLoans: keepsLoans(project, viewer), appoints: viewer.admin,
    choices: properties().map(p => ({ id: p.id, name: p.name })),
    skills: manages(project, viewer) ? defs().map(d => ({ code: d.code, name: d.name, valueType: d.valueType, choices: d.choices })) : [],
    progress: [...project.propertyIds.map(find).filter(Boolean).map(p => ({ propertyId: p.id, name: p.name })), { propertyId: "", name: "Whole project" }]
      .map(g => ({ ...g, approved: project.steps.filter(s => (s.propertyId ?? "") === g.propertyId && s.status === "Approved").length, total: project.steps.filter(s => (s.propertyId ?? "") === g.propertyId).length }))
      .filter(g => g.total > 0),
    steps: ordered(project.steps).map(s => {
      const read = canRead(project, s, viewer);
      return {
        key: s.key, title: s.title, roles: s.roles, stage: s.stage, valuation: s.valuation, shared: s.shared, propertyId: s.propertyId ?? "",
        editable: manages(project, viewer) && untouched(project, s),
        requires: needsOf(s.requires, s.roles).map(n => ({ ...n, name: nameOfDef(n.skill) })),
        ...candidates(project, s),
        // What was relied on when the person was assigned. It is about the person, so only the manager sees it.
        matches: !manages(project, viewer) ? [] : (s.matches ?? []).map(m => {
          const g = grants().find(x => x.id === m.grant);
          return { role: m.role, skill: m.skill, name: nameOfDef(m.skill), person: m.person, value: g?.value ?? "", reference: g?.reference ?? "", validTo: g?.validTo ?? "", day: m.day };
        }),
        assignee: s.assignee, startOn: s.startOn ?? "", dueOn: s.dueOn, days: s.days ?? 0, dated: s.dated ?? "", status: s.status,
        note: read ? s.note : "", value: read ? s.value : "", hidden: !read && (!!s.note || !!s.value),
        details: read ? s.details ?? null : null, location: read ? s.location ?? "" : "", submittedBy: read ? s.submittedBy : "", recordedBy: read ? s.recordedBy ?? "" : "",
        onBehalf: s.status !== "Approved" && forOther(project, s, viewer, offline()),
        approver: s.approver ?? "", checks: (s.checks ?? []).map(c => ({ text: c.text, required: c.required, doneBy: c.doneBy, doneOn: c.doneOn })), outside: s.outside ?? null, officeLate: officeLate(s, today()),
        lateDays: s.status === "Approved" ? 0 : daysLate(s),
        waiting: s.status !== "Approved" && blocked(project, s), overdue: overdue(s),
        actions: actions(project, s, viewer, offline()),
        canUpload: canUpload(project, s, viewer),
        files: store.files(project.id)
          .filter(f => f.step === s.key && !f.withdrawn && (read || f.uploadedBy === viewer.name))
          .map(f => ({ id: f.id, fileName: f.fileName, size: f.size, uploadedBy: f.uploadedBy, uploadedAt: f.uploadedAt, canWithdraw: manages(project, viewer) || f.uploadedBy === viewer.name })),
      };
    }),
    history: store.projectLog(project.id).map(h => {
      const step = project.steps.find(s => s.key === h.step);
      const closed = (step && !canRead(project, step, viewer)) || (h.step === "loans" && !seesLoans(project, viewer));
      return { at: h.at, actor: h.actor, action: h.action, step: step?.title ?? "", propertyId: step?.propertyId ?? "", detail: closed ? "" : h.detail };
    }).reverse(),
    persistent: store.persistent,
  });

  // The land a project was made from: a project and its land are one record, shown under one header.
  const opportunityOf = id => { const o = (store.opportunities?.() ?? []).filter(inTenant).find(x => x.projectId === id); return o ? { id: o.id, name: o.name } : null; };
  app.get("/api/projects", (req, res) => {
    const viewer = viewerOf(req.query.as);
    const all = mine(), visibleOnes = all.filter(p => visible(p, viewer));
    const work = visibleOnes.flatMap(p => p.steps.flatMap(s => {
      const can = actions(p, s, viewer, offline());
      const todo = can.includes("approve") ? "Approve" : can.includes("submit") || can.includes("start") ? "Do" : "";
      return todo ? [{ projectId: p.id, project: p.name, step: s.title, propertyId: s.propertyId ?? "", property: find(s.propertyId ?? "")?.name ?? "", status: s.status, dueOn: s.dueOn, overdue: overdue(s), todo }] : [];
    }));
    res.json({
      items: visibleOnes.map(p => ({ ...sum(p), canManage: manages(p, viewer), opportunity: opportunityOf(p.id) })), work, canCreate: viewer.admin, roles: rolesNow(),
      types: types().map(t => typeOut(t, all)),
      people: signsIn(),
      choices: properties().map(p => ({ id: p.id, name: p.name })),
      persistent: store.persistent,
    });
  });

  // Making a project: the route below, and a land opportunity approved for pursuit (server/opportunityRoutes.js).
  const createProject = input => {
    const req = { body: input }, res = null, fail = (_, code, error) => ({ code, error });
    if (!viewerOf(req.body?.as).admin) return fail(res, 403, "Only an administrator can create a project");
    const name = text(req.body?.name, 150), manager = text(req.body?.manager, 100);
    if (!name) return fail(res, 400, "Name the project");
    if (!manager) return fail(res, 400, "Name the project manager");
    if (refused(manager, true)) return fail(res, 400, refused(manager, true));
    const propertyIds = [...new Set(Array.isArray(req.body?.propertyIds) ? req.body.propertyIds : [])];
    if (!propertyIds.every(id => find(id))) return fail(res, 400, "Choose registered properties");
    // The steps of an earlier project can be used again; its people, results and documents are not copied.
    const copyFrom = text(req.body?.copyFrom), source = copyFrom ? get(copyFrom) : null;
    if (copyFrom && !source) return fail(res, 400, "Choose a project to copy the steps from");
    const type = source ? source.type ?? "general" : text(req.body?.type) || "general";
    if (!projectType(type)) return fail(res, 400, "Choose a project type");
    // A request starts one project, and that project is about its property.
    const requestId = text(req.body?.requestId), request = requestId ? findRequest(requestId) : null;
    if (requestId && (!request || ["Completed", "Declined"].includes(request.status) || mine().some(p => p.requestId === requestId))) return fail(res, 400, "Choose a request that is still open");
    if (request && !propertyIds.includes(request.propertyId)) return fail(res, 400, "The project must include the property of the request");
    const next = Math.max(0, ...store.projects().map(p => Number(p.id.slice(4)))) + 1;
    const project = {
      id: `PRJ-${String(next).padStart(4, "0")}`, name, client: text(req.body?.client, 150), description: text(req.body?.description, 1000),
      tenant: currentTenant(), type, requestId, propertyIds, members: [{ name: manager, role: "Project manager" }],
    };
    // What a new property of this project gets, kept with the project so later changes to the type do not alter it.
    const wholeProject = source ? definitionsOf(source.steps).filter(d => d.scope === "project") : projectType(type).steps.filter(d => d.scope === "project");
    project.shape = (source ? source.shape ?? definitionsOf(source.steps).filter(d => d.scope === "property") : projectType(type).steps.filter(d => d.scope === "property"))
      .map(d => ({ ...defOut(d), scope: "property" }));
    project.steps = stepsFor([...project.shape, ...wholeProject].sort((a, b) => a.stage - b.stage), propertyIds, kindOf).map(roleNeeded);
    if (project.steps.length > MAX_STEPS) return fail(res, 409, `A project can have ${MAX_STEPS} steps`);
    save(project, "", "", "Project created", [name, manager, requestId].filter(Boolean).join(" · "));
    return { code: 201, project, view: view(project, viewerOf("")) };
  };
  app.post("/api/projects", (req, res) => {
    const out = createProject(req.body ?? {});
    return out.error ? fail(res, out.code, out.error) : res.status(201).json(out.view);
  });

  // Days without work, besides Sundays and the national holidays. Dates already set do not move.
  app.get("/api/holidays", (req, res) => res.json({ items: holidays().map(({ day, name }) => ({ day, name })).sort((a, b) => (a.day < b.day ? -1 : 1)), national: nationalHolidays, canEdit: viewerOf(req.query.as).admin }));
  app.post("/api/holidays", (req, res) => {
    if (needsAdmin(req, res)) return;
    const day = text(req.body?.day, 10), name = text(req.body?.name, 80);
    if (!realDate(day)) return fail(res, 400, "Enter a real date");
    if (!name) return fail(res, 400, "Name the holiday");
    if (isOff(day, holidays().map(h => h.day))) return fail(res, 409, "This day is off already");
    store.saveHoliday({ tenant: currentTenant(), day, name });
    res.status(201).json({ day, name });
  });
  app.post("/api/holidays/:day/remove", (req, res) => {
    if (needsAdmin(req, res)) return;
    const found = holidays().find(h => h.day === req.params.day);
    if (!found) return fail(res, 404, "Holiday not found");
    store.removeHoliday(found);
    res.json({ day: found.day });
  });

  // Reminders: what wants this person's attention now. They come from the steps, so one disappears when the thing is done.
  app.get("/api/notices", (req, res) => {
    const viewer = viewerOf(req.query.as), now = today();
    const items = mine().filter(p => visible(p, viewer)).flatMap(p => ordered(p.steps).filter(s => s.status !== "Approved").flatMap(s => {
      const own = (!!viewer.name && s.assignee === viewer.name) || forOther(p, s, viewer, offline()), manager = manages(p, viewer), waiting = blocked(p, s), working = own && s.status !== "Submitted";
      const m = manager && s.assignee ? match(p, s, s.assignee) : null;
      const is = {
        "Waiting for your approval": actions(p, s, viewer, offline()).includes("approve"), Overdue: overdue(s) && (manager || working), "Returned to you": own && s.status === "Returned", "The office is late": (manager || own) && officeLate(s, now),
        "The person no longer holds what is needed": manager && !!s.assignee && (!m || m.missing.length > 0), "Due soon": working && !waiting && isSoon(s.dueOn, now),
        "Nobody is assigned": manager && !s.assignee && !waiting && s.status !== "On hold", "No due date: the person has other work then": manager && s.dated === "clash",
        "Ready to start": own && !waiting && s.status === "Not started",
      };
      const kind = noticeKinds.find(k => is[k]);
      return kind ? [{ kind, projectId: p.id, project: p.name, key: s.key, step: s.title, propertyId: s.propertyId ?? "", property: find(s.propertyId ?? "")?.name ?? "", assignee: s.assignee, dueOn: s.dueOn, overdue: overdue(s) }] : [];
    }));
    const rank = x => noticeKinds.indexOf(x.kind), due = x => x.dueOn || "9999";
    res.json({ items: items.sort((a, b) => rank(a) - rank(b) || (due(a) < due(b) ? -1 : due(a) > due(b) ? 1 : 0)) });
  });

  // The project types and the steps each one starts with.
  app.get("/api/project-types", (req, res) => {
    const all = mine();
    res.json({
      items: types().map(t => typeOut(t, all)), roles: rolesNow().filter(r => r !== "Project manager"), tasks: tasksNow(), roleNeeds: roleNeeds(),
      kinds: [...new Set(properties().map(p => String(p.type ?? "").split("·")[0].trim()).filter(Boolean))].sort(),
    });
  });

  // An administrator adds a custom type, from nothing or based on any other type, or changes a custom type.
  // The pre-defined types cannot be changed. Projects already made keep the steps they have.
  app.post("/api/project-types", (req, res) => {
    if (!viewerOf(req.body?.as).admin) return fail(res, 403, "Only an administrator can do this");
    const name = text(req.body?.name, 80), description = text(req.body?.description, 300), given = text(req.body?.code), basedOn = text(req.body?.basedOn);
    if (!name) return fail(res, 400, "Name the project type");
    const existing = given ? projectType(given) : null;
    if (given && !existing) return fail(res, 404, "Project type not found");
    if (existing && standardTypes.some(x => x.code === existing.code)) return fail(res, 409, "A pre-defined type cannot be changed. Make a custom type based on it");
    const base = existing ? existing.basedOn ?? "" : basedOn;
    if (base && !projectType(base)) return fail(res, 400, "Choose a type to base this on");
    // With no steps given, a type based on another starts with that type's steps.
    const raw = Array.isArray(req.body?.steps) && req.body.steps.length ? req.body.steps : !existing && base ? projectType(base).steps : [];
    if (!raw.length) return fail(res, 400, "A project type needs at least one step");
    if (raw.length > 30) return fail(res, 400, "A project type can have 30 steps");
    const steps = [];
    for (const d of raw) {
      const title = text(d?.title, 100), stage = Number(d?.stage), scope = d?.scope === "project" ? "project" : "property";
      const roles = [...new Set(Array.isArray(d?.roles) ? d.roles : [])].filter(r => rolesNow().includes(r) && r !== "Project manager");
      if (!title) return fail(res, 400, "Name every step");
      if (!roles.length) return fail(res, 400, "Choose who can do each step");
      if (!Number.isInteger(stage) || stage < 1 || stage > 20) return fail(res, 400, "Enter a stage from 1 to 20");
      const days = readDays(d?.days);
      if (days === null) return fail(res, 400, "Enter the working days from 0 to 250");
      const { approver, error: whoError } = readApprover(d?.approver, rolesNow()), { checks, error: checkError } = readChecks(d?.checks);
      if (whoError || checkError) return fail(res, 400, whoError || checkError);
      const kinds = [...new Set((Array.isArray(d?.kinds) ? d.kinds : []).map(k => text(k, 40).toLowerCase()).filter(Boolean))].slice(0, 10);
      const valuation = d?.valuation === true;
      const { needs: requires, error } = readNeeds(d?.requires, roles, defs());
      if (error) return fail(res, 400, error);
      steps.push({ title, roles, stage, scope, days, approver, checks, valuation, shared: d?.shared === true && !valuation, ...(scope === "property" && kinds.length ? { kinds } : {}), ...(requires.length ? { requires } : {}) });
    }
    let code = given;
    if (!code) {
      const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "type";
      code = slug;
      for (let n = 2; store.projectTypes().some(x => x.code === code) || standardTypes.some(x => x.code === code); n++) code = `${slug}-${n}`;
    }
    store.saveProjectType({ code, tenant: currentTenant(), name, description, basedOn: base, steps: steps.sort((a, b) => a.stage - b.stage) });
    res.status(given ? 200 : 201).json(typeOut(projectType(code), mine()));
  });

  // A custom type is removed if no project uses it.
  app.post("/api/project-types/:code/remove", (req, res) => {
    if (!viewerOf(req.body?.as).admin) return fail(res, 403, "Only an administrator can do this");
    const t = projectType(req.params.code);
    if (!t) return fail(res, 404, "Project type not found");
    if (standardTypes.some(x => x.code === t.code)) return fail(res, 409, "A pre-defined type cannot be removed");
    if (mine().some(p => (p.type ?? "general") === t.code)) return fail(res, 409, "Projects use this type, so it cannot be removed");
    if (types().some(x => x.basedOn === t.code)) return fail(res, 409, "Another type is based on this one, so it cannot be removed");
    store.removeProjectType(t.code);
    res.json({ code: t.code });
  });

  app.get("/api/projects/:projectId", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.query.as);
    if (!project || !visible(project, viewer)) return fail(res, 404, "Project not found");
    res.json({ ...view(project, viewer), opportunity: opportunityOf(project.id) });
  });

  // The certificates of a project are read by the .NET server only; here the page is there and empty.
  app.get("/api/projects/:projectId/certificates", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.query.as);
    if (!project || !visible(project, viewer)) return fail(res, 404, "Project not found");
    res.json({ mayUpload: false, mayRegister: false, files: [], facts: [], coverage: [], found: [] });
  });

  app.get("/api/projects/:projectId/certificates/history", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.query.as);
    if (!project || !visible(project, viewer)) return fail(res, 404, "Project not found");
    res.json({ certificates: 0, items: [] });
  });
  app.get("/api/projects/:projectId/certificates/people", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.query.as);
    if (!project || !visible(project, viewer)) return fail(res, 404, "Project not found");
    res.json({ sources: 0, at: "", view: { total: 0, transactions: 0, items: [], deeds: [], groups: [] } });
  });

  // Name, description and the properties under the project.
  app.post("/api/projects/:projectId/properties", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.body?.as);
    if (!project || !visible(project, viewer)) return fail(res, 404, "Project not found");
    if (!manages(project, viewer)) return fail(res, 403, "Only the project manager can do this");
    const propertyId = text(req.body?.propertyId), remove = req.body?.remove === true;
    if (!find(propertyId)) return fail(res, 400, "Choose registered properties");
    if (!remove && project.propertyIds.includes(propertyId)) return fail(res, 409, "This property is already in the project");
    if (remove) {
      // A property whose work has begun stays, so its history is never cut off from the project.
      const own = project.steps.filter(s => s.propertyId === propertyId);
      if (own.some(s => !untouched(project, s))) return fail(res, 409, "Work has begun on this property, so it cannot be removed");
      project.steps = project.steps.filter(s => s.propertyId !== propertyId);
      project.propertyIds = project.propertyIds.filter(id => id !== propertyId);
    } else {
      // The new property gets the project's property steps, as they stand now.
      const shape = project.shape ?? (definitionsOf(project.steps.filter(s => s.propertyId)).length
        ? definitionsOf(project.steps.filter(s => s.propertyId)) : (projectType(project.type ?? "general")?.steps ?? []).filter(d => d.scope === "property"));
      project.steps.push(...stepsFor(shape.filter(d => d.scope === "property"), [propertyId], kindOf).map(roleNeeded));
      if (project.steps.length > MAX_STEPS) return fail(res, 409, `A project can have ${MAX_STEPS} steps`);
      project.propertyIds = [...project.propertyIds, propertyId];
    }
    save(project, viewer.name, "", remove ? "Property removed" : "Property added", `${propertyId} · ${find(propertyId).name}`);
    res.json(view(project, viewer));
  });

  app.post("/api/projects/:projectId/members", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.body?.as);
    if (!project || !visible(project, viewer)) return fail(res, 404, "Project not found");
    if (!manages(project, viewer)) return fail(res, 403, "Only the project manager can do this");
    const name = text(req.body?.name, 100), role = text(req.body?.role), remove = req.body?.remove === true;
    if (!name) return fail(res, 400, "Enter the person's name");
    if (!rolesNow().includes(role)) return fail(res, 400, "Choose a role");
    if (role === "Project manager" && !viewer.admin) return fail(res, 403, "Only an administrator appoints or removes a project manager");
    // The two valuations are independent only if two people do them.
    const other = { "Property valuer": "Bank valuer", "Bank valuer": "Property valuer" }[role];
    if (!remove && other && rolesOf(project, name).includes(other))
      return fail(res, 409, "One person cannot be both the property valuer and the bank valuer");
    const has = project.members.some(m => m.name === name && m.role === role);
    if (remove) {
      if (!has) return fail(res, 404, "This person does not have that role");
      if (role === "Project manager" && project.members.filter(m => m.role === role).length === 1) return fail(res, 409, "A project needs a manager");
      const left = rolesOf(project, name).filter(r => r !== role);
      // With the roles that are left, they must still be able to do every open step they were given.
      const open = project.steps.filter(s => s.assignee === name && s.status !== "Approved").map(s => [s, match(project, s, name, left)]);
      if (open.some(([, m]) => !m || m.missing.length)) return fail(res, 409, "Give their open steps to someone else first");
      for (const [s, m] of open) s.matches = m.found;
      project.members = project.members.filter(m => !(m.name === name && m.role === role));
    } else {
      if (has) return fail(res, 409, "This person already has that role");
      if (refused(name, role === "Project manager")) return fail(res, 400, refused(name, role === "Project manager"));
      project.members.push({ name, role });
    }
    save(project, viewer.name, "", remove ? "Member removed" : "Member added", `${name} · ${role}`);
    res.json(view(project, viewer));
  });

  // The shape of this project's workflow: add, change or remove a step.
  app.post("/api/projects/:projectId/workflow", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.body?.as);
    if (!project || !visible(project, viewer)) return fail(res, 404, "Project not found");
    if (!manages(project, viewer)) return fail(res, 403, "Only the project manager can do this");
    const action = text(req.body?.action), step = action === "add" ? undefined : project.steps.find(s => s.key === text(req.body?.key));
    if (!["add", "edit", "remove"].includes(action) || (action !== "add" && !step)) return fail(res, 400, "Choose the step");
    if (step && !untouched(project, step)) return fail(res, 409, "Work has begun on this step, so it cannot be changed");
    if (action === "remove") {
      if (project.steps.length === 1) return fail(res, 409, "A project needs at least one step");
      project.steps = project.steps.filter(s => s !== step);
      save(project, viewer.name, "", "Step removed", step.title);
    } else {
      const title = text(req.body?.title, 100), run = text(req.body?.run);
      // Either a stage number, or where the step runs: "with" or "after" a stage, or "first".
      const others = project.steps.filter(s => s !== step), placed = run ? placeStage(run, req.body?.at, others.map(s => s.stage)) : null;
      const stage = run ? placed?.stage : Number(req.body?.stage);
      const roles = [...new Set(Array.isArray(req.body?.roles) ? req.body.roles : [])].filter(r => rolesNow().includes(r) && r !== "Project manager");
      if (!title) return fail(res, 400, "Name the step");
      if (!roles.length) return fail(res, 400, "Choose who can do this step");
      if (run && !placed) return fail(res, 400, "Choose when the step runs");
      if (!Number.isInteger(stage) || stage < 1 || stage > 20) return fail(res, 400, "Enter a stage from 1 to 20");
      const days = readDays(req.body?.days);
      if (days === null) return fail(res, 400, "Enter the working days from 0 to 250");
      const { approver, error: whoError } = readApprover(req.body?.approver, rolesNow()), { checks, error: checkError } = readChecks(req.body?.checks);
      if (whoError || checkError) return fail(res, 400, whoError || checkError);
      const { needs: asked, error } = readNeeds(req.body?.requires, roles, defs());
      if (error) return fail(res, 400, error);
      const requires = withRoleNeeds(asked, roles);
      if (roles.some(r => requires.filter(n => n.role === r).length > MAX_NEEDS)) return fail(res, 400, "A role can need five skills");
      const next = newStep({ title, roles, stage, requires, days, approver, checks, valuation: req.body?.valuation === true, shared: req.body?.shared === true });
      const makeRoom = () => { if (placed) for (const s of [...others, ...(project.shape ?? [])]) s.stage = placed.move(s.stage); };
      if (action === "add") {
        // The new step is for the whole project, for one property, or for every property.
        // (The stages of the other steps move only after everything is checked, below.)
        const where = text(req.body?.propertyId);
        if (where && where !== "all" && !project.propertyIds.includes(where)) return fail(res, 400, "Choose a property of this project");
        const targets = where === "all" ? project.propertyIds : [where];
        if (!targets.length) return fail(res, 400, "This project has no properties yet");
        if (project.steps.length + targets.length > MAX_STEPS) return fail(res, 409, `A project can have ${MAX_STEPS} steps`);
        makeRoom();
        project.steps.push(...targets.map(id => newStep({ title, roles, stage, requires, days, approver, checks, valuation: next.valuation, shared: next.shared }, id)));
        if (where === "all" && project.shape) project.shape.push({ title, roles, stage, requires, days, approver, checks, scope: "property", valuation: next.valuation, shared: next.shared, kinds: [] });
      } else {
        // Someone who no longer fits the step is taken off it.
        makeRoom();
        if (days !== (step.days ?? 0) && step.dated !== "person") Object.assign(step, { startOn: "", dueOn: "", dated: "" });
        Object.assign(step, { approver, checks: next.checks, title, roles, stage, requires, days, valuation: next.valuation, shared: next.shared });
        const m = step.assignee ? match(project, step, step.assignee) : null;
        Object.assign(step, m && !m.missing.length ? { matches: m.found } : { assignee: "", matches: [] });
      }
      save(project, viewer.name, "", action === "add" ? "Step added" : "Step changed", `${title} · ${roles.join(" / ")} · ${stage}`);
    }
    res.json(view(project, viewer));
  });

  // Record a loan or charge on a property of the project, or mark one released. Nothing is deleted.
  app.post("/api/projects/:projectId/loans", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.body?.as);
    if (!project || !visible(project, viewer)) return fail(res, 404, "Project not found");
    if (!keepsLoans(project, viewer)) return fail(res, 403, "Your role on this project does not allow this");
    const loans = project.loans ?? [], releasedOn = text(req.body?.releasedOn, 10);
    const past = d => realDate(d) && d <= today();
    if (req.body?.id) {
      const loan = loans.find(l => l.id === req.body.id);
      if (!loan) return fail(res, 404, "Loan not found");
      if (loan.releasedOn) return fail(res, 409, "This loan is already released");
      if (!past(releasedOn) || releasedOn < loan.date) return fail(res, 400, "Enter the release date");
      loan.releasedOn = releasedOn;
      save(project, viewer.name, "loans", "Loan released", `${loan.financier} · ${releasedOn}`);
    } else {
      const propertyId = text(req.body?.propertyId), financier = text(req.body?.financier, 150), date = text(req.body?.date, 10);
      const amount = String(req.body?.amount ?? "").replace(/,/g, "").trim();
      if (!project.propertyIds.includes(propertyId)) return fail(res, 400, "Choose a property of this project");
      if (!financier) return fail(res, 400, "Name the lender");
      if (!(Number(amount) > 0)) return fail(res, 400, "Enter the loan amount");
      if (!past(date)) return fail(res, 400, "Enter the loan date; it cannot be in the future");
      loans.push({ id: `L-${crypto.randomUUID().slice(0, 8)}`, propertyId, financier, reference: text(req.body?.reference, 80), amount, date, releasedOn: "" });
      project.loans = loans;
      save(project, viewer.name, "loans", "Loan recorded", `${propertyId} · ${financier} · ₹${amount}`);
    }
    res.json(view(project, viewer));
  });

  app.post("/api/projects/:projectId/steps/:key", (req, res) => {
    const project = get(req.params.projectId), viewer = viewerOf(req.body?.as);
    const step = project?.steps.find(s => s.key === req.params.key);
    if (!step || !visible(project, viewer)) return fail(res, 404, "Project not found");
    const action = text(req.body?.action), note = text(req.body?.note, 1000);
    if (!actions(project, step, viewer, offline()).includes(action)) return fail(res, 409, "This cannot be done now");
    const behalf = ["start", "submit"].includes(action) && forOther(project, step, viewer, offline());
    let detail = note;
    if (action === "assign") {
      const assignee = text(req.body?.assignee, 100), dueOn = text(req.body?.dueOn, 10), startOn = text(req.body?.startOn, 10);
      if (assignee && !rolesOf(project, assignee).some(r => step.roles.includes(r))) return fail(res, 400, "Choose a team member with the right role");
      if (dueOn && !realDate(dueOn)) return fail(res, 400, "Enter a real due date");
      const m = assignee ? match(project, { ...step, dueOn }, assignee) : null;
      if (m?.missing.length) return fail(res, 400, `${assignee} does not hold: ${m.missing.map(needLabel).join(", ")}`);
      if (startOn && !realDate(startOn)) return fail(res, 400, "Enter a real start date");
      if (startOn && !dueOn) return fail(res, 400, "Enter the due date as well as the start date");
      if (startOn > dueOn && dueOn) return fail(res, 400, "The start date is after the due date");
      // A person does one piece of unrelated work at a time: a step of this project and property may share the days, nothing else may.
      const clash = assignee && dueOn ? clashFor(project, step, assignee, startOn || dueOn, dueOn) : null;
      if (clash) return res.status(409).json({ error: clashMessage(clash, assignee, viewer), code: "OVERLAP" });
      // New hands start the step afresh.
      if (assignee !== step.assignee) Object.assign(step, { ...(step.status === "On hold" ? { before: "Not started" } : { status: "Not started" }), note: "", value: "", submittedBy: "", recordedBy: "", details: null, location: "", outside: null, checks: (step.checks ?? []).map(c => ({ ...c, doneBy: "", doneOn: "" })) });
      // Dates left as they were stay the app's own; with none given, a step that has none yet still gets them.
      const dated = dueOn ? (dueOn === step.dueOn && startOn === (step.startOn ?? "") ? step.dated ?? "" : "person") : step.dueOn ? "person" : step.dated === "clash" ? "" : step.dated ?? "";
      Object.assign(step, { assignee, startOn, dueOn, dated, matches: m?.found ?? [] });
      detail = [assignee || "Not assigned", dueOn].filter(Boolean).join(" · ");
    } else if (action === "submit") {
      if (!note) return fail(res, 400, "Write what was done");
      const ticked = tick(step.checks ?? [], req.body?.done, actor(viewer), today());
      if (ticked.error) return fail(res, 400, ticked.error);
      const worked = step.valuation ? appraise(req.body?.valuation) : {};
      if (worked.error) return fail(res, 400, worked.error);
      const value = worked.details ? `${worked.details.marketValue}` : "", late = daysLate(step);
      Object.assign(step, { checks: ticked.checks, status: "Submitted", note, value, details: worked.details ?? null, location: place(req.body?.location), submittedBy: behalf ? step.assignee : viewer.name, recordedBy: behalf ? actor(viewer) : "" });
      detail = [behalf && `For ${step.assignee}`, value && `₹${value}`, note, late && `${late} days late`].filter(Boolean).join(" · ");
    } else if (action === "outside") {
      const { outside, error } = readOutside(req.body, today(), realDate);
      if (error) return fail(res, 400, error);
      Object.assign(step, { status: "Waiting outside", outside });
      detail = [outside.office, outside.reference, outside.expectedOn && `expected ${outside.expectedOn}`, note].filter(Boolean).join(" · ");
    } else if (action === "back") {
      detail = [step.outside?.office, note].filter(Boolean).join(" · ");
      Object.assign(step, { status: "In progress", outside: null });
      // While the office had it, the person was free and may have taken other work on these days.
      if (step.dueOn && step.assignee && clashFor(project, step, step.assignee, step.startOn || step.dueOn, step.dueOn)) {
        Object.assign(step, { startOn: "", dueOn: "", dated: "person" });
        detail = [detail, "Dates removed: other work on those days"].join(" · ");
      }
    } else if (action === "return" || action === "hold") {
      if (!note) return fail(res, 400, "Give the reason");
      if (action === "hold") step.before = step.status;
      const reopened = action === "return" && step.status === "Approved";
      step.status = action === "hold" ? "On hold" : "Returned";
      // The app's own dates are long past when a step is opened again, so it gets new ones.
      if (reopened && step.dated === "auto") Object.assign(step, { startOn: "", dueOn: "", dated: "" });
      if (reopened && step.assignee) {
        // While the step was approved its person may have left the role, or taken other work on these days.
        const m = match(project, step, step.assignee);
        if (!m || m.missing.length) { detail = `${note} · ${step.assignee} no longer fits this step`; Object.assign(step, { assignee: "", matches: [] }); }
        else if (step.dueOn && clashFor(project, step, step.assignee, step.startOn || step.dueOn, step.dueOn)) { detail = `${note} · Dates removed: other work on those days`; Object.assign(step, { startOn: "", dueOn: "", dated: "person", matches: m.found }); }
        else step.matches = m.found;
      }
    } else if (action === "resume") {
      step.status = step.before || "Not started";
      if (step.dated === "auto" && step.status === "Not started") Object.assign(step, { startOn: "", dueOn: "", dated: "" });
    } else {
      if (action === "start") {
        // Work does not begin on a certificate that has run out since the step was given.
        const m = match(project, step, step.assignee);
        if (!m || m.missing.length) return fail(res, 409, `${step.assignee} no longer holds: ${(m?.missing ?? []).map(needLabel).join(", ") || step.roles.join(" / ")}`);
        step.matches = m.found;
      }
      step.status = action === "start" ? "In progress" : "Approved";
      if (behalf) detail = [`For ${step.assignee}`, note].filter(Boolean).join(" · ");
    }
    const done = { assign: "Assigned", start: "Started", submit: "Submitted", approve: "Approved", return: "Returned", hold: "Put on hold", resume: "Resumed", outside: "Filed with an office", back: "Back from the office" };
    save(project, viewer.name, step.key, done[action], detail);
    res.json(view(project, viewer));
  });

  // ---- What the other pages show of the projects. Each person sees the projects they may open, and no others. ----
  const seen = viewer => mine().filter(p => visible(p, viewer));
  return {
    viewerOf,
    // For the plan of a project (server/plan): the project if this person may open it, and what they are on it.
    access: (id, viewer) => {
      const project = get(id);
      if (!project || !visible(project, viewer)) return null;
      return { project, manages: manages(project, viewer), roles: rolesOf(project, viewer.name), people: directory().filter(x => x.active).map(x => x.name).sort(), holidays: holidays().map(h => h.day),
        properties: project.propertyIds.map(find).filter(Boolean).map(p => ({ id: p.id, name: p.name })), allProperties: properties() };
    },
    seen: viewer => seen(viewer), all: () => mine(), createProject,
    // Where a property stands, over all projects of the organization it is in.
    stateOf: id => propertyState(mine().filter(p => p.propertyIds.includes(id)).map(p => stepsOfProperty(ordered(p.steps), id)), today()),
    steps: viewer => seen(viewer).flatMap(p => p.steps),
    // The project that a request started.
    startedBy: (requestId, viewer) => { const project = mine().find(p => p.requestId === requestId); return { project, visible: !!project && visible(project, viewer), admin: viewer.admin }; },
    // Open steps: those this person has to do or approve, and all those of the projects they manage.
    worklist: viewer => {
      const rows = seen(viewer).flatMap(p => ordered(p.steps).filter(s => s.status !== "Approved").map(s => {
        const can = actions(p, s, viewer, offline()), own = (!!viewer.name && s.assignee === viewer.name) || forOther(p, s, viewer, offline()), waiting = blocked(p, s);
        const todo = can.includes("approve") ? "Approve" : can.includes("submit") || can.includes("start") ? "Do"
          : !own ? "" : s.status === "Submitted" ? "With the manager" : s.status === "On hold" ? "On hold" : s.status === "Waiting outside" ? "Waiting for the office" : "Waits for the earlier steps";
        return { own, managed: manages(p, viewer), row: { projectId: p.id, project: p.name, key: s.key, step: s.title, propertyId: s.propertyId ?? "", property: find(s.propertyId ?? "")?.name ?? "", status: s.status, assignee: s.assignee, dueOn: s.dueOn, overdue: overdue(s), waiting, todo } };
      })).sort((a, b) => { const [x, y] = [a.row.dueOn || "9999", b.row.dueOn || "9999"]; return x < y ? -1 : x > y ? 1 : 0; });
      return { mine: rows.filter(r => r.own || r.row.todo === "Approve").map(r => r.row), team: rows.filter(r => r.managed).map(r => r.row) };
    },
    openSteps: (viewer, propertyId) => seen(viewer).filter(p => p.propertyIds.includes(propertyId)).flatMap(p => {
      const left = stepsOfProperty(ordered(p.steps), propertyId).filter(s => s.status !== "Approved");
      return left.filter(s => s.stage === left[0].stage).map(s => ({ projectId: p.id, project: p.name, step: s.title, status: s.status, assignee: s.assignee, dueOn: s.dueOn, overdue: overdue(s) }));
    }),
    // What happened, without details: those are on the project page, for those who may read them.
    activity: (viewer, propertyId) => seen(viewer).flatMap(p => store.projectLog(p.id).map(h => ({ h, step: p.steps.find(s => s.key === h.step) }))
      .filter(({ h, step }) => !propertyId || step?.propertyId === propertyId || (!step && h.detail.startsWith(`${propertyId} · `) && h.action.startsWith("Property ")))
      .map(({ h, step }) => ({ at: h.at, actor: h.actor, action: h.action, what: step?.title ?? "", propertyId: step?.propertyId ?? "", projectId: p.id, project: p.name }))),
    byStatus: viewer => { const all = seen(viewer).flatMap(p => p.steps); return stepStates.map(x => [x, all.filter(s => s.status === x).length]); },
    // Approved steps by name, with the days from the first start to the last approval.
    performance: viewer => {
      const done = new Map();
      for (const p of seen(viewer)) {
        const log = store.projectLog(p.id);
        for (const step of p.steps.filter(x => x.status === "Approved")) {
          const own = log.filter(h => h.step === step.key), from = own.find(h => h.action === "Started"), to = own.findLast(h => h.action === "Approved");
          const row = done.get(step.title) ?? { approved: 0, days: [] };
          row.approved++; if (from && to) row.days.push((Date.parse(to.at) - Date.parse(from.at)) / 864e5);
          done.set(step.title, row);
        }
      }
      return [...done].map(([step, r]) => ({ step, approved: r.approved, averageDays: r.days.length ? Math.round(r.days.reduce((a, b) => a + b, 0) / r.days.length * 10) / 10 : null }))
        .sort((a, b) => b.approved - a.approved || (a.step < b.step ? -1 : 1));
    },
  };
}

const MAX_FILE = 10 * 1024 * 1024;
const types = [["application/pdf", "%PDF-"], ["image/png", "\x89PNG"], ["image/jpeg", "\xff\xd8\xff"]];
const typeOf = bytes => types.find(([, start]) => bytes.subarray(0, start.length).toString("latin1") === start)?.[0];

// Documents of a project. Only the Express server has these; `formOf` reads an uploaded form.
export function projectFileRoutes(app, store, { upload, formOf }) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const open = (req, res, name) => {
    const project = store.projects().find(p => p.id === req.params.projectId && (p.tenant ?? defaultTenant.code) === tenantOf(req)), viewer = viewerOf(name);
    if (!project || (!viewer.admin && !rolesOf(project, viewer.name).length)) { fail(res, 404, "Project not found"); return {}; }
    return { project, viewer };
  };
  const entry = (project, viewer, step, action, detail) => ({ projectId: project.id, at: new Date().toISOString(), actor: viewer.name, step, action, detail });
  // A file is found only by someone who may read it, so its existence is not given away.
  const readable = (project, viewer, id) => store.files(project.id).find(f => f.id === id && !f.withdrawn &&
    (f.uploadedBy === viewer.name || canRead(project, project.steps.find(s => s.key === f.step), viewer)));

  app.post("/api/projects/:projectId/files", upload, async (req, res) => {
    const form = await formOf(req);
    if (!form) return fail(res, 415, "Invalid request");
    const { project, viewer } = open(req, res, form.get("as"));
    if (!project) return;
    const step = project.steps.find(s => s.key === form.get("step")), file = form.get("file");
    if (!step) return fail(res, 400, "Choose the step");
    if (!canUpload(project, step, viewer)) return fail(res, 403, "Your role on this project does not allow this");
    if (!file?.size) return fail(res, 400, "Choose a file");
    if (file.size > MAX_FILE) return fail(res, 400, "The file is larger than 10 MB");
    const bytes = Buffer.from(await file.arrayBuffer()), type = typeOf(bytes);
    if (!type) return fail(res, 400, "Only PDF, JPG and PNG files are accepted");
    const next = Math.max(0, ...store.projects().flatMap(p => store.files(p.id)).map(f => Number(f.id.slice(3)))) + 1;
    const record = {
      id: `PF-${String(next).padStart(5, "0")}`, projectId: project.id, step: step.key, type,
      fileName: text(file.name.replace(/[\x00-\x1f\\/]/g, ""), 150) || "document", size: bytes.length,
      uploadedBy: viewer.name, uploadedAt: new Date().toISOString(), withdrawn: false,
    };
    store.saveFile(record, entry(project, viewer, step.key, "Document added", record.fileName), bytes);
    res.status(201).json({ id: record.id });
  });

  app.get("/api/projects/:projectId/files/:fileId", (req, res) => {
    const { project, viewer } = open(req, res, req.query.as);
    if (!project) return;
    const file = readable(project, viewer, req.params.fileId);
    if (!file) return fail(res, 404, "Document not found");
    store.saveFile(file, entry(project, viewer, file.step, "Document downloaded", file.fileName));
    res.set({ "Content-Type": file.type, "X-Content-Type-Options": "nosniff", "Cache-Control": "no-store", "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(file.fileName)}` });
    res.send(Buffer.from(store.fileContent(file.id)));
  });

  app.post("/api/projects/:projectId/files/:fileId/withdraw", (req, res) => {
    const { project, viewer } = open(req, res, req.body?.as);
    if (!project) return;
    const file = readable(project, viewer, req.params.fileId);
    if (!file) return fail(res, 404, "Document not found");
    if (!manages(project, viewer) && file.uploadedBy !== viewer.name) return fail(res, 403, "Your role on this project does not allow this");
    store.saveFile({ ...file, withdrawn: true }, entry(project, viewer, file.step, "Document withdrawn", file.fileName));
    res.json({ id: file.id });
  });
}
