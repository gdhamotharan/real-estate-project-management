import { test } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../server/app.js";

const server = createApp().listen(0, "127.0.0.1");
await new Promise(r => server.once("listening", r));
const base = () => `http://127.0.0.1:${server.address().port}/api`;
const get = async path => { const r = await fetch(base() + path); return [r.status, await r.json()]; };
const post = async (path, body) => { const r = await fetch(base() + path, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }); return [r.status, await r.json()]; };
test.after(() => server.close());
for (const name of ["Mira", "Dev", "Tara"]) await post("/people", { name, account: true });

test("an administrator adds a role, says what it must hold, and steps made for the role ask for it", async () => {
  const [, start] = await get("/catalogue");
  assert.deepEqual(start.roles.filter(r => r.standard).map(r => r.name), ["Project manager", "Owner", "Field worker", "Advocate", "Surveyor", "Property valuer", "Bank valuer", "Other worker"]);
  assert.equal((await post("/catalogue/roles", { name: "Deed writer", as: "Mira" }))[0], 403);
  assert.equal((await post("/catalogue/roles", { name: "" }))[0], 400);
  const [made, withRole] = await post("/catalogue/roles", { name: "Deed writer", description: "Drafts deeds for registration" });
  assert.equal(made, 201);
  assert.deepEqual(withRole.roles.at(-1), { name: "Deed writer", description: "Drafts deeds for registration", standard: false, needs: [], people: 0 });
  assert.match((await post("/catalogue/roles", { name: "deed WRITER" }))[1].error, /already in the list/);

  // The role must hold a licence; a role cannot ask for a skill that is not defined.
  const [, skill] = await post("/attributes", { name: "Deed writer licence", kind: "certification", valueType: "flag" });
  assert.match((await post("/catalogue/roles", { name: "Deed writer", needs: [{ skill: "nope" }] }))[1].error, /skill or certificate that is defined/);
  const [changed, mapped] = await post("/catalogue/roles", { name: "Deed writer", description: "Drafts deeds", needs: [{ skill: skill.code }] });
  assert.equal(changed, 200);
  assert.deepEqual(mapped.roles.at(-1).needs, [{ skill: skill.code, minimum: "" }]);
  assert.match((await post("/catalogue/roles", { name: "Project manager", needs: [{ skill: skill.code }] }))[1].error, /chosen by an administrator/);
  // A pre-defined role can be given needs too, but cannot be removed.
  assert.equal((await post("/catalogue/roles", { name: "Advocate", needs: [{ skill: skill.code }] }))[0], 200);
  assert.equal((await post("/catalogue/roles/Advocate/remove", {}))[0], 409);
  assert.equal((await post("/catalogue/roles", { name: "Advocate", needs: [] }))[0], 200);
  // The skill is asked for by a role, so it stays.
  assert.match((await post(`/attributes/${skill.code}/remove`, {}))[1].error, /role or a task needs this/);

  // A task of the organization's own, for that role.
  assert.match((await post("/catalogue/tasks", { title: "Legal check", roles: ["Advocate"] }))[1].error, /already in the list/);
  assert.match((await post("/catalogue/tasks", { title: "Draft the sale deed", roles: [] }))[1].error, /who can do this step/);
  const [taskMade, withTask] = await post("/catalogue/tasks", { title: "Draft the sale deed", roles: ["Deed writer"], days: 3, checks: [{ text: "Stamp duty worked out", required: true }] });
  assert.equal(taskMade, 201);
  const task = withTask.tasks.find(t => t.title === "Draft the sale deed");
  assert.deepEqual({ code: task.code, roles: task.roles, days: task.days, standard: task.standard, checks: task.checks }, { code: "draft-the-sale-deed", roles: ["Deed writer"], days: 3, standard: false, checks: [{ text: "Stamp duty worked out", required: true }] });
  assert.ok(withTask.tasks.find(t => t.title === "Collect documents").standard);
  assert.equal((await post("/catalogue/tasks", { code: "collect-documents", title: "Changed", roles: ["Owner"] }))[0], 409);
  assert.equal((await post("/catalogue/tasks", { code: task.code, title: "Draft the sale deed", roles: ["Deed writer"], days: 4 }))[1].tasks.find(t => t.code === task.code).days, 4);

  // In a project the manager is offered the tasks, and a step for the role asks for what the role must hold.
  const [, p] = await post("/projects", { name: "Catalogue job", manager: "Mira", propertyIds: [] });
  const [, seen] = await get(`/projects/${p.id}?as=Mira`);
  assert.ok(seen.roles.includes("Deed writer") && seen.tasks.some(t => t.code === task.code));
  const [, added] = await post(`/projects/${p.id}/workflow`, { as: "Mira", action: "add", title: task.title, roles: task.roles, stage: 5, days: task.days, checks: task.checks });
  const step = added.steps.find(s => s.title === "Draft the sale deed");
  assert.deepEqual(step.requires.map(n => [n.role, n.skill]), [["Deed writer", skill.code]]);
  // Dev has no licence: he can join the team in the role but is not offered the step; Tara holds it.
  await post("/attributes/people", { person: "Tara", definition: skill.code });
  for (const name of ["Dev", "Tara"]) assert.equal((await post(`/projects/${p.id}/members`, { as: "Mira", name, role: "Deed writer" }))[0], 200);
  assert.match((await post(`/projects/${p.id}/steps/${step.key}`, { as: "Mira", action: "assign", assignee: "Dev" }))[1].error, /Deed writer licence/);
  assert.equal((await post(`/projects/${p.id}/steps/${step.key}`, { as: "Mira", action: "assign", assignee: "Tara" }))[0], 200);

  // In use, the role stays; the task can go, and the step made from it is kept.
  assert.match((await post("/catalogue/roles/Deed%20writer/remove", {}))[1].error, /in use/);
  assert.equal((await post(`/catalogue/tasks/${task.code}/remove`, {}))[0], 200);
  assert.equal((await post("/catalogue/tasks/collect-documents/remove", {}))[0], 409);
  assert.ok((await get(`/projects/${p.id}?as=Mira`))[1].steps.some(s => s.title === "Draft the sale deed"));
  assert.equal((await get("/catalogue?as=Mira"))[0], 403);
});
