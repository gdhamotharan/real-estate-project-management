# Plan and land aggregation module

Status as of 20 Dec 2026. This document covers the project management and land aggregation module added to PropIntel against the master implementation prompt. It lists what was built, how it works, how it was tested, and what is still missing.

## 1. Audit of the existing application

| Area | Found before this work |
|---|---|
| Backend | ASP.NET Core (.NET 10) API, EF Core 10, PostgreSQL with row-level security per organization, cookie sign-in with roles |
| Mock API | Express server in `portal-react/server` with the same API paths and rules, used by `npm run dev:mock` and the files-only build |
| Frontend | React 19, React Router 7, Vite 8; English and Tamil |
| Projects | Projects with types, staged approval workflows, team roles, skills and certificates, holidays, notices, project files |
| Land and legal | Property records, title chain, encumbrance, legal registers, documents, Property Passport, deeds, data rooms |
| Missing | No land aggregation (parcel, survey number, subdivision, owner), no work breakdown or scheduling engine, no baselines, budget, risks, issues, change control, deliverables, portfolio or resource load |

The existing project workflow, property records and title modules were kept unchanged. The plan attaches to an existing project and reads its team and properties.

## 2. Architecture changes

- **One plan for each project.** Stored as one JSON document in `project_plans` (jsonb) with an append-only history in `plan_log`. Both tables belong to the organization and are protected by its row-level security.
- **Why a document and not many tables.** A plan is read and written as a whole: the schedule, the land totals and the health are all worked out from the complete plan on every read. Keeping it as one record makes each change atomic and keeps the mock and .NET implementations identical. The cost is that cross-project queries load the plans and compute in memory. Splitting into tables is in the backlog (section 13).
- **Every change goes through one pipeline.** It runs in a transaction with a lock on the plan, checks the version the page held (409 if someone else changed it), ignores a request sent twice (same key), applies the change, refuses a schedule loop, records a daily trend line, saves, and writes the history.
- **Nothing is stored that can be worked out.** Dates, floats, critical path, land totals, readiness, money, earned value, load and health are all calculated when asked.
- **Two implementations, one behaviour.** The mock API (`server/plan/*.js`) and the .NET API (`Services/Plan/*.cs`, `Controllers/PlanController*.cs`) give the same answers. The same scenario was run through both and compared.

Code map:

| Concern | Mock API | .NET API |
|---|---|---|
| Model and lists | `server/plan/registers.js`, `templates.js`, `units.js` | `Services/Plan/PlanModel.cs`, `PlanLists.cs` |
| Critical path | `server/plan/cpm.js` | `Services/Plan/Cpm.cs` |
| Measures (land, money, EVM, load, health) | `server/plan/measures.js` | `Services/Plan/PlanMeasures.cs` |
| Boundaries, approval routes, trends, suggestions, deal types | `server/plan/extra.js` | `Services/Plan/PlanExtra.cs` |
| Endpoints | `server/plan/routes.js` | `Controllers/PlanController.cs`, `PlanController.Changes.cs` |
| Storage | `server/store/*.js`, migration `014_plans.sql` | `Data/Projects.cs` (`PlanRecord`, `PlanLog`), migration `ProjectPlans` |
| Screens | `src/pages/plan/*.jsx` | same screens |

## 3. Data model

```
Project (existing) 1──1 Plan
Plan
 ├─ Charter, Business case (with approval steps), Governance, Rules, Thresholds, Calendar (weekend, project holidays)
 ├─ Parcels ── Survey numbers ── Subdivisions (hissa)
 │     │            └─ Document checklist (by state), legal status and note
 │     ├─ Owners ── Payments
 │     ├─ Boundary points, adjoining parcels, linked Property (existing record)
 │     └─ Stage history
 ├─ Activities (tree: heading → activity), Links (FS/SS/FF/SF with lag), Baselines (kept, never overwritten)
 ├─ Registers: risks, issues and queries, change requests, deliverables, stakeholders, RACI, meetings (with actions),
 │             decisions, budget lines, allocations, resource profiles, leave
 ├─ Approval routes (changes, deliverables, business case), delegations, scopes (person → parcels)
 ├─ Extra parcel work, required site photos, daily trend lines
 └─ Handover record
plan_log: who, when, area, action, detail (append-only; triggers refuse update and delete)
```

## 4. Business rules

**Land**
- Identified, evaluated, approved, negotiated, contracted, registered, cleared, conditionally cleared, feasible, usable and ready are separate measures, each counted from its own fact. Completing tasks moves none of them.
- **Ready for development** = registered land on parcels that are technically feasible with a clear title on every survey number.
- An owner signs only after agreeing terms, and is registered only after signing. A registration needs a document number. Payments made cannot exceed the agreement.
- A stage that names a fact needs the fact: Agreement executed, Registered and Legally cleared check the owners and titles.
- A title is marked clear only when every required document is received (switchable). Conditions or defects need a note.
- **Duplicates.** The same survey number (and hissa) in the same village is flagged, also across projects.
- **Boundaries.** Areas are worked out from the recorded points. An overlap between two boundaries is flagged, and so is a walked area more than 5% away from the extent on record. These are not surveys.
- **Contiguity.** Worked out from the adjoining parcels the team recorded: largest block, largest signed block, connecting parcels, parcels essential to the target.
- **Split and merge** keep history. A merged parcel stays in the record, marked merged.

**Work**
- Templates: a 16-stage programme. Work per parcel follows its deal type (outright, joint development or venture, redevelopment), plus lines the manager adds; two due-diligence activities per survey number.
- A parcel's agreement waits for the title opinion of each survey number and is held until every title is clear.
- An activity completes only when its predecessors are done, its criteria are met and its mandatory deliverables are accepted. Progress is reported only on started work; a late activity needs a delay reason.
- Work that has begun is not removed. Activities in an approved baseline are removed only through a change request.

**Control**
- The first baseline is set by the manager. Later ones come only from an approved change request, and earlier baselines are kept.
- **Change requests** show their effect on the finish, cost and extent before the decision.
- **Approval routes** have up to six steps, each a team member or a project role. A step can be taken by a delegate for that period, or by an administrator (recorded). Nobody decides what they asked for or submitted.
- A risk is closed only with evidence (switchable). An issue closes only with its resolution. A query records who must answer and its age in working days.
- **Handover** needs every enabled condition: registered extent, clear titles, technical feasibility, no high risks, no high or critical issues, mandatory deliverables accepted, activities complete, no overdue payments.

**Access**
- The project manager and administrators change the plan. Team members read it, raise risks and issues, and report on their own activities.
- Prices, payments, budgets, owner contacts and confidential decisions are sent only to the manager, administrators and the money roles (Finance, Project sponsor, Programme manager, PMO, Management).
- A person can be limited to chosen parcels: the server then sends only those parcels and the work, risks and money attached to them or to the whole project.
- Viewing restricted figures is logged once a day for each person.

## 5. Scheduling and earned value

- **Calendar.** Sundays, national holidays, the organization's holidays, the project's own holidays and any extra weekly days off are non-working.
- **Critical path method.** Forward pass with FS, SS, FF and SF links and lags in working days; backward pass for late dates, total float and free float. Critical activities have zero or negative float.
- **Actual dates override the plan.** Unfinished work cannot finish before today; work not begun cannot start in the past and is then marked late.
- **Roll-up.** Headings take their dates from their activities. Progress is weighted by working days.
- **Earned value.** Measured only against a baseline, by the rule fixed in that baseline: 0/100, 50/50 or reported percent. Planned value spreads each activity's baseline budget evenly over its baseline working days. Formulas used:
  - SPI = EV / PV and CPI = EV / AC
  - SV = EV − PV and CV = EV − AC
  - EAC = BAC / CPI, or AC + (BAC − EV) when no cost is recorded yet
  - ETC = EAC − AC and VAC = BAC − EAC
- **Health.** Each dimension is Green, Amber or Red by a stated threshold, with the figures it was judged on: schedule, cost, risk, legal readiness, technical readiness, aggregation, resources and scope. The worst dimension is the project's health.

## 6. Land aggregation workflow

1. Write the charter: target extent, minimum contiguous extent, budget ceiling, target cost per acre, state, dates.
2. Start from the programme template.
3. Add each parcel. Its work is created by deal type. Link it to a registered property where one exists.
4. Add survey numbers and subdivisions. Each gets records collection and a title opinion, and holds back the parcel's agreement.
5. Record owners with their extents, prices, agreements, payments and registrations.
6. Walk or draw boundaries, and record which parcels adjoin.
7. Track legal status, technical feasibility, risks, issues and queries.
8. Set the baseline. Changes then go through change requests and approval routes.
9. Hand over when the conditions are met. The handover report lists the consolidated land, parcel register, registrations, titles and outstanding exceptions.

## 7. API inventory

All plan writes are `POST`, carry `rev` (the version the page read) and `key` (once only), and return the updated plan. Errors are `{ "error": "..." }` with 400, 403, 404 or 409.

| Method and path | Purpose |
|---|---|
| GET `/api/projects/{id}/plan` | The plan as this person may see it (logs restricted views) |
| GET `/api/projects/{id}/plan/history` | Who changed what |
| GET `/api/projects/{id}/plan/recommend?activityId=` | Suggested people |
| GET `/api/portfolio`, `/api/resources` | Portfolio lines; people's load across projects |
| GET `/api/plan-notices` | Reminders for this person across plans |
| GET `/api/field-tasks` | Field app feed: site work, location, boundary, required photos |
| POST `.../plan/visits`, `.../plan/visits/{v}/photos`; GET `.../plan/photos/{p}` | Site visits and their photos from the field app |
| POST `.../plan/parcels/{p}/pricing` | Recommended price per product, revisions kept with basis and comparables |
| GET, POST `/api/competitors`, `/api/competitors/{id}/surveys`, `/api/competitors/import` | Market: competing projects and dated surveys (organization-wide; import by an administrator) |
| POST `.../plan/charter`, `/business-case`, `/settings`, `/template`, `/example` | Charter (and weekend days); business case and its decisions; routes, delegations, scopes, extra work, photos, holidays, rules, thresholds, handover conditions; programme template; example data |
| POST `.../plan/parcels`, `/parcels/{p}/surveys`, `/parcels/{p}/owners`, `/parcels/{p}/{surveys or owners}/{id}/remove`, `/parcels/{p}/split`, `/parcels/{p}/merge` | Land |
| POST `.../plan/activities`, `/activities/bulk`, `/activities/update`, `/activities/{a}/move`, `/copy`, `/remove`, `/progress` | Work breakdown and progress |
| POST `.../plan/links`, `/links/{l}/remove`, `/baselines` | Dependencies and baseline |
| POST `.../plan/changes/{c}/{submit, approve, reject or withdraw}` | Change control |
| POST `.../plan/deliverables/{d}/{submit, accept, reject or remove}` | Deliverables |
| POST `.../plan/meetings/{m}/actions`, `/meetings/{m}/actions/{x}/convert` | Meeting actions into activities or issues |
| POST `.../plan/{register}`, `/{register}/{id}/remove` | risks, issues, changes, deliverables, stakeholders, raci, meetings, decisions, budget, allocations, profiles, leave |
| POST `.../plan/handover` | Hand over, or reopen (administrator) |

## 8. Screens

| Route | Screen |
|---|---|
| `/projects/{id}/plan/overview` | Control tower: land ladder, health with reasons, forecast finish, cost, attention list, parcels (acquisition next to work), pipeline, contiguity, trend |
| `.../charter` | Charter, business case with approval steps, governance and rules |
| `.../land` | Parcels with search, filters and CSV; map with boundaries and overlaps; owners; panel with survey numbers, documents, subdivisions, owners and payments, readiness, split and merge, history, linked property |
| `.../wbs` | Tree with filters, bulk change, bulk add, CSV; activity panel with progress, details, links, criteria, suggested people |
| `.../gantt` | Gantt: zoom, baseline, critical path, links, today, target, drag to move or resize |
| `.../milestones` | Baseline, forecast, actual, slip, what each waits for |
| `.../resources` | 12-week load heatmap with leave; allocations, directory, leave |
| `.../budget` | Totals, budget lines, owner payments due, earned value |
| `.../risks`, `/issues`, `/changes`, `/deliverables`, `/governance` | Registers: matrix, ageing, routes and approvals, baselines, meetings and actions |
| `.../handover` | Conditions and the printable handover report |
| `.../reports` | 20 reports, printable, each table as CSV |
| `.../settings` | Approval routes, delegations, parcel limits, extra parcel work, required photos, project holidays, weekend days |
| `.../history` | Plan history |
| `/portfolio` | Table, cards, timeline and map; filters, saved views, grouping by programme |
| `/resources` | People's load across projects |
| Top bar, dashboard | Plan reminders in the bell; "My field work" on the dashboard |

## 9. Tests

| Suite | Result |
|---|---|
| `npm test` (mock API, all modules) | 96 passed, 0 failed, including 14 plan tests (acceptance scenarios, routes and delegation, scopes, deal types, boundaries, leave, reminders, field feed, site visits and photos) and 4 market tests (worked-out figures, duplicates, survey checks, import, parcel pricing) |
| `dotnet test` in `PropIntel.Api.Tests` | 10 passed, 0 failed: critical path, loops, boundary area and overlap, approval routes, land states, leave capacity, register validation, market figures, survey and competitor checks |
| .NET API market end to end | Competitors, duplicate refused, survey sent twice kept once, nearby search, import refused to a non-administrator, the EAST workbook imported (247 projects, 246 surveys, 6 columns without figures skipped, the same as the mock), parcel price and revision |
| .NET API end to end on a separate database | Scenario run with three signed-in users: example plan, boundaries and overlap, approval route with delegation, author refused, scoped person sees one parcel and no money, reminders, suggestions, field feed, history, restricted-view log |
| Screens | Checked in a headless browser: control tower, land with map, work breakdown, Gantt, budget, reports, settings |

**Not automated:** screen tests, authorization tests on every endpoint, migration tests and performance tests.

## 10. Requirement traceability

Status: **Existing** (verified, unchanged), **Enhanced**, **New**, **Partial**, **Not built**.

| ID | Requirement | Status | Where |
|---|---|---|---|
| 3.1 | Keep the existing application, data and contracts | Existing | No existing table, route or screen removed; migration only adds tables |
| 4 | Project management engine | New | Plan module |
| 5.1 | Portfolio → programme → project → phase → workstream → work package → activity | Partial | Portfolio and programme grouping; unlimited WBS levels; workstream is a field, not a level |
| 5.2 | Project → parcel → survey number → subdivision; attach work to any level | New | Land; activities, risks, issues, deliverables and budget lines carry parcels |
| 5.3 | Aggregation functions | New | Add, split, merge, ownership shares, claimed vs verified, kharab, statuses, duplicates, overlaps, contiguity, connectors, essential parcels |
| 5.3 | Land availability forecasting | Partial | Forecast finish and trend; no probability forecast |
| 5.3 | Units, 40 guntas an acre, state checklists | New | Acres-guntas, acres-cents, hectares, square metres, square feet; Karnataka, Tamil Nadu, other |
| 6.1 | Charter | New | Charter tab |
| 6.2 | Business case with investment approval | New | With approval route |
| 6.3 | Governance: steering committee, escalation, approval matrix, delegation, stage gates | Partial | Routes, delegations, handover gate, escalation level on risks; governance text fields; no general stage-gate engine |
| 7 | WBS: create, edit, move, reorder, copy, bulk, numbering, templates, CSV | New | WBS tab |
| 7 | WBS import | Partial | Bulk text import; no file import |
| 8.1 | Gantt with zoom, links, critical path, baseline, today, delays, drag | New | Gantt tab |
| 8.1 | Resource indicators on bars | Not built | |
| 8.2 | FS, SS, FF, SF with lead and lag; loops refused; recalculation | New | cpm |
| 8.2 | Cross-project dependencies | Not built | |
| 8.3 | CPM with early and late dates and floats | New | cpm |
| 8.4 | Baselines kept, changed only by approved change | New | Changes tab |
| 8.5 | Calendars: weekends, organization and project holidays, leave | Enhanced | Settings, Resources |
| 8.5 | Working hours and state holiday lists | Not built | Project holidays are entered by hand |
| 9 | Milestones with criteria and delay reasons | New | Milestones tab |
| 10 | Resource master, allocation, capacity, heatmap, over-allocation | New | Resources; people's load |
| 10.4 | Suggested assignee | New | Activity panel |
| 11 | Budget lines, commitments, actuals, forecast, owner commercials, cost per acre | New | Budget tab |
| 11 | Budget revision history | Partial | Revisions recorded through change requests only |
| 12 | Earned value | New | Budget tab |
| 13 | Risk register, 5×5 matrix, ageing, escalation, acceptance, evidence | New | Risks tab |
| 13 | Risk trend | Partial | Open-risk line on the control-tower trend |
| 14 | Issues and queries with ageing | New | Issues tab |
| 14 | Pausing a turnaround clock | Partial | Query age runs from sent to answered; not linked to the existing workflow clock |
| 15 | Change control with impact and baseline versioning | New | Changes tab |
| 16 | Deliverables with review, versions, acceptance gate | New | Deliverables tab |
| 16 | Deliverable files | Partial | A reference is recorded; upload uses the existing project files |
| 17 | Stakeholders and RACI | New | Governance tab |
| 18 | Meetings, decisions, actions into activities or issues | New | Governance tab |
| 19 | Health scoring with stated reasons, forecast | New | Control tower |
| 20 | Control tower and the ten management questions | New | Control tower, Land, Reports |
| 21 | Templates by deal type, per-project extra work | New | Settings |
| 21 | Templates by state, extent, complexity | Partial | State drives documents only |
| 22 | Link to existing property, title, legal and document records | Enhanced | Parcel links to a property and shows its title, legal and document counts |
| 22 | Link activities to individual title or legal records | Not built | |
| 23 | Field app integration | Partial | Field app at `/field` (installable, offline): check-in, photos with position, direction and fingerprint, boundary walk, site form, check-out, sync; office Site visits tab. Mock and .NET APIs; competitor surveys from the phone; no RTK GNSS, no mock-location detection |
| — | Market intelligence and pricing | New | Market page (competitors, surveys, medians, trend, CSV), workbook import, parcel Pricing tab with revisions and comparables |
| 24 | Screens A to J | New | Section 8 |
| 24 | Saved views, portfolio map | New | Portfolio |
| 25 | Validated APIs, transactions, concurrency, idempotency, audit | New | Pipeline |
| 25 | Relational tables per entity, OpenAPI document, integration events | Not built | Plan stored as one document |
| 26 | API capabilities | New | Section 7 |
| 27 | Roles, project and parcel-level access, restricted fields enforced by the server, restricted-view log | New | |
| 27 | Region and business-unit level permissions | Not built | |
| 28 | Notifications | Partial | In-app reminders; e-mail, push and messaging not connected |
| 29 | Reports with print and CSV | New | Reports tab |
| 29 | Native Excel and PDF files, scheduled reports | Not built | CSV opens in Excel; PDF via print |
| 30 | Automation | Partial | Fixed rules with switches (auto work, documents before clearance, risk evidence); no configurable rules engine |
| 30 | AI features | Not built | |
| 31 | Non-functional targets | Not validated | No load or availability testing |
| 33 | Migration without loss | New | Additive migration, history protected |
| 34 | Tests | Partial | Section 9 |
| 35 | Acceptance scenarios 1 to 11 | New | All run through the API; scenario 5 capacity by percentage and leave |
| 36 | Delivery documents | New | This document |

## 11. Known limitations

- **Boundaries and the map** come from points the team records, not survey sketches. There are no street tiles; the map is a plain drawing.
- **Large portfolios.** The portfolio, reminders and field feed compute each plan when asked, which will slow down with very many projects. Snapshots or caching would be needed.
- **Fixed project roles.** Money roles only work if the organization adds those roles to its catalogue (People, roles and skills).
- **Mock API.** It has no sign-in: `?as=` names the person, which protects nothing. Use the .NET API for real data.
- **Translations.** The new screens are in English only; Tamil translations are not written.

## 12. Deployment

1. Back up the database.
2. Deploy the .NET API. On start it applies the `ProjectPlans`, `FieldPhotos` and `Competitors` migrations, which add `project_plans`, `plan_log`, `field_photos`, `competitors` and the `competitor_number` sequence, and nothing else.
3. Build the screens with `npm run build` and serve them as before.
4. Add the money roles to the organization's catalogue if Finance, Sponsor or PMO users need to see figures.
5. Run `dotnet test` in `PropIntel.Api.Tests` and `npm test` in `portal-react`.

## 13. Backlog

1. Store plans in relational tables per entity, keeping the same API.
2. E-mail and push notifications with escalation jobs (a scheduler such as Hangfire, with PostgreSQL storage).
3. Native Excel and PDF export, and scheduled reports.
4. Cross-project dependencies; working hours and calendars per person; state holiday lists.
5. Link activities to individual title chain entries, legal records and documents.
6. Field app: RTK GNSS, survey-grade boundaries, native wrapper for background location.
7. A configurable rules engine and stage gates.
8. AI summaries and risk prompts, advisory only.
9. Region and business-unit permissions.
10. Screen tests, authorization tests per endpoint, performance tests.
11. Tamil translations for the plan screens.
