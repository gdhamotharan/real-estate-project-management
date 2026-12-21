// Durable storage for reports, registered properties, document templates and drafts, using Node's built-in SQLite.
import { mkdirSync, readFileSync, readdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync } from "node:sqlite";

const migrations = new URL("../db/migrations/", import.meta.url);

export function sqliteStore(file) {
  mkdirSync(dirname(file), { recursive: true });
  const db = new DatabaseSync(file);
  db.exec("PRAGMA foreign_keys = ON; CREATE TABLE IF NOT EXISTS migrations (name TEXT PRIMARY KEY)");

  const transaction = work => {
    db.exec("BEGIN");
    try {
      work();
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  };

  const done = new Set(db.prepare("SELECT name FROM migrations").all().map(r => r.name));
  for (const name of readdirSync(migrations).filter(f => f.endsWith(".sql")).sort()) {
    if (done.has(name)) continue;
    transaction(() => {
      db.exec(readFileSync(new URL(name, migrations), "utf8"));
      db.prepare("INSERT INTO migrations (name) VALUES (?)").run(name);
    });
  }

  const parse = row => JSON.parse(row.data);
  const logProject = entry => db.prepare("INSERT INTO project_log (project_id, at, actor, step, action, detail) VALUES (?, ?, ?, ?, ?, ?)").run(entry.projectId, entry.at, entry.actor, entry.step, entry.action, entry.detail);
  return {
    persistent: true,
    attributeDefs: () => db.prepare("SELECT code, tenant, name, kind, value_type AS valueType, choices, has_expiry AS hasExpiry FROM attribute_definitions ORDER BY name").all()
      .map(r => ({ ...r, choices: JSON.parse(r.choices), hasExpiry: !!r.hasExpiry })),
    saveAttributeDef: d => {
      db.prepare(`INSERT INTO attribute_definitions (code, tenant, name, kind, value_type, choices, has_expiry) VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT (code) DO UPDATE SET name = excluded.name, kind = excluded.kind, value_type = excluded.value_type, choices = excluded.choices, has_expiry = excluded.has_expiry`)
        .run(d.code, d.tenant, d.name, d.kind, d.valueType, JSON.stringify(d.choices ?? []), d.hasExpiry ? 1 : 0);
    },
    removeAttributeDef: code => { db.prepare("DELETE FROM attribute_definitions WHERE code = ?").run(code); },
    grants: () => db.prepare("SELECT id, tenant, person, definition, value, valid_from AS validFrom, valid_to AS validTo, reference FROM person_attributes ORDER BY id").all().map(r => ({ ...r })),
    saveGrant: g => Number(db.prepare("INSERT INTO person_attributes (tenant, person, definition, value, valid_from, valid_to, reference) VALUES (?, ?, ?, ?, ?, ?, ?)")
      .run(g.tenant, g.person, g.definition, g.value, g.validFrom, g.validTo, g.reference).lastInsertRowid),
    removeGrant: id => { db.prepare("DELETE FROM person_attributes WHERE id = ?").run(id); },
    requests: () => db.prepare("SELECT kind, data FROM requests ORDER BY id").all().map(r => ({ kind: r.kind, row: parse(r) })),
    saveRequest: (kind, row) => { db.prepare("INSERT INTO requests (id, kind, data) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(row.id, kind, JSON.stringify(row)); },
    people: () => db.prepare("SELECT id, data FROM people ORDER BY id").all().map(r => ({ ...parse(r), id: r.id })),
    savePerson: p => {
      if (p.id) { db.prepare("UPDATE people SET data = ? WHERE id = ?").run(JSON.stringify(p), p.id); return p.id; }
      return Number(db.prepare("INSERT INTO people (tenant, data) VALUES (?, ?)").run(p.tenant, JSON.stringify(p)).lastInsertRowid);
    },
    holidays: () => db.prepare("SELECT tenant, day, name FROM holidays ORDER BY day").all().map(r => ({ ...r })),
    saveHoliday: h => { db.prepare("INSERT INTO holidays (tenant, day, name) VALUES (?, ?, ?)").run(h.tenant, h.day, h.name); },
    removeHoliday: h => { db.prepare("DELETE FROM holidays WHERE tenant = ? AND day = ?").run(h.tenant, h.day); },
    tenants: () => db.prepare("SELECT code, name FROM tenants ORDER BY name").all().map(r => ({ ...r })),
    saveTenant: t => { db.prepare("INSERT INTO tenants (code, name) VALUES (?, ?) ON CONFLICT (code) DO UPDATE SET name = excluded.name").run(t.code, t.name); },
    catalogue: () => db.prepare("SELECT data FROM catalogue ORDER BY kind, code").all().map(parse),
    saveCatalogue: e => { db.prepare("INSERT INTO catalogue (tenant, kind, code, data) VALUES (?, ?, ?, ?) ON CONFLICT (tenant, kind, code) DO UPDATE SET data = excluded.data").run(e.tenant, e.kind, e.code, JSON.stringify(e)); },
    removeCatalogue: e => { db.prepare("DELETE FROM catalogue WHERE tenant = ? AND kind = ? AND code = ?").run(e.tenant, e.kind, e.code); },
    projectTypes: () => db.prepare("SELECT data FROM project_types ORDER BY code").all().map(parse),
    saveProjectType: type => { db.prepare("INSERT INTO project_types (code, data) VALUES (?, ?) ON CONFLICT (code) DO UPDATE SET data = excluded.data").run(type.code, JSON.stringify(type)); },
    removeProjectType: code => { db.prepare("DELETE FROM project_types WHERE code = ?").run(code); },
    projects: () => db.prepare("SELECT data FROM projects ORDER BY id").all().map(parse),
    projectLog: projectId => db.prepare("SELECT project_id AS projectId, at, actor, step, action, detail FROM project_log WHERE project_id = ? ORDER BY seq").all(projectId).map(r => ({ ...r })),
    saveProject(project, entry) {
      transaction(() => {
        db.prepare("INSERT INTO projects (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(project.id, JSON.stringify(project));
        logProject(entry);
      });
    },
    // The plan of a project (server/plan): one record for each project, and who changed what.
    plan: projectId => { const row = db.prepare("SELECT data FROM plans WHERE project_id = ?").get(projectId); return row ? parse(row) : null; },
    planLog: projectId => db.prepare("SELECT project_id AS projectId, at, actor, area, action, detail FROM plan_log WHERE project_id = ? ORDER BY seq").all(projectId).map(r => ({ ...r })),
    savePlan(plan, entry) {
      transaction(() => {
        db.prepare("INSERT INTO plans (project_id, data) VALUES (?, ?) ON CONFLICT (project_id) DO UPDATE SET data = excluded.data").run(plan.projectId, JSON.stringify(plan));
        db.prepare("INSERT INTO plan_log (project_id, at, actor, area, action, detail) VALUES (?, ?, ?, ?, ?, ?)").run(entry.projectId, entry.at, entry.actor, entry.area, entry.action, entry.detail);
      });
    },
    // Competing projects, each with its surveys, kept whole.
    competitors: () => db.prepare("SELECT data FROM competitors ORDER BY id").all().map(parse),
    saveCompetitor: c => { db.prepare("INSERT INTO competitors (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(c.id, JSON.stringify(c)); },
    pricingRequests: () => db.prepare("SELECT data FROM pricing_requests ORDER BY id").all().map(parse),
    savePricingRequest: (r, entry) => {
      db.prepare("INSERT INTO pricing_requests (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(r.id, JSON.stringify(r));
      if (entry) db.prepare("INSERT INTO pricing_log (request_id, data) VALUES (?, ?)").run(entry.requestId, JSON.stringify(entry));
    },
    pricingLog: id => db.prepare("SELECT data FROM pricing_log WHERE request_id = ? ORDER BY seq").all(id).map(parse),
    pricingSettings: tenant => { const row = db.prepare("SELECT data FROM pricing_settings WHERE tenant = ?").get(tenant); return row ? parse(row) : null; },
    savePricingSettings: (tenant, s) => { db.prepare("INSERT INTO pricing_settings (tenant, data) VALUES (?, ?) ON CONFLICT (tenant) DO UPDATE SET data = excluded.data").run(tenant, JSON.stringify(s)); },
    pricingImports: () => db.prepare("SELECT data FROM pricing_imports ORDER BY id").all().map(parse),
    savePricingImport: b => { db.prepare("INSERT INTO pricing_imports (id, data) VALUES (?, ?)").run(b.id, JSON.stringify(b)); },
    pricingReports: requestId => db.prepare("SELECT data FROM pricing_reports WHERE request_id = ? ORDER BY version").all(requestId).map(parse),
    landParcels: () => db.prepare("SELECT data FROM land_parcels ORDER BY id").all().map(parse),
    saveLandParcel: (p, entry) => {
      db.prepare("INSERT INTO land_parcels (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(p.id, JSON.stringify(p));
      if (entry) db.prepare("INSERT INTO land_log (parcel_id, data) VALUES (?, ?)").run(entry.parcelId, JSON.stringify(entry));
    },
    landLog: id => db.prepare("SELECT data FROM land_log WHERE parcel_id = ? ORDER BY seq").all(id).map(parse),
    landOwners: () => db.prepare("SELECT data FROM land_owners ORDER BY id").all().map(parse),
    saveLandOwner: o => { db.prepare("INSERT INTO land_owners (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(o.id, JSON.stringify(o)); },
    landSettings: tenant => { const row = db.prepare("SELECT data FROM land_settings WHERE tenant = ?").get(tenant); return row ? parse(row) : null; },
    saveLandSettings: (tenant, s) => { db.prepare("INSERT INTO land_settings (tenant, data) VALUES (?, ?) ON CONFLICT (tenant) DO UPDATE SET data = excluded.data").run(tenant, JSON.stringify(s)); },
    opportunities: () => db.prepare("SELECT data FROM opportunities ORDER BY id").all().map(parse),
    siteVisits: () => db.prepare("SELECT data FROM site_visits ORDER BY id").all().map(parse),
    saveSiteVisit: v => { db.prepare("INSERT INTO site_visits (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(v.id, JSON.stringify(v)); },
    saveOpportunity: (o, entry) => {
      db.prepare("INSERT INTO opportunities (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(o.id, JSON.stringify(o));
      if (entry) db.prepare("INSERT INTO opportunity_log (opportunity_id, data) VALUES (?, ?)").run(entry.opportunityId, JSON.stringify(entry));
    },
    opportunityLog: id => db.prepare("SELECT data FROM opportunity_log WHERE opportunity_id = ? ORDER BY seq").all(id).map(parse),
    pricingPhoto: id => { const r = db.prepare("SELECT data, content FROM pricing_photos WHERE id = ?").get(id); return r ? { meta: JSON.parse(r.data), content: Buffer.from(r.content) } : null; },
    savePricingPhoto: (meta, content) => { db.prepare("INSERT INTO pricing_photos (id, request_id, data, content) VALUES (?, ?, ?, ?) ON CONFLICT (id) DO NOTHING").run(meta.id, meta.requestId, JSON.stringify(meta), content); },
    savePricingReport: r => { db.prepare("INSERT INTO pricing_reports (request_id, version, data) VALUES (?, ?, ?)").run(r.requestId, r.version, JSON.stringify(r)); },
    // Photos from site visits: the file once, never replaced.
    photo: id => { const r = db.prepare("SELECT data, content FROM field_photos WHERE id = ?").get(id); return r ? { meta: JSON.parse(r.data), content: Buffer.from(r.content) } : null; },
    savePhoto: (meta, content) => { db.prepare("INSERT INTO field_photos (id, project_id, visit_id, data, content) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO NOTHING").run(meta.id, meta.projectId, meta.visitId, JSON.stringify(meta), content); },
    logPlan: entry => { db.prepare("INSERT INTO plan_log (project_id, at, actor, area, action, detail) VALUES (?, ?, ?, ?, ?, ?)").run(entry.projectId, entry.at, entry.actor, entry.area, entry.action, entry.detail); },
    files: projectId => db.prepare("SELECT data FROM project_files WHERE project_id = ? ORDER BY id").all(projectId).map(parse),
    fileContent: id => db.prepare("SELECT content FROM project_files WHERE id = ?").get(id)?.content ?? null,
    // The content is given only for a new file and never replaced.
    saveFile(file, entry, content) {
      transaction(() => {
        if (content) db.prepare("INSERT INTO project_files (id, project_id, data, content) VALUES (?, ?, ?, ?)").run(file.id, file.projectId, JSON.stringify(file), content);
        else db.prepare("UPDATE project_files SET data = ? WHERE id = ?").run(JSON.stringify(file), file.id);
        logProject(entry);
      });
    },
    rooms: () => db.prepare("SELECT data FROM data_rooms ORDER BY id").all().map(parse),
    roomLog: roomId => db.prepare("SELECT room_id AS roomId, at, actor, action, detail FROM data_room_log WHERE room_id = ? ORDER BY seq").all(roomId).map(r => ({ ...r })),
    saveRoom(room, entry) {
      transaction(() => {
        db.prepare("INSERT INTO data_rooms (id, property_id, data) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(room.id, room.propertyId, JSON.stringify(room));
        db.prepare("INSERT INTO data_room_log (room_id, at, actor, action, detail) VALUES (?, ?, ?, ?, ?)").run(entry.roomId, entry.at, entry.actor, entry.action, entry.detail);
      });
    },
    titles: () => db.prepare("SELECT data FROM title_instruments ORDER BY id").all().map(parse),
    titleHistory: propertyId => db.prepare("SELECT instrument_id AS instrumentId, property_id AS propertyId, at, actor, action, comment FROM title_history WHERE property_id = ? ORDER BY seq").all(propertyId).map(r => ({ ...r })),
    saveTitle(record, entry) {
      transaction(() => {
        db.prepare("INSERT INTO title_instruments (id, property_id, data) VALUES (?, ?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(record.id, record.propertyId, JSON.stringify(record));
        db.prepare("INSERT INTO title_history (instrument_id, property_id, at, actor, action, comment) VALUES (?, ?, ?, ?, ?, ?)").run(entry.instrumentId, entry.propertyId, entry.at, entry.actor, entry.action, entry.comment);
      });
    },
    templates: () => db.prepare("SELECT data FROM doc_templates ORDER BY rowid").all().map(parse),
    saveTemplate: t => { db.prepare("INSERT INTO doc_templates (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(t.id, JSON.stringify(t)); },
    removeTemplate: id => { db.prepare("DELETE FROM doc_templates WHERE id = ?").run(id); },
    draft: key => {
      const row = db.prepare("SELECT data FROM drafts WHERE key = ?").get(key);
      return row ? parse(row) : null;
    },
    saveDraft: (key, value) => { db.prepare("INSERT INTO drafts (key, data) VALUES (?, ?) ON CONFLICT (key) DO UPDATE SET data = excluded.data").run(key, JSON.stringify(value)); },
    close: () => db.close(),
    properties: () => db.prepare("SELECT data FROM properties ORDER BY id DESC").all().map(parse),
    addProperty: p => { db.prepare("INSERT INTO properties (id, data) VALUES (?, ?)").run(p.id, JSON.stringify(p)); },
    // A sample property is not in the table; it is kept there once it is changed.
    saveProperty: p => { db.prepare("INSERT INTO properties (id, data) VALUES (?, ?) ON CONFLICT (id) DO UPDATE SET data = excluded.data").run(p.id, JSON.stringify(p)); },
    reports: () => db.prepare("SELECT data FROM reports ORDER BY id").all().map(parse),
    report: id => {
      const row = db.prepare("SELECT data FROM reports WHERE id = ?").get(id);
      return row ? parse(row) : null;
    },
    history: id => db.prepare("SELECT report_id AS reportId, at, actor, action, comment FROM report_history WHERE report_id = ? ORDER BY seq").all(id).map(r => ({ ...r })),
    save(changed, entries) {
      const put = db.prepare("INSERT INTO reports (id, property_id, status, revision, data) VALUES (?, ?, ?, ?, ?) ON CONFLICT (id) DO UPDATE SET status = excluded.status, data = excluded.data");
      const log = db.prepare("INSERT INTO report_history (report_id, at, actor, action, comment) VALUES (?, ?, ?, ?, ?)");
      transaction(() => {
        changed.forEach(r => put.run(r.id, r.propertyId, r.status, r.revision, JSON.stringify(r)));
        entries.forEach(e => log.run(e.reportId, e.at, e.actor, e.action, e.comment));
      });
    },
  };
}
