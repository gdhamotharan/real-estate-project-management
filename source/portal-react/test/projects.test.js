import { today } from "../server/clock.js";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";
import { appraise } from "../server/projects.js";
import { withTicks } from "./ticks.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { body = await withTicks(path, body, async (p, who) => (await fetch(`${base()}${p}${who ? `?as=${encodeURIComponent(who)}` : ""}`)).json()); const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
const as = name => `?as=${encodeURIComponent(name)}`;
// Everyone on a team is someone of the organization. These would sign in; "Ravi Outside" is added by his own test.
for (const name of ["Ada", "Adam", "Adi", "Ann", "Bala", "Both", "Farid", "Fay", "Fiona", "Lena", "Maya", "Mira", "Nadia", "Olga", "Omar", "Ove", "Priya", "Reopen", "Sara", "Sue", "Tara", "Tina", "Walt", "Wes", "Zed"])
  await post("/people", { name, account: true });
const team = [["Fiona", "Field worker"], ["Adam", "Advocate"], ["Sara", "Surveyor"], ["Priya", "Property valuer"], ["Bala", "Bank valuer"], ["Omar", "Owner"]];
const titles = {
  documents: "Collect documents", legal: "Legal check", survey: "Survey and site visit",
  "property-valuation": "Property valuation", "bank-valuation": "Bank valuation", review: "Owner review and close",
};
// Every project has its own step keys, so a step is found by its title.
const keyOf = async (id, name) => (await get(`/projects/${id}${as("Mira")}`))[1].steps?.find(s => s.title === (titles[name] ?? name))?.key ?? name;
const upload = async (id, who, step, bytes = "%PDF-1.4 made up", header = { "X-PropIntel": "upload" }) => {
  const form = new FormData();
  form.append("as", who);
  form.append("step", await keyOf(id, step));
  form.append("file", new Blob([bytes]), "paper.pdf");
  const r = await fetch(`${base()}/projects/${id}/files`, { method: "POST", headers: header, body: form });
  return [r.status, await r.json()];
};
test.after(() => server.close());

async function newProject(name) {
  const [code, p] = await post("/projects", { name, manager: "Mira", propertyIds: ["PROP-2026-00245"] });
  assert.equal(code, 201);
  for (const [member, role] of team) assert.equal((await post(`/projects/${p.id}/members`, { as: "Mira", name: member, role }))[0], 200);
  return p.id;
}
const step = async (id, name, body) => post(`/projects/${id}/steps/${await keyOf(id, name)}`, body);
const view = async (id, who) => (await get(`/projects/${id}${as(who)}`))[1];
const of = (project, name) => project.steps.find(s => s.title === (titles[name] ?? name));
const worth = { landArea: "1,000", landRate: "5000", guidelineRate: "3000", buildingArea: "", buildingRate: "", depreciation: "", forcedPercent: "80" };

async function finish(id, key, who) {
  assert.equal((await step(id, key, { as: "Mira", action: "assign", assignee: who }))[0], 200);
  assert.equal((await step(id, key, { as: who, action: "submit", note: `${key} done` }))[0], 409, "not started");
  assert.equal((await step(id, key, { as: who, action: "start" }))[0], 200);
  assert.equal((await step(id, key, { as: who, action: "submit", note: `${key} done` }))[0], 200);
}
const approve = (id, key) => step(id, key, { as: "Mira", action: "approve" });

test("a role belongs to one project", async () => {
  const first = await newProject("First"), second = (await post("/projects", { name: "Second", manager: "Bala" }))[1].id;
  // Bala values for the bank on one project and manages the other.
  assert.equal((await view(first, "Bala")).canManage, false);
  assert.equal((await view(second, "Bala")).canManage, true);
  assert.equal((await get(`/projects/${second}${as("Mira")}`))[0], 404);
  assert.deepEqual((await get(`/projects${as("Mira")}`))[1].items.map(p => p.id), [first]);
  assert.equal((await post(`/projects/${first}/members`, { as: "Bala", name: "X", role: "Owner" }))[0], 403);
});

test("steps run in order, and each result is approved by the manager", async () => {
  const id = await newProject("Order");
  assert.equal((await step(id, "legal", { as: "Mira", action: "assign", assignee: "Sara" }))[0], 400, "wrong role");
  await step(id, "legal", { as: "Mira", action: "assign", assignee: "Adam" });
  assert.equal((await step(id, "legal", { as: "Adam", action: "start" }))[0], 409, "documents come first");
  await finish(id, "documents", "Fiona");
  assert.equal((await step(id, "documents", { as: "Fiona", action: "approve" }))[0], 409, "only the manager approves");
  assert.equal((await approve(id, "documents"))[0], 200);
  assert.equal((await step(id, "legal", { as: "Adam", action: "start" }))[0], 200);
  assert.equal((await step(id, "legal", { as: "Adam", action: "submit", note: "Title read" }))[0], 200);
  assert.equal((await step(id, "legal", { as: "Mira", action: "return" }))[0], 400, "a reason is needed");
  assert.equal((await step(id, "legal", { as: "Mira", action: "return", note: "Add the parent deed" }))[0], 200);
  assert.equal(of(await view(id, "Adam"), "legal").status, "Returned");
});

test("the two valuations stay apart, and documents follow the step", async () => {
  const id = await newProject("Values");
  await finish(id, "documents", "Fiona"); await approve(id, "documents");
  await finish(id, "legal", "Adam"); await approve(id, "legal");
  await finish(id, "survey", "Sara"); await approve(id, "survey");
  await step(id, "property-valuation", { as: "Mira", action: "assign", assignee: "Priya" });
  await step(id, "bank-valuation", { as: "Mira", action: "assign", assignee: "Bala" });

  assert.equal((await upload(id, "Bala", "property-valuation"))[0], 403);
  assert.equal((await upload(id, "Stranger", "documents"))[0], 404);
  assert.equal((await upload(id, "Priya", "property-valuation", "plain text"))[0], 400);
  assert.equal((await upload(id, "Priya", "property-valuation", "%PDF-1.4", {}))[0], 415);
  const [code, { id: file }] = await upload(id, "Priya", "property-valuation");
  assert.equal(code, 201);
  const fetchAs = async who => (await fetch(`${base()}/projects/${id}/files/${file}${as(who)}`)).status;
  assert.deepEqual([await fetchAs("Priya"), await fetchAs("Mira"), await fetchAs("Omar"), await fetchAs("Bala")], [200, 200, 404, 404]);

  for (const [key, who] of [["property-valuation", "Priya"], ["bank-valuation", "Bala"]]) {
    await step(id, key, { as: who, action: "start" });
    assert.equal((await step(id, key, { as: who, action: "submit", note: "Valued" }))[0], 400, "figures are needed");
    assert.equal((await step(id, key, { as: who, action: "submit", note: "Valued", valuation: worth }))[0], 200);
    assert.equal((await approve(id, key))[0], 200);
  }
  const owner = await view(id, "Omar"), bank = await view(id, "Bala");
  assert.equal(of(owner, "property-valuation").value, "5000000");
  assert.equal(of(bank, "property-valuation").value, "");
  assert.equal(of(bank, "property-valuation").files.length, 0);
  assert.ok(of(bank, "property-valuation").hidden);
  assert.ok(!bank.history.some(h => h.step === "Property valuation" && h.detail), "history does not give it away");
  // Approved, so the owner can now open it; the bank valuer still cannot.
  assert.deepEqual([await fetchAs("Omar"), await fetchAs("Bala")], [200, 404]);

  await finish(id, "review", "Omar"); await approve(id, "review");
  assert.equal((await view(id, "Mira")).status, "Completed");
  assert.equal((await post(`/projects/${id}/files/${file}/withdraw`, { as: "Omar" }))[0], 403);
  assert.equal((await post(`/projects/${id}/files/${file}/withdraw`, { as: "Mira" }))[0], 200);
  assert.equal(await fetchAs("Mira"), 404);
});

test("each project shapes its own workflow, and another can copy it", async () => {
  const id = await newProject("Shape");
  const change = body => post(`/projects/${id}/workflow`, { as: "Mira", ...body });
  assert.equal((await change({ as: "Adam", action: "add", title: "X", roles: ["Advocate"], stage: 1 }))[0], 403);
  assert.equal((await change({ action: "add", title: "", roles: ["Advocate"], stage: 1 }))[0], 400);
  assert.equal((await change({ action: "add", title: "X", roles: ["Project manager"], stage: 1 }))[0], 400);
  assert.equal((await change({ action: "add", title: "X", roles: ["Advocate"], stage: 0 }))[0], 400);
  assert.equal((await change({ action: "add", title: "Tax check", roles: ["Other worker"], stage: 2 }))[0], 200);
  let p = await view(id, "Mira");
  assert.equal(of(p, "Tax check").stage, 2);
  assert.equal((await change({ action: "edit", key: of(p, "Legal check").key, title: "Title opinion", roles: ["Advocate"], stage: 2 }))[0], 200);
  assert.equal((await change({ action: "remove", key: of(p, "Bank valuation").key }))[0], 200);
  p = await view(id, "Mira");
  assert.deepEqual(p.steps.map(s => s.title), ["Collect documents", "Title opinion", "Survey and site visit", "Tax check", "Property valuation", "Owner review and close"]);
  // A different person takes each step.
  await post(`/projects/${id}/members`, { as: "Mira", name: "Tina", role: "Other worker" });
  assert.equal((await step(id, "Tax check", { as: "Mira", action: "assign", assignee: "Tina" }))[0], 200);
  await finish(id, "documents", "Fiona");
  assert.equal(of(await view(id, "Mira"), "documents").editable, false);
  assert.equal((await change({ action: "remove", key: of(p, "documents").key }))[0], 409);

  const [code, copy] = await post("/projects", { name: "Copy", manager: "Mira", copyFrom: id });
  assert.equal(code, 201);
  assert.deepEqual(copy.steps.map(s => s.title), p.steps.map(s => s.title));
  assert.ok(copy.steps.every(s => !s.assignee && s.status === "Not started" && !s.files.length));
  assert.ok(!copy.steps.some(s => p.steps.some(old => old.key === s.key)));
});

test("totals are worked out by the API, lateness is recorded, and loans are for those they concern", async () => {
  assert.equal(appraise({ landArea: "x", landRate: "1" }).error, "Enter areas, rates and percentages as numbers");
  assert.ok(appraise({}).error && appraise({ landArea: "10" }).error && appraise({ landArea: "1", landRate: "1", depreciation: "101" }).error);
  const d = appraise({ landArea: "712", landRate: "1,000", guidelineRate: "500", buildingArea: "800", buildingRate: "2000", depreciation: "25", forcedPercent: "80", marketValue: "1" }).details;
  assert.deepEqual([d.landValue, d.buildingValue, d.marketValue, d.guidelineValue, d.forcedValue], [712000, 1200000, 1912000, 356000, 1529600]);

  const id = await newProject("Loans");
  await step(id, "documents", { as: "Mira", action: "assign", assignee: "Fiona", dueOn: "2020-01-01" });
  assert.ok(of(await view(id, "Mira"), "documents").lateDays > 300);
  await step(id, "documents", { as: "Fiona", action: "start" });
  await step(id, "documents", { as: "Fiona", action: "submit", note: "Collected", location: "12.912345,80.123456" });
  const p = await view(id, "Mira");
  assert.equal(of(p, "documents").location, "12.912345,80.123456");
  assert.match(p.history[0].detail, /days late/);
  await step(id, "documents", { as: "Mira", action: "return", note: "again" });
  await step(id, "documents", { as: "Fiona", action: "submit", note: "Collected", location: "999,999" });
  assert.equal(of(await view(id, "Mira"), "documents").location, "");

  const loan = body => post(`/projects/${id}/loans`, { propertyId: "PROP-2026-00245", financier: "Sample Bank", amount: "25,00,000", date: "2020-02-02", ...body });
  assert.equal((await loan({ as: "Adam" }))[0], 403);
  assert.equal((await loan({ as: "Omar" }))[0], 403);
  assert.equal((await loan({ as: "Bala", amount: "0" }))[0], 400);
  const [code, saved] = await loan({ as: "Bala" });
  assert.equal(code, 200);
  assert.equal((await view(id, "Omar")).loans.length, 1);
  const advocate = await view(id, "Adam");
  assert.deepEqual([advocate.loans, advocate.seesLoans], [[], false]);
  assert.ok(!advocate.history.some(h => h.action === "Loan recorded" && h.detail));
  const release = releasedOn => post(`/projects/${id}/loans`, { as: "Bala", id: saved.loans[0].id, releasedOn });
  assert.equal((await release("2019-01-01"))[0], 400);
  assert.equal((await release("2021-01-01"))[0], 200);
  assert.equal((await release("2021-01-01"))[0], 409);
});

test("only the administrator creates projects and appoints managers, and one person does one valuation", async () => {
  assert.equal((await post("/projects", { as: "Mira", name: "No", manager: "Mira" }))[0], 403);
  assert.equal((await get(`/projects${as("Mira")}`))[1].canCreate, false);
  const id = await newProject("Guarded");
  assert.equal((await post(`/projects/${id}/members`, { as: "Mira", name: "Adam", role: "Project manager" }))[0], 403);
  assert.equal((await post(`/projects/${id}/members`, { name: "Adam", role: "Project manager" }))[0], 200);
  assert.equal((await post(`/projects/${id}/members`, { as: "Mira", name: "Priya", role: "Bank valuer" }))[0], 409);
});

test("a project type decides the steps, and each property goes through them on its own", async () => {
  const types = (await get("/project-types"))[1].items;
  assert.deepEqual(types.map(t => t.code), ["general", "valuation", "due-diligence", "patta", "loan"]);
  assert.equal((await post("/projects", { name: "Bad", manager: "Mira", type: "nonsense" }))[0], 400);

  const [code, made] = await post("/projects", { name: "Patta work", manager: "Mira", type: "patta", propertyIds: ["PROP-2026-00245", "PROP-2026-00243"] });
  assert.equal(code, 201);
  assert.equal(made.typeName, "Patta and revenue records");
  // Five steps for each of two properties, none for the whole project.
  assert.equal(made.steps.length, 10);
  assert.deepEqual(made.progress.map(g => [g.propertyId, g.total]), [["PROP-2026-00245", 5], ["PROP-2026-00243", 5]]);
  for (const [member, role] of [["Fiona", "Field worker"], ["Omar", "Owner"]]) await post(`/projects/${made.id}/members`, { as: "Mira", name: member, role });

  // Finishing the first step of one property leaves the other property where it was.
  const first = (await view(made.id, "Mira")).steps.filter(s => s.title === "Collect documents");
  const [a, b] = first;
  assert.notEqual(a.propertyId, b.propertyId);
  const go = (key, body) => post(`/projects/${made.id}/steps/${key}`, body);
  assert.equal((await go(a.key, { as: "Mira", action: "assign", assignee: "Fiona" }))[0], 200);
  assert.equal((await go(a.key, { as: "Fiona", action: "start" }))[0], 200);
  assert.equal((await go(a.key, { as: "Fiona", action: "submit", note: "Papers collected" }))[0], 200);
  assert.equal((await go(a.key, { as: "Mira", action: "approve" }))[0], 200);
  const after = await view(made.id, "Mira");
  const waiting = id => after.steps.filter(s => s.propertyId === id && s.stage > 1).every(s => s.waiting);
  const stageTwo = id => after.steps.find(s => s.propertyId === id && s.stage === 2);
  assert.equal(stageTwo(a.propertyId).waiting, false, "its own earlier step is approved");
  assert.equal(stageTwo(b.propertyId).waiting, true, "the other property has not finished stage 1");
  assert.equal(waiting(b.propertyId), true);

  // A property whose work has begun stays; one with no work can leave, and its steps go with it.
  assert.equal((await post(`/projects/${made.id}/properties`, { as: "Mira", propertyId: a.propertyId, remove: true }))[0], 409);
  const removed = await post(`/projects/${made.id}/properties`, { as: "Mira", propertyId: b.propertyId, remove: true });
  assert.equal(removed[0], 200);
  assert.equal(removed[1].steps.length, 5);
  // Adding it again gives it the same steps, afresh.
  const added = await post(`/projects/${made.id}/properties`, { as: "Mira", propertyId: b.propertyId });
  assert.equal(added[1].steps.length, 10);
  assert.equal(added[1].steps.filter(s => s.propertyId === b.propertyId && s.status === "Not started").length, 5);

  // A step can be added for every property or for one, and it is edited like the rest.
  const extra = await post(`/projects/${made.id}/workflow`, { as: "Mira", action: "add", title: "Pay fees", roles: ["Owner"], stage: 3, propertyId: "all" });
  assert.equal(extra[1].steps.filter(s => s.title === "Pay fees").length, 2);
  assert.equal((await post(`/projects/${made.id}/workflow`, { as: "Mira", action: "add", title: "X", roles: ["Owner"], stage: 1, propertyId: "PROP-NONE" }))[0], 400);

  // Another project can copy the shape, and keeps its own type.
  const copy = (await post("/projects", { name: "Same shape", manager: "Mira", copyFrom: made.id, propertyIds: ["PROP-2026-00245"] }))[1];
  assert.equal(copy.type, "patta");
  assert.deepEqual(copy.steps.map(s => s.title).sort(), types.find(t => t.code === "patta").steps.map(s => s.title).concat("Pay fees").sort());
});

test("a general project keeps one set of steps for the whole project", async () => {
  const p = (await post("/projects", { name: "Plain", manager: "Mira", propertyIds: ["PROP-2026-00245", "PROP-2026-00243"] }))[1];
  assert.equal(p.type, "general");
  assert.equal(p.steps.length, 6);
  assert.ok(p.steps.every(s => s.propertyId === ""));
  const more = await post(`/projects/${p.id}/properties`, { as: "Mira", propertyId: "PROP-2026-00242" });
  assert.equal(more[1].steps.length, 6, "adding a property adds no project steps");
});

test("project types are pre-defined or custom, a custom type can be based on another, and a step can be limited to some kinds of property", async () => {
  const list = (await get("/project-types"))[1];
  assert.ok(list.kinds.includes("Residential") && list.kinds.includes("Commercial"));
  const draft = {
    name: "Tax and title", description: "Checks for a purchase",
    steps: [
      { title: "Collect documents", roles: ["Field worker"], stage: 1, scope: "property", shared: true },
      { title: "Property tax check", roles: ["Advocate"], stage: 2, scope: "property", kinds: ["Residential"] },
      { title: "Fire safety check", roles: ["Surveyor"], stage: 2, scope: "property", kinds: ["commercial"] },
      { title: "Close", roles: ["Owner"], stage: 3, scope: "project" },
    ],
  };
  assert.equal((await post("/project-types", { ...draft, as: "Mira" }))[0], 403, "only the administrator");
  assert.equal((await post("/project-types", { ...draft, name: "" }))[0], 400);
  assert.equal((await post("/project-types", { ...draft, steps: [] }))[0], 400);
  assert.equal((await post("/project-types", { ...draft, steps: [{ title: "X", roles: ["Project manager"], stage: 1 }] }))[0], 400, "a step needs a real role");
  assert.equal((await post("/project-types", { ...draft, steps: [{ title: "X", roles: ["Owner"], stage: 99 }] }))[0], 400);
  assert.equal((await post("/project-types", { ...draft, code: "nope" }))[0], 404);

  const [code, made] = await post("/project-types", draft);
  assert.equal(code, 201);
  assert.equal(made.code, "tax-and-title");
  assert.equal(made.builtin, false);

  // A residential property gets the tax check, a commercial one the fire check, and neither gets the other's.
  const mixed = (await post("/projects", { name: "Mixed", manager: "Mira", type: made.code, propertyIds: ["PROP-2026-00245", "PROP-2026-00244"] }))[1];
  const titlesOf = (p, id) => p.steps.filter(s => s.propertyId === id).map(s => s.title).sort();
  assert.deepEqual(titlesOf(mixed, "PROP-2026-00245"), ["Collect documents", "Property tax check"]);
  assert.deepEqual(titlesOf(mixed, "PROP-2026-00244"), ["Collect documents", "Fire safety check"]);
  assert.equal(mixed.steps.filter(s => s.title === "Close").length, 1);
  // A property added later is matched the same way.
  const more = (await post(`/projects/${mixed.id}/properties`, { as: "Mira", propertyId: "PROP-2026-00242" }))[1];
  assert.deepEqual(titlesOf(more, "PROP-2026-00242"), ["Collect documents", "Property tax check"]);
  // Another project can copy it and keeps the limits.
  const copy = (await post("/projects", { name: "Copy", manager: "Mira", copyFrom: mixed.id, propertyIds: ["PROP-2026-00244", "PROP-2026-00245"] }))[1];
  assert.deepEqual(titlesOf(copy, "PROP-2026-00244"), ["Collect documents", "Fire safety check"]);

  // The pre-defined types are fixed. A custom type can start from one and change it, and projects made earlier keep their steps.
  const standard = list.items.find(t => t.code === "valuation");
  assert.equal(standard.builtin, true);
  assert.equal((await post("/project-types", { code: "valuation", name: "Valuation (bank)", steps: standard.steps }))[0], 409, "a pre-defined type cannot be changed");
  assert.equal((await post("/project-types/valuation/remove", {}))[0], 409, "or removed");
  assert.equal((await post("/project-types", { name: "From nothing", basedOn: "nope" }))[0], 400, "the type to base on must exist");
  const before = (await post("/projects", { name: "Before", manager: "Mira", type: "valuation", propertyIds: ["PROP-2026-00245"] }))[1];
  // With no steps given, the custom type starts with the steps of the type it is based on.
  const [copyCode, inherited] = await post("/project-types", { name: "Bank valuation plus", basedOn: "valuation" });
  assert.equal(copyCode, 201);
  assert.equal(inherited.basedOn, "valuation");
  assert.equal(inherited.basedOnName, "Valuation");
  assert.equal(inherited.builtin, false);
  assert.deepEqual(inherited.steps.map(s => s.title), standard.steps.map(s => s.title));
  // It is then changed on its own, without touching the type it came from.
  const changed = await post("/project-types", { code: inherited.code, name: "Bank valuation plus", steps: [...inherited.steps, { title: "Bank sign-off", roles: ["Bank valuer"], stage: 5, scope: "project" }] });
  assert.equal(changed[0], 200);
  assert.equal(changed[1].basedOn, "valuation", "it stays based on the same type");
  assert.equal((await get("/project-types"))[1].items.find(t => t.code === "valuation").steps.length, standard.steps.length);
  const after = (await post("/projects", { name: "After", manager: "Mira", type: inherited.code, propertyIds: ["PROP-2026-00245"] }))[1];
  assert.equal(after.steps.length, before.steps.length + 1);
  assert.equal((await get(`/projects/${before.id}`))[1].steps.length, before.steps.length);
  // A custom type can be based on another custom type.
  const second = (await post("/project-types", { name: "Second level", basedOn: inherited.code }))[1];
  assert.equal(second.steps.length, standard.steps.length + 1);
  assert.equal((await post(`/project-types/${inherited.code}/remove`, {}))[0], 409, "another type is based on it");
  assert.equal((await post(`/project-types/${second.code}/remove`, {}))[0], 200);

  // A type in use stays; one nobody uses can be removed.
  assert.equal((await post(`/project-types/${made.code}/remove`, {}))[0], 409);
  assert.equal((await post(`/project-types/${inherited.code}/remove`, {}))[0], 409, "projects use it");
  const spare = (await post("/project-types", { ...draft, name: "Spare" }))[1];
  assert.equal((await post(`/project-types/${spare.code}/remove`, {}))[0], 200);
  assert.equal((await post("/project-types/general/remove", {}))[0], 409);
});

test("each organization has its own projects and custom project types", async () => {
  const as = tenant => ({ headers: tenant ? { "X-Tenant": tenant } : {} });
  const call = async (path, body, tenant) => {
    const r = await fetch(`${base()}${path}`, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", ...(tenant ? { "X-Tenant": tenant } : {}) }, body: body ? JSON.stringify(body) : undefined });
    return [r.status, await r.json()];
  };
  assert.equal((await call("/tenants", { name: "Acme", as: "@platform" }, "demo"))[0], 201);
  assert.equal((await call("/tenants", { name: "Nope" }, "demo"))[0], 403, "an organization administrator cannot add organizations");
  const acme = (await call("/tenants"))[1].items.find(t => t.code === "acme");
  assert.equal(acme.projects, 0);
  assert.equal((await call("/tenants", { name: "X", as: "Mira" }))[0], 403);
  assert.equal((await call("/tenants", { name: "Y", as: "@platform" }))[0], 201, "the platform administrator can");
  assert.equal((await call("/projects", undefined, "nowhere"))[0], 404);
  assert.equal((await call("/projects", { name: "Acme job", manager: "Zed", propertyIds: ["PROP-2026-00245"] }, "acme"))[0], 400, "a property of another organization");
  assert.equal((await call("/people", { name: "Zed", account: true }, "acme"))[0], 201);
  const plot = (await call("/properties", { name: "Acme plot", type: "Plot", address: "a", owner: "o", survey: "1" }, "acme"))[1].id;
  const [code, made] = await call("/projects", { name: "Acme job", manager: "Zed", propertyIds: [plot] }, "acme");
  assert.equal(code, 201);
  assert.equal((await call("/projects", undefined, "acme"))[1].items.length, 1);
  assert.ok(!(await call("/projects"))[1].items.some(p => p.id === made.id), "demo does not see it");
  assert.equal((await call(`/projects/${made.id}`, undefined, "acme"))[0], 200);
  assert.equal((await call(`/projects/${made.id}`))[0], 404);
  const type = (await call("/project-types", { name: "Acme only", steps: [{ title: "A", roles: ["Owner"], stage: 1 }] }, "acme"))[1];
  assert.ok((await call("/project-types", undefined, "acme"))[1].items.some(t => t.code === type.code));
  assert.ok(!(await call("/project-types"))[1].items.some(t => t.code === type.code), "custom types stay in their organization");
  assert.equal((await call("/projects", { name: "Wrong", manager: "Zed", type: type.code, propertyIds: ["PROP-2026-00245"] }))[0], 400);
});

test("one person cannot be given two unrelated pieces of work on the same days", async () => {
  const a = await newProject("Job A"), b = await newProject("Job B");
  const assign = (id, name, body) => step(id, name, { as: "Mira", action: "assign", ...body });
  assert.equal((await assign(a, "legal", { assignee: "Adam", startOn: "2027-03-10", dueOn: "2027-03-12" }))[0], 200);
  // Another project, overlapping days: refused, and the answer names what holds the person.
  const [code, refused] = await assign(b, "legal", { assignee: "Adam", dueOn: "2027-03-12" });
  assert.equal(code, 409);
  assert.equal(refused.code, "OVERLAP");
  assert.match(refused.error, /Adam is already on "Legal check"/);
  // The day after is free; a person's day is whole, so the same last day clashes and the next does not.
  assert.equal((await assign(b, "legal", { assignee: "Adam", dueOn: "2027-03-13" }))[0], 200);
  // Related work of one project and property can share days.
  assert.equal((await assign(a, "survey", { assignee: "Sara", startOn: "2027-03-10", dueOn: "2027-03-12" }))[0], 200);
  assert.equal((await assign(a, "documents", { assignee: "Fiona", dueOn: "2027-03-11" }))[0], 200);
  assert.equal((await assign(a, "legal", { assignee: "Adam", startOn: "2027-03-11", dueOn: "2027-03-11" }))[0], 200, "moving its own step is not a clash");
  // Finished work no longer holds anyone, and a step with no date holds nobody.
  assert.equal((await assign(b, "legal", { assignee: "Adam" }))[0], 200);
  // Bad dates.
  assert.equal((await assign(a, "legal", { assignee: "Adam", startOn: "2027-03-14", dueOn: "2027-03-12" }))[0], 400);
  assert.equal((await assign(a, "legal", { assignee: "Adam", startOn: "2027-03-14" }))[0], 400);
  // A manager who cannot see the other project is not told its name.
  const c = (await post("/projects", { name: "Secret job", manager: "Zed", propertyIds: ["PROP-2026-00245"] }))[1];
  await post(`/projects/${c.id}/members`, { as: "Zed", name: "Adam", role: "Advocate" });
  const legalKey = (await view(c.id, "Zed")).steps.find(x => x.title === "Legal check").key;
  assert.equal((await post(`/projects/${c.id}/steps/${legalKey}`, { as: "Zed", action: "assign", assignee: "Adam", dueOn: "2027-04-01" }))[0], 200);
  const [hidden, text] = await assign(a, "legal", { assignee: "Adam", dueOn: "2027-04-01" });
  assert.equal(hidden, 409);
  assert.doesNotMatch(text.error, /Secret job/);
});

test("skills and certificates are recorded as attribute rows, a step can need them, and only people who hold them can be assigned", async () => {
  assert.equal((await get("/attributes?as=Mira"))[0], 403);
  assert.equal((await post("/attributes", { name: "X", kind: "skill", as: "Mira" }))[0], 403);
  assert.equal((await post("/attributes", { name: "", kind: "skill" }))[0], 400);
  assert.equal((await post("/attributes", { name: "X", kind: "hobby" }))[0], 400);
  assert.equal((await post("/attributes", { name: "Grade", kind: "skill", valueType: "choice", choices: ["A"] }))[0], 400);
  const [c1, bar] = await post("/attributes", { name: "Bar enrolment", kind: "certification", hasExpiry: true });
  assert.equal(c1, 201);
  const [, level] = await post("/attributes", { name: "Tamil documents", kind: "skill", valueType: "choice", choices: ["Read", "Read and draft"] });
  // Values follow the kind of value; an expiring certificate needs its date.
  assert.equal((await post("/attributes/people", { person: "Adam", definition: bar.code }))[0], 400, "needs an expiry date");
  assert.equal((await post("/attributes/people", { person: "Adam", definition: level.code, value: "Fluent" }))[0], 400);
  assert.equal((await post("/attributes/people", { person: "Adam", definition: level.code, value: "Read and draft" }))[0], 201);
  assert.equal((await post("/attributes/people", { person: "Adam", definition: bar.code, validTo: "2020-01-01" }))[0], 201, "an old one, now expired");
  assert.equal((await post("/project-types", { name: "Needs bar", steps: [{ title: "Opinion", roles: ["Advocate"], stage: 1, scope: "project", requires: ["nope"] }] }))[0], 400);
  const [, type] = await post("/project-types", { name: "Needs bar", steps: [{ title: "Opinion", roles: ["Advocate"], stage: 1, scope: "project", requires: [bar.code] }] });
  assert.deepEqual(type.steps[0].requires, [{ role: "Advocate", skill: bar.code, minimum: "" }], "asked of each role of the step");
  const made = (await post("/projects", { name: "Bar job", manager: "Mira", type: type.code, propertyIds: ["PROP-2026-00245"] }))[1];
  await post(`/projects/${made.id}/members`, { as: "Mira", name: "Adam", role: "Advocate" });
  await post(`/projects/${made.id}/members`, { as: "Mira", name: "Nadia", role: "Advocate" });
  const key = made.steps[0].key;
  // Adam's certificate has expired, so he cannot be assigned; the page is told who can and who lacks what.
  const [refused, why] = await post(`/projects/${made.id}/steps/${key}`, { as: "Mira", action: "assign", assignee: "Adam", dueOn: "2027-05-01" });
  assert.equal(refused, 400);
  assert.match(why.error, /Adam does not hold: Bar enrolment/);
  const seen = (await get(`/projects/${made.id}?as=Mira`))[1].steps[0];
  assert.deepEqual(seen.eligible, []);
  assert.deepEqual(seen.lacking.map(x => x.name).sort(), ["Adam", "Nadia"]);
  // Renewed for later dates, he can; the other person still cannot.
  const [, renewed] = await post("/attributes/people", { person: "Adam", definition: bar.code, validTo: "2030-01-01", reference: "Renewal 2026" });
  assert.equal((await post(`/projects/${made.id}/steps/${key}`, { as: "Mira", action: "assign", assignee: "Adam", dueOn: "2027-05-01" }))[0], 200);
  assert.equal((await post(`/projects/${made.id}/steps/${key}`, { as: "Mira", action: "assign", assignee: "Nadia", dueOn: "2027-05-01" }))[0], 400);
  // And the certificate is judged on the day of the work: after it expires he cannot be given a later date.
  assert.equal((await post(`/projects/${made.id}/steps/${key}`, { as: "Mira", action: "assign", assignee: "Adam", dueOn: "2031-01-01" }))[0], 400);
  // Definitions in use stay.
  assert.equal((await post(`/attributes/${bar.code}/remove`, {}))[0], 409);
  assert.equal((await post(`/attributes/people/${renewed.id}/remove`, {}))[0], 409, "the assignment rests on it");
  const proof = (await view(made.id, "Mira")).steps[0].matches;
  assert.deepEqual(proof.map(m => [m.role, m.name, m.person, m.reference, m.day]), [["Advocate", "Bar enrolment", "Adam", "Renewal 2026", "2027-05-01"]]);
  assert.deepEqual((await view(made.id, "Adam")).steps[0].matches, [], "a person's records are shown to the manager only");
  assert.equal((await post(`/projects/${made.id}/steps/${key}`, { as: "Mira", action: "assign", assignee: "" }))[0], 200);
  assert.equal((await post(`/attributes/people/${renewed.id}/remove`, {}))[0], 200, "nothing rests on it now");
  const list = (await get("/attributes"))[1];
  assert.ok(list.definitions.some(d => d.code === bar.code) && list.people.some(x => x.person === "Adam"));
  assert.equal((await post(`/attributes/${level.code}/remove`, {}))[0], 409, "Adam holds it");
});

test("the project rules also run inside the browser, where there is no Express server", async () => {
  const { call } = await import("../src/static-api.js");
  const made = call("/api/projects", { method: "POST", body: JSON.stringify({ name: "Static", manager: "Dhamotharan", propertyIds: ["PROP-2026-00245"] }) });
  assert.ok(made.ok, JSON.stringify(made.body));
  assert.ok(call("/api/projects").body.items.some(p => p.id === made.body.id));
  assert.ok(call("/api/attributes").ok && call("/api/tenants").ok);
});

test("each role of a step has its own needs, with a lowest level, and they hold through every later change", async () => {
  const define = async body => (await post("/attributes", body))[1].code, give = async body => (await post("/attributes/people", body))[1].id;
  const licence = await define({ name: "Survey licence", kind: "certification", hasExpiry: true });
  const reading = await define({ name: "Deed reading", kind: "skill", valueType: "choice", choices: ["Basic", "Good", "Expert"] });
  const years = await define({ name: "Years in practice", kind: "feature", valueType: "number" });
  const bad = async requires => (await post("/project-types", { name: "Bad", steps: [{ title: "A", roles: ["Surveyor"], stage: 1, requires }] }))[0];
  assert.equal(await bad([{ role: "Advocate", skill: licence }]), 400, "not a role of the step");
  assert.equal(await bad([{ skill: reading, minimum: "Great" }]), 400, "no such level");
  assert.equal(await bad([{ skill: licence, minimum: "yes" }]), 400, "this one has no levels");
  assert.equal(await bad([{ skill: years, minimum: "many" }]), 400);
  assert.equal(await bad([{ skill: licence }, { role: "Surveyor", skill: licence }]), 400, "twice for one role");

  const requires = [{ role: "Surveyor", skill: licence }, { role: "Advocate", skill: reading, minimum: "Good" }, { role: "Advocate", skill: years, minimum: "5" }];
  const [, type] = await post("/project-types", { name: "By role", steps: [{ title: "Check", roles: ["Surveyor", "Advocate"], stage: 1, scope: "property", requires }, { title: "Close", roles: ["Owner"], stage: 2, scope: "project" }] });
  const id = (await post("/projects", { name: "By role job", manager: "Mira", type: type.code, propertyIds: ["PROP-2026-00245"] }))[1].id;
  for (const [name, role] of [["Sue", "Surveyor"], ["Ann", "Advocate"], ["Both", "Surveyor"], ["Both", "Advocate"]]) await post(`/projects/${id}/members`, { as: "Mira", name, role });
  await give({ person: "Sue", definition: licence, validTo: "2030-01-01" });
  await give({ person: "Ann", definition: reading, value: "Basic" });
  await give({ person: "Ann", definition: years, value: "12" });
  await give({ person: "Both", definition: reading, value: "Expert" });
  await give({ person: "Both", definition: years, value: "10" });
  const check = async () => (await view(id, "Mira")).steps[0];
  let now = await check();
  assert.deepEqual(now.eligible.sort(), ["Both", "Sue"], "a surveyor needs only the licence; the other qualifies as an advocate");
  assert.deepEqual(now.lacking, [{ name: "Ann", role: "Advocate", missing: ["Deed reading (at least Good)"] }], "twelve years is more than five, but the level is too low");
  const assign = body => step(id, "Check", { as: "Mira", action: "assign", ...body });
  assert.equal((await assign({ assignee: "Both", dueOn: "2027-06-01" }))[0], 200);
  assert.deepEqual((await check()).matches.map(m => [m.role, m.name, m.value]), [["Advocate", "Deed reading", "Expert"], ["Advocate", "Years in practice", "10"]]);

  // They cannot lose the role the assignment rests on, though another role of the step is left.
  assert.equal((await post(`/projects/${id}/members`, { as: "Mira", name: "Both", role: "Advocate", remove: true }))[0], 409);
  assert.equal((await post(`/projects/${id}/members`, { as: "Mira", name: "Both", role: "Surveyor", remove: true }))[0], 200);

  // What is in use keeps its meaning.
  const change = body => post("/attributes", { code: reading, name: "Deed reading", kind: "skill", valueType: "choice", ...body });
  assert.equal((await change({ valueType: "text" }))[0], 409);
  assert.equal((await change({ choices: ["Expert", "Good", "Basic"] }))[0], 409);
  assert.equal((await change({ choices: ["Basic", "Good", "Very good", "Expert"] }))[0], 200, "a level can be added");

  // Changing one step keeps or changes its needs, and takes off someone who no longer meets them.
  const key = (await check()).key, shape = body => post(`/projects/${id}/workflow`, { as: "Mira", action: "edit", key, title: "Check", roles: ["Surveyor", "Advocate"], stage: 1, ...body });
  assert.equal((await shape({ requires, title: "Check again" }))[0], 200);
  now = await check();
  assert.equal(now.requires.length, 3); assert.equal(now.assignee, "Both"); assert.equal(now.dueOn, "2027-06-01");
  assert.equal((await shape({ requires: [{ role: "Advocate", skill: years, minimum: "20" }] }))[0], 200);
  now = await check();
  assert.equal(now.assignee, ""); assert.deepEqual(now.matches, []);

  // Work does not begin on a certificate that has run out since.
  const soon = today();
  assert.equal((await shape({ requires }))[0], 200);
  assert.equal((await post(`/projects/${id}/steps/${key}`, { as: "Mira", action: "assign", assignee: "Sue", dueOn: soon }))[0], 200);
  assert.equal((await post(`/projects/${id}/steps/${key}`, { as: "Sue", action: "start" }))[0], 200);
  // A step added by hand can ask for a skill too.
  const added = await post(`/projects/${id}/workflow`, { as: "Mira", action: "add", title: "Extra", roles: ["Surveyor"], stage: 1, requires: [licence], propertyId: "" });
  assert.deepEqual(added[1].steps.find(s => s.title === "Extra").requires.map(r => [r.role, r.name]), [["Surveyor", "Survey licence"]]);
});

test("the skill rules: the day, the level, the best record, and needs saved in the earlier form", async () => {
  const { matchSkills, needsOf } = await import("../server/skills.js");
  const definitions = [{ code: "lic", valueType: "flag", choices: [] }];
  const grants = [{ id: 1, person: "P", definition: "lic", value: "yes", validFrom: "", validTo: "2027-01-31" }, { id: 2, person: "P", definition: "lic", value: "yes", validFrom: "2027-01-01", validTo: "2028-01-01" }];
  const on = (day, requires = [{ role: "R", skill: "lic", minimum: "" }]) => matchSkills({ person: "P", held: ["R"], roles: ["R"], requires, day, grants, definitions });
  assert.equal(on("2026-12-31").found[0].grant, 1);
  assert.equal(on("2027-01-15").found[0].grant, 2, "the one that lasts longest");
  assert.equal(on("2028-01-01").missing.length, 0, "the last day counts");
  assert.equal(on("2028-01-02").missing.length, 1);
  assert.deepEqual(needsOf(["lic"], ["R", "S"]).map(n => n.role), ["R", "S"]);
  assert.equal(matchSkills({ person: "P", held: ["X"], roles: ["R"], requires: [], day: "2027-01-01", grants, definitions }), null);
});

test("a step runs in parallel with another or after it, and the others make room without changing their order", async () => {
  const { placeStage, runOf } = await import("../server/stages.js");
  assert.deepEqual(runOf(2, [1, 2, 3]), { run: "with", at: 2 }); assert.deepEqual(runOf(4, [1, 3]), { run: "after", at: 3 }); assert.deepEqual(runOf(1, [2]), { run: "first", at: 0 });
  assert.equal(placeStage("with", 5, [1, 2]), null); assert.equal(placeStage("after", 7, [1, 2]), null); assert.equal(placeStage("sideways", 1, [1]), null);
  const full = placeStage("first", 0, [1, 5, 20]); assert.deepEqual([full.stage, ...[1, 5, 20].map(full.move)], [1, 2, 3, 4], "gaps close when the numbers run out");
  assert.equal(placeStage("first", 0, Array.from({ length: 20 }, (_, i) => i + 1)), null);

  const A = "PROP-2026-00245", B = "PROP-2026-00243";
  const id = (await post("/projects", { name: "Order", manager: "Mira", type: "due-diligence", propertyIds: [A, B] }))[1].id;
  const order = async pid => (await view(id, "Mira")).steps.filter(s => s.propertyId === pid).map(s => `${s.title} ${s.stage}`);
  assert.deepEqual(await order(A), ["Collect documents 1", "Legal check 2", "Survey and site visit 2", "EC and title chain review 3"], "two run in parallel");
  const keyFor = async (title, pid) => (await view(id, "Mira")).steps.find(s => s.title === title && s.propertyId === pid).key;
  const edit = async (title, pid, roles, body) => post(`/projects/${id}/workflow`, { as: "Mira", action: "edit", key: await keyFor(title, pid), title, roles, ...body });
  assert.equal((await edit("Survey and site visit", A, ["Surveyor"], { run: "with", at: 9 }))[0], 400);
  // One after another: the survey now follows the legal check, and what came later moves back, for both properties alike.
  assert.equal((await edit("Survey and site visit", A, ["Surveyor"], { run: "after", at: 2 }))[0], 200);
  assert.deepEqual(await order(A), ["Collect documents 1", "Legal check 2", "Survey and site visit 3", "EC and title chain review 4"]);
  assert.deepEqual(await order(B), ["Collect documents 1", "Legal check 2", "Survey and site visit 2", "EC and title chain review 4"]);
  assert.deepEqual(await order(""), ["Owner review and close 5"]);
  // And back to parallel, this time with the review.
  assert.equal((await edit("Survey and site visit", A, ["Surveyor"], { run: "with", at: 4 }))[0], 200);
  assert.ok((await order(A)).includes("Survey and site visit 4"));
  // A new first step for every property; one added later gets the same order.
  assert.equal((await post(`/projects/${id}/workflow`, { as: "Mira", action: "add", title: "Open file", roles: ["Field worker"], propertyId: "all", run: "first" }))[0], 200);
  assert.deepEqual((await order(B)).slice(0, 2), ["Open file 1", "Collect documents 2"]);
  await post(`/projects/${id}/properties`, { as: "Mira", propertyId: "PROP-2026-00244" });
  assert.deepEqual((await order("PROP-2026-00244")).slice(0, 2), ["Open file 1", "Collect documents 2"]);
});

test("a person's page: roles, open work, and experience both recorded and earned here", async () => {
  const years = (await post("/attributes", { name: "Title work (years)", kind: "experience", valueType: "number" }))[1];
  assert.equal(years.kind, "experience");
  await post("/attributes/people", { person: "Omar", definition: years.code, value: "8" });
  const id = await newProject("Experience job");
  await finish(id, "documents", "Fiona");
  const before = (await get("/attributes"))[1].people.find(p => p.person === "Fiona").done.find(d => d.title === "Collect documents")?.count ?? 0;
  assert.equal((await step(id, "documents", { as: "Mira", action: "approve" }))[0], 200);
  const people = (await get("/attributes"))[1].people, fiona = people.find(p => p.person === "Fiona");
  assert.equal(fiona.done.find(d => d.title === "Collect documents").count, before + 1, "counted once approved");
  assert.ok(fiona.roles.some(r => r.projectId === id && r.role === "Field worker"));
  assert.equal(people.find(p => p.person === "Omar").grants.find(g => g.kind === "experience").value, "8");
});

test("a step on hold that is given to someone else starts afresh when it is resumed", async () => {
  const id = await newProject("Hold job");
  await post(`/projects/${id}/members`, { as: "Mira", name: "Farid", role: "Field worker" });
  await finish(id, "documents", "Fiona");
  await step(id, "documents", { as: "Mira", action: "return", note: "Blurred" });
  await step(id, "documents", { as: "Mira", action: "hold", note: "Leave" });
  assert.equal((await step(id, "documents", { as: "Mira", action: "assign", assignee: "Farid" }))[0], 200);
  assert.equal(of(await view(id, "Mira"), "documents").status, "On hold", "still on hold");
  await step(id, "documents", { as: "Mira", action: "resume" });
  const now = of(await view(id, "Mira"), "documents");
  assert.deepEqual([now.status, now.note, now.submittedBy], ["Not started", "", ""]);
});

test("each organization of the preview has its own properties and everything recorded on them", async () => {
  const call = async (tenant, path, body) => {
    const r = await fetch(base() + path, { method: body ? "POST" : "GET", headers: { "Content-Type": "application/json", "X-Tenant": tenant }, body: body && JSON.stringify(body) });
    return [r.status, await r.json()];
  };
  const code = (await call("demo", "/tenants", { name: "Own lists", as: "@platform" }))[1].code;
  assert.deepEqual((await call(code, "/tasks"))[1].team, []);
  for (const path of ["/properties", "/requests", "/partners", "/rooms", "/property-reports"]) assert.deepEqual((await call(code, path))[1].items, [], path);
  const [, plot] = await call(code, "/properties", { name: "Own plot", type: "Vacant land · Plot", address: "a", owner: "OnlyHere", survey: "1/1" });
  assert.deepEqual((await call(code, "/properties"))[1].items.map(p => p.id), [plot.id]);
  assert.ok(!(await call("demo", "/properties"))[1].items.some(p => p.id === plot.id));
  const title = [`/titles/${plot.id}`, { type: "Sale deed", from: "A", to: "OnlyHere", date: "2020-01-01", evidence: "Deed", actor: "Ravi" }];
  const room = [`/rooms`, { propertyId: plot.id, name: "Own room", purpose: "Sale", actor: "Ravi" }], report = ["/property-reports", { propertyId: plot.id, template: "legal", actor: "Ravi" }];
  const made = {};
  for (const [path, body] of [title, room, report]) { assert.notEqual((await call("demo", path, body))[0], 201, path); const [status, r] = await call(code, path, body); assert.equal(status, 201, JSON.stringify(r)); made[path] = r.id; }
  for (const path of [`/properties/${plot.id}`, `/titles/${plot.id}`, `/passport/${plot.id}`, `/agreements/${plot.id}`, `/rooms/${made["/rooms"]}`, `/property-reports/${made["/property-reports"]}`]) {
    assert.equal((await call("demo", path))[0], 404, path); assert.equal((await call(code, path))[0], 200, path);
  }
  // Numbers go on over all organizations, so no id is given twice.
  const next = (await call("demo", "/properties", { name: "Demo plot", type: "Plot", address: "a", owner: "o", survey: "2" }))[1];
  assert.notEqual(next.id, plot.id);
  assert.equal((await call("gone", "/properties"))[0], 404); assert.equal((await call("gone", "/tenants"))[0], 200, "another one can still be chosen");
});

test("a property's status follows from the steps of its projects", async () => {
  const { propertyState, riskOf, stepsFor } = await import("../server/status.js");
  const s = (status, stage = 1, dueOn = "", title = "S") => ({ status, stage, dueOn, title }), day = "2027-01-10", state = (...lists) => propertyState(lists, day);
  assert.deepEqual(state(), { status: "Not in a project", stage: "" });
  assert.deepEqual(state([]), { status: "Not in a project", stage: "" }, "a project without a step for it says nothing");
  assert.deepEqual(state([s("Not started", 1, "", "A"), s("Not started", 2, "", "B")]), { status: "Not started", stage: "A" });
  assert.deepEqual(state([s("Approved", 1, "", "A"), s("Not started", 2, "", "B"), s("Not started", 2, "", "C")]), { status: "In progress", stage: "B / C" });
  assert.equal(state([s("In progress", 1, "2027-01-09")]).status, "Delayed"); assert.equal(state([s("In progress", 1, "2027-01-10")]).status, "In progress", "due today is not late");
  assert.equal(state([s("On hold", 1), s("In progress", 1, "2027-01-01")]).status, "On hold");
  assert.deepEqual(state([s("Approved", 1, "2020-01-01")]), { status: "Completed", stage: "" });
  assert.equal(state([s("Approved")], [s("Not started", 1, "", "X")]).status, "Not started", "new work after finished work");
  assert.equal(stepsFor([{ propertyId: "A" }, { propertyId: "" }], "A").length, 1); assert.equal(stepsFor([{ propertyId: "B" }, { propertyId: "" }], "A").length, 1);
  assert.deepEqual([riskOf([], false, false), riskOf([], false, true), riskOf([{ severity: "Medium" }], false, true), riskOf([], true, true)], ["Not assessed", "Nothing open", "Medium", "High"]);
});

test("the dashboard, the property and the reports show the real work, and only that of the person's own projects", async () => {
  const plot = (await post("/properties", { name: "Status plot", type: "Vacant land · Plot", address: "a", owner: "o", survey: "1/1" }))[1];
  assert.deepEqual([plot.status, plot.risk, plot.docs], ["Not in a project", "Not assessed", "0"]);
  const now = async () => (await get(`/properties/${plot.id}`))[1];
  const job = (await post("/projects", { name: "Status job", manager: "Mira", type: "patta", propertyIds: [plot.id] }))[1];
  assert.deepEqual([(await now()).status, (await now()).stage], ["Not started", "Collect documents"]);
  for (const [name, role] of [["Fay", "Field worker"], ["Ove", "Owner"], ["Ada", "Advocate"]]) await post(`/projects/${job.id}/members`, { as: "Mira", name, role });
  const act = async (i, as, body) => { const [code, r] = await post(`/projects/${job.id}/steps/${job.steps[i].key}`, { as, ...body }); assert.equal(code, 200, JSON.stringify(r)); };
  await act(0, "Mira", { action: "assign", assignee: "Fay", dueOn: "2020-01-01" });
  assert.equal((await now()).status, "Delayed");
  assert.equal((await get("/properties?status=Delayed"))[1].items.some(p => p.id === plot.id), true);
  const overview = (await get(`/properties/${plot.id}/overview`))[1];
  assert.deepEqual(overview.steps, [{ projectId: job.id, project: "Status job", step: "Collect documents", status: "Not started", assignee: "Fay", dueOn: "2020-01-01", overdue: true }]);
  assert.deepEqual(overview.activity.slice(0, 1).map(a => [a.action, a.what, a.project]), [["Assigned", "Collect documents", "Status job"]]);

  // Fay sees this project on the dashboard; someone who is on no project sees none.
  const board = async who => (await get(`/dashboard?as=${who}`))[1], sum = rows => rows.reduce((n, [, c]) => n + c, 0);
  assert.equal(sum((await board("Fay")).steps), 5); assert.ok((await board("Fay")).activity.some(a => a.project === "Status job"));
  assert.equal(sum((await board("Stranger")).steps), 0); assert.ok(!(await board("Stranger")).activity.some(a => a.projectId));
  assert.ok((await board("Fay")).activity.every(a => !("detail" in a)), "details stay on the project page");

  const doers = ["Fay", "Ada", "Ove", "Fay", "Ove"];
  for (let i = 0; i < 5; i++) {
    if (i) await act(i, "Mira", { action: "assign", assignee: doers[i] });
    await act(i, doers[i], { action: "start" }); await act(i, doers[i], { action: "submit", note: "done" }); await act(i, "Mira", { action: "approve" });
  }
  assert.deepEqual([(await now()).status, (await now()).stage], ["Completed", ""], "by approving the last step, and nothing else");
  assert.ok((await get("/dashboard"))[1].properties.find(([x]) => x === "Completed")[1] >= 1);
  const performance = (await get("/reports?as=Fay"))[1].performance;
  assert.deepEqual(performance.find(r => r.step === "File the patta application"), { step: "File the patta application", approved: 1, averageDays: 0 });
});

test("a request starts one project and then follows it, or is declined with a reason", async () => {
  const A = "PROP-2026-00245", raise = async service => (await post("/requests", { propertyId: A, service }))[1], of = async (id, who = "") => (await get(`/requests?as=${who}`))[1].items.find(r => r.id === id);
  const request = await raise("Property valuation");
  assert.deepEqual([request.status, request.projectType, request.canStart, request.projectId], ["Pending", "valuation", true, ""]);
  assert.equal((await of(request.id, "Fiona")).canStart, false, "an administrator decides");
  const start = body => post("/projects", { name: "Value it", manager: "Mira", type: "valuation", propertyIds: [A], requestId: request.id, ...body });
  assert.equal((await start({ propertyIds: ["PROP-2026-00243"] }))[0], 400, "another property"); assert.equal((await start({ requestId: "REQ-9999" }))[0], 400);
  const [code, job] = await start({}); assert.equal(code, 201); assert.equal(job.requestId, request.id);
  assert.equal((await start({}))[0], 400, "one project for one request");
  assert.deepEqual([(await of(request.id)).status, (await of(request.id)).assignee, (await of(request.id)).projectId], ["Accepted", "Mira", job.id]);
  assert.deepEqual([(await of(request.id, "Stranger")).status, (await of(request.id, "Stranger")).projectId], ["Accepted", ""], "the project is not named to someone outside it");
  assert.equal((await post(`/requests/${request.id}/decline`, { reason: "x" }))[0], 409);
  await post(`/projects/${job.id}/members`, { as: "Mira", name: "Wes", role: "Field worker" });
  const key = job.steps[0].key, act = (as, body) => post(`/projects/${job.id}/steps/${key}`, { as, ...body });
  await act("Mira", { action: "assign", assignee: "Wes" }); await act("Wes", { action: "start" });
  assert.equal((await of(request.id)).status, "In progress");
  const patta = (await post("/service-requests", { propertyId: A, service: "Patta transfer / name transfer" }))[1];
  assert.equal(patta.projectType, "patta");
  assert.equal((await post(`/service-requests/${patta.id}/decline`, { reason: "x", as: "Mira" }))[0], 403); assert.equal((await post(`/service-requests/${patta.id}/decline`, {}))[0], 400);
  const [, no] = await post(`/service-requests/${patta.id}/decline`, { reason: "Outside our area" });
  assert.deepEqual([no.status, no.note, no.canStart], ["Declined", "Outside our area", false]);
  assert.equal((await post("/projects", { name: "X", manager: "Mira", propertyIds: [A], requestId: patta.id }))[0], 400, "declined");
  assert.equal((await post("/requests/REQ-0084/decline", { reason: "x" }))[0], 409, "already completed");
});

test("the work list is what a person has to do or approve, and for a manager everyone's open steps", async () => {
  const { dueGroup } = await import("../server/status.js");
  assert.deepEqual(["", "2027-01-09", "2027-01-10", "2027-01-17", "2027-01-18"].map(d => dueGroup(d, "2027-01-10")), ["No due date", "Overdue", "Today", "This week", "Later"]);
  const job = (await post("/projects", { name: "List job", manager: "Lena", type: "patta", propertyIds: ["PROP-2026-00242"] }))[1];
  for (const [name, role] of [["Walt", "Field worker"], ["Olga", "Owner"]]) await post(`/projects/${job.id}/members`, { as: "Lena", name, role });
  const list = async who => (await get(`/tasks?as=${who}`))[1], act = (i, as, body) => post(`/projects/${job.id}/steps/${job.steps[i].key}`, { as, ...body });
  await act(0, "Lena", { action: "assign", assignee: "Walt", dueOn: "2020-01-01" }); await act(3, "Lena", { action: "assign", assignee: "Walt", dueOn: "2030-01-01" });
  let walt = await list("Walt");
  assert.deepEqual(walt.mine.map(r => [r.step, r.todo, r.overdue]), [["Collect documents", "Do", true], ["Follow up the field inspection", "Waits for the earlier steps", false]], "by due date");
  assert.deepEqual([walt.team, walt.stats.map(s => s[1])], [[], [2, 1, 0, 0]]);
  let lena = await list("Lena"); assert.deepEqual([lena.mine.length, lena.team.length], [0, 5]);
  await act(0, "Walt", { action: "start" }); await act(0, "Walt", { action: "submit", note: "done" });
  lena = await list("Lena"); walt = await list("Walt");
  assert.deepEqual([lena.mine.map(r => r.todo), walt.mine[0].todo, lena.stats[3][1]], [["Approve"], "With the manager", 1]);
  await act(0, "Lena", { action: "approve" });
  assert.deepEqual([(await list("Lena")).team.length, (await list("Walt")).mine.length], [4, 1], "approved steps leave the list");
  assert.deepEqual((await list("Stranger")).mine, []);
});

test("an approved step that is opened again never books a person twice, or someone who has left", async () => {
  const day = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const make = async name => { const [, p] = await post("/projects", { name, manager: "Mira", type: "general" }); await post(`/projects/${p.id}/members`, { name: "Reopen", role: "Field worker" }); return p; };
  const step = (p, body, as = "Mira") => post(`/projects/${p.id}/steps/${p.steps[0].key}`, { as, ...body });
  const first = await make("Reopen 1"), second = await make("Reopen 2"), when = { action: "assign", assignee: "Reopen", startOn: day(700), dueOn: day(702) };
  await step(first, when); await step(first, { action: "start" }, "Reopen"); await step(first, { action: "submit", note: "Done" }, "Reopen"); await step(first, { action: "approve" });
  assert.equal((await step(second, when))[0], 200);
  let [code, p] = await step(first, { action: "return", note: "Again" });
  assert.deepEqual([code, p.steps[0].assignee, p.steps[0].dueOn, p.history[0].detail], [200, "Reopen", "", "Again · Dates removed: other work on those days"]);
  await step(first, { action: "submit", note: "Done" }, "Reopen"); await step(first, { action: "approve" });
  await post(`/projects/${first.id}/members`, { as: "Mira", name: "Reopen", role: "Field worker", remove: true });
  [code, p] = await step(first, { action: "return", note: "Once more" });
  assert.deepEqual([code, p.steps[0].assignee, p.history[0].detail], [200, "", "Once more · Reopen no longer fits this step"]);
});

test("a project never has more than 99 steps, whichever way they come", async () => {
  const ids = [];
  for (let i = 0; i < 25; i++) ids.push((await post("/properties", { name: `Limit ${i}`, type: "Vacant land · Plot", address: "A", owner: "O", survey: "1" }))[1].id);
  assert.equal((await post("/projects", { name: "Limit", manager: "Mira", type: "due-diligence", propertyIds: ids }))[0], 409);
  const [code, p] = await post("/projects", { name: "Limit", manager: "Mira", type: "due-diligence", propertyIds: ids.slice(0, 24) });
  assert.deepEqual([code, p.steps.length], [201, 97]);
  assert.deepEqual(await post(`/projects/${p.id}/properties`, { propertyId: ids[24] }), [409, { error: "A project can have 99 steps" }]);
});

test("a person without an account is on the team, and the manager records their work; another manager approves", async () => {
  assert.deepEqual(await post("/people", { as: "Mira", name: "Ravi Outside" }), [403, { error: "Only an administrator can do this" }]);
  assert.equal((await post("/people", { name: "Ravi Outside", email: "not an address" }))[0], 400);
  const [code, ravi] = await post("/people", { name: "Ravi Outside", email: "ravi@example.com", phone: "+91 98400 00000", organization: "Ravi & Co" });
  assert.deepEqual([code, ravi.name, ravi.active], [201, "Ravi Outside", true]);
  assert.equal((await post("/people", { name: "ravi outside" }))[0], 400, "the same name again");
  assert.deepEqual(await post("/projects", { name: "X", manager: "Ravi Outside" }), [400, { error: "The project manager needs an account" }]);
  let [, p] = await post("/projects", { name: "Outside help", manager: "Mira", type: "general" });
  for (const [name, role] of [["Ravi Outside", "Field worker"], ["Maya", "Project manager"]]) [, p] = await post(`/projects/${p.id}/members`, { name, role });
  const key = p.steps[0].key, step = (who, body) => post(`/projects/${p.id}/steps/${key}`, { as: who, ...body });
  await step("Mira", { action: "assign", assignee: "Ravi Outside" });
  [, p] = await get(`/projects/${p.id}${as("Mira")}`);
  assert.deepEqual([p.steps[0].actions.includes("start"), p.steps[0].onBehalf, p.outside[0].phone], [true, true, "+91 98400 00000"]);
  assert.equal((await get(`/projects/${p.id}${as("Ravi Outside")}`))[1].outside[0].phone, undefined, "contact details are for managers");
  await step("Mira", { action: "start" });
  [, p] = await step("Mira", { action: "submit", note: "Collected at the taluk office" });
  assert.deepEqual([p.steps[0].submittedBy, p.steps[0].recordedBy, p.history[0].detail], ["Ravi Outside", "Mira", "For Ravi Outside · Collected at the taluk office"]);
  assert.equal((await step("Mira", { action: "approve" }))[0], 409, "the one who recorded it does not approve it");
  assert.equal((await step("Maya", { action: "approve" }))[0], 200);
  const [, people] = await get("/attributes");
  const row = people.people.find(x => x.person === "Ravi Outside");
  assert.deepEqual([row.outside.organization, row.done], ["Ravi & Co", [{ title: "Collect documents", count: 1 }]]);
  // No longer active: stays on the team, but cannot be added anywhere.
  await post(`/people/${ravi.id}`, { ...ravi, active: false });
  const [, other] = await post("/projects", { name: "Later", manager: "Mira", type: "general" });
  assert.deepEqual(await post(`/projects/${other.id}/members`, { as: "Mira", name: "Ravi Outside", role: "Field worker" }), [400, { error: "Choose a person from the list" }]);
  assert.equal((await post("/people/999", {}))[0], 404);
});

test("a checklist is ticked when the step is submitted, an approver role approves, and work can wait for an outside office", async () => {
  const [, type] = await post("/project-types", { name: "Patta filing", steps: [
    { title: "Papers", roles: ["Field worker"], stage: 1, scope: "project", days: 0 },
    { title: "File at the taluk", roles: ["Field worker"], stage: 2, scope: "project", approver: "Advocate", checks: [{ text: "Form signed by the owner" }, { text: "Fee receipt", required: false }] }] });
  assert.equal((await post("/project-types", { name: "Bad", steps: [{ title: "A", roles: ["Owner"], stage: 1, approver: "Project manager" }] }))[0], 400);
  assert.equal((await post("/project-types", { name: "Bad", steps: [{ title: "A", roles: ["Owner"], stage: 1, checks: [{ text: " " }] }] }))[0], 400);
  let [, p] = await post("/projects", { name: "Taluk", manager: "Mira", type: type.code });
  for (const [name, role] of [["Tara", "Field worker"], ["Adi", "Advocate"]]) [, p] = await post(`/projects/${p.id}/members`, { as: "Mira", name, role });
  const [papers, file] = p.steps, act = (s, who, body) => post(`/projects/${p.id}/steps/${s.key}`, { as: who, ...body });
  for (const s of [papers, file]) await act(s, "Mira", { action: "assign", assignee: "Tara" });
  await act(papers, "Tara", { action: "start" }); await act(papers, "Tara", { action: "submit", note: "Done" }); await act(papers, "Mira", { action: "approve" });
  await act(file, "Tara", { action: "start" });
  // The taluk office has the application: Tara is free for other work, and nothing is overdue on her.
  assert.equal((await act(file, "Tara", { action: "outside", office: "", filedOn: today() }))[0], 400);
  assert.equal((await act(file, "Tara", { action: "outside", office: "Taluk office", filedOn: "2099-01-01" }))[0], 400);
  [, p] = await act(file, "Tara", { action: "outside", office: "Taluk office, Tambaram", reference: "PT/2026/118", filedOn: "2026-12-01", expectedOn: "2026-12-10" });
  const out = p.steps[1];
  assert.deepEqual([out.status, out.outside.reference, out.overdue, out.actions], ["Waiting outside", "PT/2026/118", false, ["back"]]);
  assert.equal(out.officeLate, today() > "2026-12-10");
  assert.equal((await act(file, "Tara", { action: "submit", note: "x" }))[0], 409, "not while the office has it");
  [, p] = await act(file, "Tara", { action: "back", note: "Order received" });
  assert.deepEqual([p.steps[1].status, p.steps[1].outside, p.history[0].detail], ["In progress", null, "Taluk office, Tambaram · Order received"]);
  assert.deepEqual(await act(file, "Tara", { action: "submit", note: "Filed", done: [1] }), [400, { error: "Tick every required item of the checklist first" }]);
  assert.equal((await act(file, "Tara", { action: "submit", note: "Filed", done: [5] }))[0], 400);
  [, p] = await act(file, "Tara", { action: "submit", note: "Filed", done: [0] });
  assert.deepEqual(p.steps[1].checks.map(c => [c.text, !!c.doneBy]), [["Form signed by the owner", true], ["Fee receipt", false]]);
  // The advocate approves, not the manager; the manager can still send it back.
  [, p] = await get(`/projects/${p.id}${as("Mira")}`);
  assert.deepEqual(p.steps[1].actions.filter(a => a !== "assign"), ["return"]);
  assert.equal((await act(file, "Mira", { action: "approve" }))[0], 409);
  assert.equal((await act(file, "Adi", { action: "approve" }))[0], 200);
});

test("the pre-defined types ask for the documents a careful advocate would not skip", async () => {
  const [, p] = await post("/projects", { name: "Checks", manager: "Mira", type: "general" });
  assert.deepEqual(p.steps[0].checks.filter(c => c.required).map(c => c.text), ["Sale deed and the parent documents for 30 years", "Encumbrance certificate for 30 years", "Patta, chitta and adangal extracts", "Identity proof of the owner"]);
});
