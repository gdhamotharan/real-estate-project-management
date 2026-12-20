# PropIntel: implementation audit and status

Audit of the codebase against the enterprise platform brief. Findings describe the code **before** the Phase 1–2 changes unless marked "now".

## Summary

PropIntel is a React 19 front end with an Express 5 API serving **sample data from memory**. Screens cover the whole property journey, but most record nothing. Three foundations the brief depends on did not exist:

| Missing foundation | Effect | Needed for |
|---|---|---|
| Database | Changes were lost on restart. Now: SQLite for reports and registered properties only | Phases 3–6 |
| Sign-in, roles, organisations | Anyone who can reach the app can read and change everything | Phases 6–7 |
| File storage | No document can be uploaded or downloaded | Phase 3 |

No database models, migrations, authentication or earlier API contract were found. The schema and endpoints listed here are new.

The brief names 12 workspace tabs. The app has 13: the twelve, plus Reports & Services, which was added earlier and is kept.

## Classification by module

"Implemented" means it works and is saved. Status uses the brief's wording.

| Module | Classification | What exists | Status now |
|---|---|---|---|
| Property registration and search | Partially implemented | Register, search, filter. No edit or delete | Partially implemented. Registrations are now saved |
| Dashboard | Placeholder | Figures are fixed text (2,450 properties and so on) | Not implemented |
| Overview, Ownership, Encumbrance, Legal, Valuation, GIS, Risk, Litigation, Approvals, Transactions, Activity tabs | Placeholder | Read-only. One sample template is applied to every sample property, so different properties show the same findings and the same risk score (68) | Not implemented |
| Documents | Placeholder | Fixed register. No upload, preview, download or versions | Blocked by missing dependency (file storage) |
| Reports & Services tab | Partially implemented | Report buttons only showed a message | Completed and tested for report generation |
| Report Builder | Missing | | Completed and tested, with the limits below |
| Report Center | Partially implemented | Sample library and service requests | Lists Report Builder reports; other figures are still sample text |
| Reports & Analytics, Partners, Tasks, Admin | Placeholder | Read-only sample data | Not implemented |
| Verification requests | Partially implemented | Create and list, in memory | Partially implemented. Now rejects unknown service names |
| Patta and deed services | Partially implemented | A request can be raised. No documents, assignment, stages or payments | Partially implemented (in memory) |
| Deeds and documents | Partially implemented | 11 types, selectable and editable templates, preview, print; saved in SQLite. No review or approval step | Partially implemented |
| Field app | Placeholder | Clickable wireframe with simulated GPS and photos | By design |
| Tamil | Partially implemented | Interface labels. Reports and agreements are in English | Wording needs a native reviewer |

## Defects and risks

| Finding | State |
|---|---|
| A verification request accepted any text as its service | Fixed |
| 21 buttons looked active but only showed "not connected" | Now shown as unavailable (dashed, dimmed, with a tooltip) |
| Sample findings look like real findings for a property | Reports label them "SAMPLE DATA – NOT FOR RELIANCE". The workspace tabs do not yet |
| Dashboard, property and report-centre totals are invented figures | Open. Replace with counts from the database in Phase 5 |
| Reports & Services counts for PROP-2026-00245 disagree with its own tables (copied from the HTML wireframe) | Open |
| No sign-in or access control | Open. Do not put real personal data on a shared server |
| `server/agreement-sample.js` holds real names and addresses | Local only. The static build and the GitHub copy use made-up ones |
| The public static build still contains the sample owner name and street address | Open |

No broken imports, missing packages or invalid routes were found. `npm audit` reported 0 vulnerabilities.

## Report Builder

Route `/report-builder`, reached from Reports & Documentation and from a property's Reports & Services tab.

Workflow: **Draft → In review → Approved → Finalized**, with **Changes requested** returning to the author, and **Superseded** when a later revision is finalized.

- Content is built from the property's records and is frozen when submitted.
- "Open observations" and "Scope and limitations" cannot be removed.
- Anything not finalized is printed as not approved, on every page.
- A finalized report and the history are protected by database triggers.

Limits:

- Reviewer and author names are **typed, not authenticated**. This is not a signature or a real approval control until sign-in exists.
- PDF comes from the browser's print dialog. The content is stored; a PDF file is not.
- A newly registered property has almost no records, so its reports mostly read "Not provided".
- No pagination yet on the report list.
- In the static build, reports last only until the page is reloaded.

## Master prompt, Phases 1 and 2 (14 Dec 2026)
| Item | State |
|---|---|
| Phase 1: routes, imports, build | Checked: tests, build and every page in a headless browser |
| Phase 1: placeholder buttons | Not finished. Buttons marked "Not connected yet" remain for features in later phases (uploads, export, editing a property, assignments) |
| Property Passport, information completeness | Done for recorded data. Documents, encumbrance, survey, litigation and approvals show "Not available" until those modules record data |
| Title chain, validation, relationships | Done. Supporting documents are named, not attached |
| Permissions on these features | Not enforced: no sign-in |

## Routes

`/`, `/properties`, `/properties/:id/:tab`, `/requests`, `/tasks`, `/agreements`, `/report-builder`, `/partners`, `/reports`, `/report-center`, `/admin`, `/apps`. The static build prefixes them with `#`.

## API

Errors are `{ "error": "message" }` with status 400, 404, 409 or 500.

| Method and path | Purpose |
|---|---|
| GET `/api/dashboard` | Sample dashboard |
| GET, POST `/api/properties` | List (`q`, `status`), register |
| GET `/api/properties/:id`, `/api/properties/:id/:tab` | Property, workspace tab |
| GET, POST `/api/requests` | Verification requests |
| GET `/api/tasks`, `/api/partners`, `/api/reports`, `/api/report-center`, `/api/admin`, `/api/service-types` | Page data |
| POST `/api/service-requests` | Patta or deed request |
| GET, POST `/api/agreements/:id?type=` | Saved details and chosen template for a property and document type |
| GET, POST `/api/titles/:id`, POST `/api/titles/:id/:entry` | Ownership transfers; verify, dispute, withdraw |
| GET, POST `/api/rooms`, GET `/api/rooms/:id`, GET `/api/rooms/:id/as/:participant`, POST `/api/rooms/:id/:action` | Transaction data room |
| GET `/api/passport/:id` | Property Passport, recorded data only |
| GET, POST `/api/doc-templates`, POST `/api/doc-templates/:id` | List, add, change or remove document templates |
| GET `/api/field-app`; POST `/api/field-app/visits`, `/api/field-app/sync` | Field app |
| GET `/api/report-templates` | Templates and sections |
| POST `/api/report-preview` | `{propertyId, template, sections, sources, notes}` |
| GET `/api/property-reports` (`propertyId`, `status`), `/api/property-reports/:id` | Saved reports |
| POST `/api/property-reports` | New draft. Also needs `actor` |
| POST `/api/property-reports/:id` | Edit a draft |
| POST `/api/property-reports/:id/submit` | `{actor, reviewer}` |
| POST `/api/property-reports/:id/approve`, `/reject`, `/finalize`, `/revise` | `{actor, comment}` |

## Database

SQLite through Node's built-in `node:sqlite`. Migrations: `server/db/migrations/001_reports.sql` (tables `properties`, `reports`, `report_history`) and `002_documents.sql` (tables `doc_templates`, `drafts`) and `003_titles.sql` (tables `title_instruments`, `title_history`, both protected against deletion); `004_rooms.sql` (tables `data_rooms`, `data_room_log`). All recorded in `migrations`.

## Configuration

Node 24. Optional: `PORT` (4000), `HOST` (127.0.0.1), `BASE_PATH`, `DATA_DIR` (default `data/`; back it up).

## Tests

`npm test`: 30 passing (API, report workflow, persistence across restart, translations). The Report Builder and every page were also checked in a headless browser. Not done: component tests, authentication, authorisation and upload tests (nothing to test yet), screen readers.

## Decisions needed before Phase 3

1. **Database:** stay on SQLite (one server, simple) or move to PostgreSQL (several organisations, concurrent users).
2. **Sign-in:** the portal's own accounts, or an existing identity provider.
3. **File storage:** a folder on your server, or object storage.
4. **Order:** the brief puts security in Phase 7. Sign-in and access control should come **before** document upload, so that real deeds are never stored unprotected.

## Sign-in, roles and configuration (.NET API)

The .NET API in `portal-api` now has sign-in, roles, property owner restrictions, a sign-in log, and administration of accounts, services, document templates and external connections. This supersedes the "no sign-in" points above **for the .NET version only**. The mock API and the files-only online build still have no sign-in and must not hold real personal data.

Checked: 24 security and document tests and 179 answer comparisons (`portal-api/tests`), and the screens in a headless browser. Not done: two-factor sign-in, password reset by email, separate organisations, an independent security review. External connections can be configured and tested but no feature uses them.

**Document storage** (.NET only): upload, versions, verification by a second person, withdrawal, download with an integrity check, and history that the database will not let be edited. Uploaded files are listed in the Property Passport. Not done: OCR and extraction, virus scanning, encryption at rest, and links from data rooms and reports to the files.

**Legal registers and readiness** (.NET only): encumbrance, court case and approval registers with evidence documents, second-person verification and history; a readiness checklist; the Property Passport shows the registers. The other figures on those workspace tabs are still sample content and are marked as such. Not done: automatic registry or court searches, reminders for expiring records.

**Reports from records** (.NET only): reports use the recorded title chain, uploaded documents and registers once any exist.

**Valuation and survey records** (.NET only): valuations, comparable sales and survey results with verification, used by reports and the Property Passport. Not done: maps and parcel boundaries, automatic comparable analysis, valuation calculations.
