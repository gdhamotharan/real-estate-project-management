// Deed and document drafting: templates, and the details saved for each property and document type.
import { toggles } from "../src/agreement/fields.js";
import { documentTypes, findType } from "../src/drafting/types.js";
import { builtInTemplates } from "../src/drafting/templates.js";
import { scanned, scannedNote } from "./agreement-sample.js";

const SAMPLE = "PROP-2026-00245";
// Property and boundary details that carry over to any document about the sample property.
const propertyKeys = ["siteType", "plotNo", "street", "locality", "city", "landArea", "building", "surveyNo", "newSurveyNo", "pattaNo", "village", "taluk", "district", "north", "south", "east", "west", "northFt", "southFt", "eastFt", "westFt"];

const blankFor = p => ({
  vendorTitle: "Mr.", vendorName: p.owner, vendorRelation: "son of", vendorPronoun: "he",
  poaTitle: "Mr.", poaRelation: "son of", buyerTitle: "Mr.", buyerRelation: "son of",
  siteType: "vacant house site", city: "Chennai", locality: p.village, village: p.village, taluk: p.taluk, district: p.district,
  newSurveyNo: p.survey, deedSro: p.sro, advanceMode: "cheque", hasPoa: false, hasBuilder: false, hasFlat: false,
});

export function agreementRoutes(app, db, store) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const find = req => db.properties.find(p => p.id === req.params.id);
  const typeOf = v => findType(typeof v === "string" && v ? v : "sale-agreement");
  const allTemplates = () => [...builtInTemplates, ...store.templates()];

  const initial = (p, type) => {
    if (p.id !== SAMPLE) return blankFor(p);
    // The scanned agreement is between the earlier parties; other documents start from the current owner.
    if (type.id === "sale-agreement") return scanned;
    return { ...blankFor(p), ...Object.fromEntries(propertyKeys.map(k => [k, scanned[k]])) };
  };

  // Only simple text and tick boxes are kept, so custom template fields are allowed too.
  const clean = body => Object.fromEntries(Object.entries(body ?? {})
    .filter(([k]) => /^[A-Za-z]\w{0,40}$/.test(k))
    .slice(0, 200)
    .map(([k, v]) => [k, toggles.includes(k) || /^has[A-Z]/.test(k) ? v === true : typeof v === "string" ? v.slice(0, 2000) : ""]));

  app.get("/api/agreements/:id", (req, res) => {
    const p = find(req), type = typeOf(req.query.type);
    if (!p) return fail(res, 404, "Property not found");
    if (!type) return fail(res, 400, "Unknown document type");
    const saved = store.draft(`${p.id}/${type.id}`);
    res.json({
      values: saved?.values ?? initial(p, type),
      templateId: saved?.templateId ?? "",
      note: !saved && p.id === SAMPLE && type.id === "sale-agreement" ? scannedNote : "",
    });
  });

  app.post("/api/agreements/:id", (req, res) => {
    const p = find(req), type = typeOf(req.query.type);
    if (!p) return fail(res, 404, "Property not found");
    if (!type) return fail(res, 400, "Unknown document type");
    const { templateId, ...rest } = req.body ?? {};
    const known = allTemplates().some(t => t.id === templateId && t.type === type.id);
    const draft = { values: clean(rest), templateId: known ? templateId : "" };
    store.saveDraft(`${p.id}/${type.id}`, draft);
    res.json(draft);
  });

  app.get("/api/doc-templates", (req, res) => res.json({ types: documentTypes, templates: allTemplates(), defaults: {} }));

  const read = body => {
    const type = findType(body?.type);
    const name = typeof body?.name === "string" ? body.name.trim().slice(0, 100) : "";
    const text = typeof body?.body === "string" ? body.body.trim() : "";
    if (!type) return { error: "Unknown document type" };
    if (!name) return { error: "Name the template" };
    if (!text) return { error: "The template is empty" };
    if (text.length > 30000) return { error: "The template is too long" };
    return { template: { type: type.id, name, body: text, builtIn: false } };
  };

  app.post("/api/doc-templates", (req, res) => {
    const { error, template } = read(req.body);
    if (error) return fail(res, 400, error);
    const number = Math.max(0, ...store.all.templates().map(t => Number(t.id.slice(7)))) + 1;
    const created = { id: `custom-${number}`, ...template };
    store.saveTemplate(created);
    res.status(201).json(created);
  });

  // Built-in templates cannot be changed or removed; copy them instead.
  app.post("/api/doc-templates/:id", (req, res) => {
    const existing = store.templates().find(t => t.id === req.params.id);
    if (!existing) return fail(res, 404, "Only your own templates can be changed");
    if (req.body?.remove === true) {
      store.removeTemplate(existing.id);
      return res.json({ removed: existing.id });
    }
    const { error, template } = read({ ...req.body, type: existing.type });
    if (error) return fail(res, 400, error);
    const updated = { id: existing.id, ...template };
    store.saveTemplate(updated);
    res.json(updated);
  });
}
