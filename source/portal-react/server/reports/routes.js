// Report Builder API and its approval workflow.
//   Draft → In review → Approved → Finalized (→ Superseded by a later revision)
//                    ↘ Changes requested → In review
// There is no sign-in yet, so the names in the workflow are typed, not authenticated.
import { year } from "../clock.js";
import { findTemplate, templates } from "./templates.js";
import { buildContent, records, sourceNames } from "./content.js";

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const same = (a, b) => a.trim().toLowerCase() === b.trim().toLowerCase();
const editable = ["Draft", "Changes requested"];

export function reportRoutes(app, { store, find, isSeeded }) {
  const fail = (res, code, error) => res.status(code).json({ error });

  // Validates what the author chose. Returns { error } or the cleaned draft.
  const read = body => {
    const property = find(text(body?.propertyId)), template = findTemplate(text(body?.template));
    if (!property) return { error: "Choose a registered property" };
    if (!template) return { error: "Choose a report template" };
    const known = template.sections.map(s => s.id), available = sourceNames(records(property, isSeeded(property.id)));
    return {
      property, template,
      draft: {
        propertyId: property.id, template: template.id, templateVersion: template.version,
        title: text(body.title) || template.name,
        sections: Array.isArray(body.sections) ? known.filter(id => body.sections.includes(id)) : known,
        sources: Array.isArray(body.sources) ? available.filter(n => body.sources.includes(n)) : [],
        notes: { opinion: text(body.notes?.opinion, 4000), assumptions: text(body.notes?.assumptions, 4000), limitations: text(body.notes?.limitations, 4000) },
        revisionNotes: text(body.revisionNotes, 1000),
      },
    };
  };
  const build = (property, template, r) => buildContent({ property, template, seeded: isSeeded(property.id), sections: r.sections, sources: r.sources, notes: r.notes });

  // While a report can be edited its content follows the records; after submission it is frozen.
  const view = r => {
    const property = find(r.propertyId);
    const content = r.snapshot ?? (property ? build(property, findTemplate(r.template), r) : null);
    const { snapshot, ...rest } = r;
    return { ...rest, content, history: store.history(r.id) };
  };
  const summary = r => ({ id: r.id, propertyId: r.propertyId, propertyName: r.snapshot?.propertyName ?? find(r.propertyId)?.name ?? "—", template: r.template, title: r.title, revision: r.revision, status: r.status, createdBy: r.createdBy, createdAt: r.createdAt, finalizedAt: r.finalizedAt });

  const now = () => new Date().toISOString();
  const entry = (reportId, actor, action, comment = "") => ({ reportId, at: now(), actor, action, comment });
  const nextId = () => `PRB-${year()}-${String(Math.max(0, ...store.all.reports().map(r => Number(r.id.slice(-4)))) + 1).padStart(4, "0")}`;

  app.get("/api/report-templates", (req, res) => res.json(templates));

  app.get("/api/property-reports", (req, res) => {
    const propertyId = text(req.query.propertyId), status = text(req.query.status);
    const items = store.reports().filter(r => (!propertyId || r.propertyId === propertyId) && (!status || r.status === status)).map(summary).reverse();
    res.json({ items, persistent: store.persistent });
  });

  app.get("/api/property-reports/:id", (req, res) => {
    const r = store.report(req.params.id);
    return r ? res.json(view(r)) : fail(res, 404, "Report not found");
  });

  app.post("/api/report-preview", (req, res) => {
    const { error, property, template, draft } = read(req.body);
    if (error) return fail(res, 400, error);
    res.json({ content: build(property, template, draft), documents: sourceNames(records(property, isSeeded(property.id))) });
  });

  app.post("/api/property-reports", (req, res) => {
    const { error, draft } = read(req.body), actor = text(req.body?.actor);
    if (error) return fail(res, 400, error);
    if (!actor) return fail(res, 400, "Enter your name");
    const report = { id: nextId(), ...draft, revision: 1, status: "Draft", createdBy: actor, createdAt: now() };
    store.save([report], [entry(report.id, actor, "Created")]);
    res.status(201).json(view(report));
  });

  app.post("/api/property-reports/:id", (req, res) => {
    const report = store.report(req.params.id), actor = text(req.body?.actor);
    if (!report) return fail(res, 404, "Report not found");
    if (!editable.includes(report.status)) return fail(res, 409, "This report can no longer be edited");
    if (!actor) return fail(res, 400, "Enter your name");
    const { error, draft } = read({ ...req.body, propertyId: report.propertyId, template: report.template });
    if (error) return fail(res, 400, error);
    const updated = { ...report, ...draft };
    store.save([updated], [entry(report.id, actor, "Edited")]);
    res.json(view(updated));
  });

  const actions = {
    submit: { from: editable, run(r, actor, body) {
      const reviewer = text(body.reviewer);
      if (!reviewer) return { error: "Choose a reviewer" };
      if (same(reviewer, actor) || same(reviewer, r.createdBy)) return { error: "The reviewer must be someone other than the author" };
      const property = find(r.propertyId);
      if (!property) return { error: "Property not found" };
      return { change: { status: "In review", reviewer, submittedBy: actor, snapshot: build(property, findTemplate(r.template), r) }, action: "Submitted for review", comment: `Reviewer: ${reviewer}` };
    } },
    approve: { from: ["In review"], run(r, actor, body) {
      if (!same(actor, r.reviewer)) return { error: "Only the assigned reviewer can decide" };
      return { change: { status: "Approved", reviewedBy: actor, reviewedAt: now() }, action: "Approved", comment: text(body.comment, 1000) };
    } },
    reject: { from: ["In review"], run(r, actor, body) {
      const comment = text(body.comment, 1000);
      if (!same(actor, r.reviewer)) return { error: "Only the assigned reviewer can decide" };
      if (!comment) return { error: "Say what needs to change" };
      return { change: { status: "Changes requested", snapshot: undefined }, action: "Changes requested", comment };
    } },
    finalize: { from: ["Approved"], run: () => ({ change: { status: "Finalized", finalizedAt: now() }, action: "Finalized" }) },
  };

  app.post("/api/property-reports/:id/:action", (req, res) => {
    const report = store.report(req.params.id), { action } = req.params;
    const actor = text(req.body?.actor);
    if (!report) return fail(res, 404, "Report not found");
    if (!actor) return fail(res, 400, "Enter your name");

    if (action === "revise") {
      if (report.status !== "Finalized") return fail(res, 409, "Only a finalized report can be revised");
      const note = text(req.body.comment, 1000);
      if (!note) return fail(res, 400, "Say why a revision is needed");
      if (store.reports().some(r => r.previousId === report.id)) return fail(res, 409, "A revision of this report already exists");
      const { snapshot, reviewer, reviewedBy, reviewedAt, finalizedAt, submittedBy, ...keep } = report;
      const next = { ...keep, id: nextId(), revision: report.revision + 1, previousId: report.id, status: "Draft", createdBy: actor, createdAt: now(), revisionNotes: note };
      store.save([next], [entry(next.id, actor, "Created", `Revision of ${report.id}: ${note}`)]);
      return res.status(201).json(view(next));
    }

    const step = Object.hasOwn(actions, action) ? actions[action] : null;
    if (!step) return fail(res, 404, "Unknown action");
    if (!step.from.includes(report.status)) return fail(res, 409, "That step is not allowed for this report's status");
    const result = step.run(report, actor, req.body);
    if (result.error) return fail(res, 400, result.error);

    const updated = { ...report, ...result.change };
    const changed = [updated], entries = [entry(report.id, actor, result.action, result.comment)];
    if (action === "finalize" && report.previousId) {
      const old = store.report(report.previousId);
      if (old) {
        changed.push({ ...old, status: "Superseded" });
        entries.push(entry(old.id, actor, "Superseded", `Replaced by ${report.id}`));
      }
    }
    store.save(changed, entries);
    res.json(view(updated));
  });
}
