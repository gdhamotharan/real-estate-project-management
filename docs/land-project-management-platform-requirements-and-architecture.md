# Land project management platform: requirements and architecture

Dec 20, 2026 · @Dhamotharan

## Summary

The platform manages a real estate land project from first lead to handover for development, with one record for every project, land parcel, survey number and subdivision. It replaces the spreadsheet tracker, slide-based site reports and separate competition workbooks used today.

It has two clients on one API: a web application for planning, review and reporting, and an offline-first mobile app for field staff. Work is organised as tasks that attach to the project or to any level of land beneath it, so progress rolls up from a single subdivision to the whole project.

**In scope**

- Project, parcel, survey number and subdivision records, with owners, extents and map boundaries
- Task, workflow and resource management at every level of that hierarchy
- Mobile field capture: site visits, photos, boundary walks, competitor surveys
- Market intelligence: competitor master, dated price surveys, pricing recommendations
- Documents, legal due diligence, statutory approvals and internal approvals
- Dashboards, turnaround tracking and audit trail

**Out of scope for the first release**

- Construction management, sales and customer management, and accounting. The platform hands over to those systems and integrates with them.

**Evidence used.** The requirements draw on three current working files: a pricing tracker of 941 parcels (Oct 2024 to Dec 2026), one site-visit report, and a competition workbook covering 8 micro-markets. Land terms follow Karnataka practice; other states need their own term and document lists.

## Domain model

Land is held in four levels, and tasks, documents, risks and approvals can attach to any of them.

*Diagram: Work attaches to any level of land and rolls up to the project (land hierarchy · 4 levels and what attaches to them)*

A task set on a parcel can fan out to every survey number beneath it, and the parcel shows complete only when all of them are.

- A project has many parcels, a parcel has many survey numbers, and a survey number has none or many subdivisions.
- Extent is recorded in acres and guntas, where 40 guntas make 1 acre.
- The smallest unit present, a subdivision or an unsplit survey number, is where ownership, title and documents are proved.
- People are assigned to a project with a role, and can be limited to chosen parcels.

## Users and roles

Eleven roles use the platform; access is granted per project, so a person can hold different roles on different projects.

| Role | Main work | Client | Sees |
| --- | --- | --- | --- |
| Land head (sourcing) | Submits parcels, owner contacts, deal terms | Web, mobile | Own submissions and their status |
| Market intelligence analyst | Site visits, competitor surveys, pricing recommendation | Mobile, web | Assigned parcels, full competitor data |
| Evaluation approver | Approves a parcel for evaluation and signs off pricing | Web, mobile | All parcels in their region |
| Project manager | Plans tasks, assigns people, tracks milestones | Web | Whole project |
| Legal counsel | Title search, document review, legal opinion | Web | Documents and legal tasks of assigned projects |
| Liaison officer | Revenue office and authority follow-ups, approvals | Mobile, web | Approval tasks and related documents |
| Surveyor | Boundary survey, subdivision sketch, encroachment check | Mobile | Assigned survey numbers |
| Finance | Advances, payment schedule, stamp duty | Web | Deal terms and payments |
| Management | Portfolio review and decisions | Web, mobile | All projects, read only |
| Administrator | Users, roles, master lists, templates | Web | Configuration |
| External party (advocate, surveyor, broker) | Uploads deliverables against one task | Web link | Only the task shared with them |

**Access rules**

- Roles are assigned at project level and can be narrowed to a parcel.
- Price recommendations, deal terms and owner contacts are restricted fields, hidden unless the role includes them.
- Two land heads never see each other’s owner contacts, but the system warns both when their parcels overlap.

## Project and land records

Every piece of land is held once, at its smallest legal unit, and grouped upward into parcels and projects.

| ID | Requirement |
| --- | --- |
| LR-1 | Create a project with name, city, micro-market, intended product, deal type, stage and team. |
| LR-2 | Add any number of land parcels to a project. A parcel is a contiguous block handled as one deal, usually with one owner group. |
| LR-3 | Add any number of survey numbers to a parcel, each with village, hobli, taluk and district. |
| LR-4 | Split a survey number into subdivisions (hissa), for example 45/1, 45/2A, 45/2B, and keep the parent link. |
| LR-5 | Record extent in acres and guntas, with automatic conversion to square feet and square metres. Record non-usable (kharab) extent separately. |
| LR-6 | Record owners per survey number or subdivision, with share, contact, and relationship for family holdings. One owner can hold many survey numbers. |
| LR-7 | Store a map boundary for each parcel and survey number, drawn on the web map, walked on the phone, or imported from a survey file. |
| LR-8 | Roll up extent, owner count, cost and task progress from subdivision to survey number, parcel and project. |
| LR-9 | Move a parcel between projects, merge parcels, or split one, keeping full history. |
| LR-10 | Warn at entry when a new parcel lies within a set distance of, or overlaps, an existing one. The current tracker holds 107 such repeats. |
| LR-11 | Record site attributes per parcel: road width, frontage, access type, zoning, and hazards such as HT line, drain, lake buffer or planned road. |
| LR-12 | Record deal terms per parcel: outright, joint venture, joint development or redevelopment, with price, area share or revenue share, advance and schedule. |
| LR-13 | Track each level through its own status, for example a survey number can be “title clear” while the parcel is “agreement pending”. |

**Project stages.** Lead, evaluation, approved for pursuit, term sheet, due diligence, agreement, approvals and conversion, registration, handed over, dropped. Stage names and the tasks each stage requires are configurable.

## Tasks, workflows and resources

A task always names the level it belongs to, and the level decides who sees it and where its progress counts.

| ID | Requirement |
| --- | --- |
| TW-1 | Create a task against a project, parcel, survey number or subdivision, with assignee, due date, priority, checklist and required outputs. |
| TW-2 | Define task templates per level and stage. Adding a survey number creates its standard tasks automatically. |
| TW-3 | Apply one task to many items at once, for example “obtain encumbrance certificate” for all 14 survey numbers of a parcel, tracked individually. |
| TW-4 | Set dependencies between tasks, including across levels. A parcel agreement can wait on title clearance of every survey number in it. |
| TW-5 | Define required outputs per task type: a document, a form, photos, or a field value. A task cannot close without them. |
| TW-6 | Route approvals in configurable steps, with delegation, reminders and escalation after a set number of working days. |
| TW-7 | Measure turnaround in working days against a holiday calendar, by task type, person and month. |
| TW-8 | Raise a query on a task that pauses its clock, names who must answer, and resumes on reply. Unanswered queries escalate. |
| TW-9 | Assign people to a project with a role, and show each person’s open tasks, due dates and load across projects. |
| TW-10 | Suggest an assignee by role, current load and, for field tasks, distance to the site. |
| TW-11 | Show work as a list, board, calendar, timeline and map. |
| TW-12 | Notify by push, email and messaging app on assignment, due date, query and approval. |
| TW-13 | Record every change with who, when and, for mobile actions, where. |

**Typical tasks by level**

| Level | Examples |
| --- | --- |
| Project | Feasibility, market pricing, master plan concept, development plan approval, budget sign-off, regulatory registration |
| Parcel | Site visit, owner negotiation, term sheet, agreement, advance payment, land conversion order, boundary fencing |
| Survey number | Record of rights (RTC), mutation extract, encumbrance certificate for 30 years, title opinion, survey sketch, tax paid receipts |
| Subdivision | Subdivision (podi) sketch, owner consent, family tree and legal heir check, sale deed, khata transfer |

The turnaround rules in TW-7 and TW-8 come from current practice: the tracker measures reverts in three bands (up to 4, 5 to 7, more than 7 working days), and 40 open queries are older than 180 days with no owner.

## Mobile field capture

The mobile app works fully offline and captures as much as the phone can sense, so field staff confirm rather than type.

| ID | Requirement |
| --- | --- |
| MF-1 | Show the user’s assigned field tasks for the day as a list and on a map, with navigation to each site. |
| MF-2 | Check in at a site with GPS position, accuracy and time. Flag a check-in outside a set radius of the parcel pin and ask for a reason. |
| MF-3 | Capture photos inside the app with position, compass direction, time and device embedded. Required shots are labelled, for example access road and site elevation. |
| MF-4 | Block gallery uploads for required shots, store a hash of each photo at capture, and flag mock-location use. |
| MF-5 | Record a boundary by walking the perimeter, and calculate the enclosed area in acres and guntas for comparison with the claimed extent. |
| MF-6 | Fill the site form: road width, access, hazards checklist, surrounding development and free observations by voice or text. |
| MF-7 | Show nearby competitor projects from the master list on a map; add a dated survey to one, or create a new project. |
| MF-8 | Calculate driving distance from the site to each competitor automatically. |
| MF-9 | Read prices, charges and unit sizes from a photographed price sheet or brochure and offer them as a draft for confirmation. |
| MF-10 | Scan land documents to PDF with edge detection and attach them to the right survey number. |
| MF-11 | Save every record to an encrypted local store and sync when a network returns, with resumable photo upload. |
| MF-12 | Show sync state for every item: queued, uploading, uploaded or failed with reason. |
| MF-13 | Resolve edit conflicts field by field, keep both versions, and ask the user only when the same field changed twice. |
| MF-14 | Check out of the site, recording time on site and a completeness score for the visit. |

**Captured without typing**

| Source | Data |
| --- | --- |
| GPS | Latitude, longitude, accuracy, altitude, time |
| Reverse geocoding | Village, taluk, district, pin code, nearest road |
| Camera | Photo, position, compass direction, time |
| Camera with depth sensing | Road width estimate, to be confirmed by the user |
| Text recognition | Price sheet values, project registration number from a site board |
| Voice | Dictated observations as text |
| Device | User, app version, network state, mock-location flag |

Phone measurement of road width is accurate to roughly 5 to 10 percent, and price sheets vary by builder, so both stay drafts until a person confirms them.

## Market intelligence and pricing

Each competing project is held once in a master list, with a dated survey every time someone visits it, and linked to any number of land parcels.

| ID | Requirement |
| --- | --- |
| MI-1 | Keep a competitor master: project, developer, location, product type, land extent, total supply, floors, start and possession dates, registration number. |
| MI-2 | Add a dated survey to a competitor: launched units, sold units, stage of construction, configuration, unit sizes, enquired size. |
| MI-3 | Record the price build-up per survey: launch price, quoted base price, negotiated base price, variable charges, fixed charges, car parking and tax rate. |
| MI-4 | Calculate sold share, average monthly sales, density, total cost and all-inclusive price per square foot. No calculated value is typed. |
| MI-5 | Record resale price ranges by source for completed projects. |
| MI-6 | Link competitors to a parcel with distance, and produce the competition comparison and map for that parcel. |
| MI-7 | Record a pricing recommendation per parcel: one price per product type, with basis, date and author. |
| MI-8 | Keep every revision of a recommendation as history, with reason. |
| MI-9 | Route a recommendation for sign-off before it is released to the land head, and record verbal releases as such. |
| MI-10 | Flag surveys older than a set age, and competitors with no survey in the period. |
| MI-11 | Show micro-market views: supply, sold share, unsold stock, price bands and sales rate by product type. |
| MI-12 | Generate the site-visit report as a document from the captured data, with photos, map and comparison tables. |

MI-7 and MI-8 remove the largest data problem in the current tracker, where 113 of 650 price cells hold two prices or a revision as free text. MI-1 removes duplicate entry: about 23 projects are typed again in more than one market sheet.

## Documents, due diligence and approvals

Every document is filed against the exact land unit it proves, and a checklist shows what is still missing at each level.

| ID | Requirement |
| --- | --- |
| DD-1 | Store documents against a project, parcel, survey number or subdivision, with type, date, issuing office, validity and version. |
| DD-2 | Maintain a document checklist per level and deal type, and show percentage complete with what is missing. |
| DD-3 | Extract key fields from scanned documents, such as survey number, owner name and extent, and flag mismatches with the land record. |
| DD-4 | Build the title chain per survey number: each transfer with date, parties, document and registration reference. |
| DD-5 | Record risks per land unit, for example litigation, tenancy claim, grant-land restriction, minor’s share, acquisition notice or encroachment, with severity and action. |
| DD-6 | Record the legal opinion per survey number as clear, clear with conditions, or not clear, with conditions tracked as tasks. |
| DD-7 | Track each statutory approval with authority, application date, reference number, fees, follow-up dates, expected date and outcome. |
| DD-8 | Track owner payments against the deal schedule, linked to the milestone that releases each one. |
| DD-9 | Share a single task and its upload slot with an external party through an expiring link. |
| DD-10 | Control document access by role, watermark downloads, and log every view and download. |
| DD-11 | Remind owners of documents and approvals 30 days before expiry. |

**Standard document list (Karnataka)**

| Level | Documents |
| --- | --- |
| Survey number or subdivision | Record of rights (RTC), mutation register extract, encumbrance certificate, survey sketch and boundary record (tippani, 11E sketch), khata, tax paid receipts, parent deeds, family tree, owner identity proofs |
| Parcel | Term sheet, agreement to sell or joint development agreement, power of attorney, land conversion order, title opinion, public notice, payment receipts |
| Project | Zoning certificate, development plan approval, no-objection certificates, regulatory registration, feasibility and pricing reports |

The document list and the approval list are master data, so each state or authority can have its own set.

## Dashboards and reporting

Each role opens on the view that answers its first question of the day, and every number drills down to the land unit behind it.

| ID | Dashboard | Shows |
| --- | --- | --- |
| DR-1 | Portfolio | Projects by stage, total acres, committed cost, projects blocked and why |
| DR-2 | Project | Parcels and survey numbers by status on a map, milestone timeline, open risks, document completeness |
| DR-3 | Land pipeline | Parcels received, evaluated, priced, queried and dropped, by land head, region and month |
| DR-4 | Turnaround | Working days by task type, person and month, in bands, with ageing of open items |
| DR-5 | Field activity | Visits per person per day, time on site, distance travelled, visits outside the site radius |
| DR-6 | Workload | Open tasks and due dates per person and team |
| DR-7 | Market | Supply, sold share, price bands and sales rate by micro-market and product type |
| DR-8 | Approvals | Statutory approvals by authority, days pending, next follow-up |

- DR-9: Export any view to spreadsheet and PDF, and schedule it by email.
- DR-10: Let users save filters and build their own tables and charts from the reporting data.
- DR-11: Show data quality: records with missing required fields, stale surveys and unresolved duplicates.

## Non-functional requirements

| Area | Requirement |
| --- | --- |
| Offline | The mobile app completes a full site visit with no network, and holds at least 7 days of work locally. |
| Sync | A record is never lost or duplicated on retry. Photos upload in resumable chunks in the background. |
| Performance | Web pages respond within 2 seconds for 95 percent of requests. The mobile app opens to the task list within 3 seconds. |
| Scale | 500 named users, 50,000 land units, 5 million photos and documents, without redesign. |
| Availability | 99.9 percent monthly for the API, with zero-downtime releases. |
| Recovery | Data loss of no more than 15 minutes and service restored within 4 hours after a regional failure. |
| Security | Company single sign-on with multi-factor sign-in, encryption in transit and at rest, encrypted local store, remote wipe of app data. |
| Access control | Role and project based, with field-level restriction for prices, deal terms and owner contacts. |
| Audit | Every create, change, view of a restricted field, and download is logged and cannot be edited. |
| Privacy | Owner personal data handled under the Digital Personal Data Protection Act 2023: stated purpose, retention period and deletion on request. |
| Data residency | All data stored in India. |
| Devices | Android 10 and later, iOS 16 and later, and current desktop browsers. |
| Language | English first, with Kannada, Tamil, Telugu and Hindi labels for field screens. |
| Accessibility | Web meets WCAG 2.1 level AA. Field screens are usable one-handed in sunlight. |
| Observability | Central logs, metrics, traces and mobile crash reports, with alerts on sync failures. |
| Configurability | Stages, task templates, checklists, document types and approval steps change without a code release. |

The scale, availability and recovery figures are proposed targets and need confirmation against the business’s size and budget.

## UX design

The land hierarchy is the navigation: users always know which project, parcel, survey number and subdivision they are in, and can move up or down one level in one tap.

**Principles**

- **One hierarchy everywhere.** A breadcrumb and a collapsible land tree appear on every web screen. Tasks, documents and risks are tabs on whichever level is open.
- **Map and table are equals.** Every list of land has a map view with the same filters, coloured by status.
- **Capture, then confirm.** The phone fills what it can sense; the user corrects. Typing is the last resort.
- **Fixed choices over free text.** Product, deal type, stage and hazards are picked from lists. Extent and width are a number plus a unit.
- **Show sync honestly.** Every mobile record shows whether it is saved on the phone or on the server.
- **One primary action per screen.** Field screens use large targets, high contrast and bottom-placed buttons for one-handed use.
- **Roll-up at a glance.** Each level shows a progress bar built from the levels beneath it, with blocked items in red.

**Web screens**

| Screen | Purpose |
| --- | --- |
| Home | My tasks, my approvals, items waiting on me, recent projects |
| Portfolio | All projects as cards, table or map, filtered by stage and region |
| Project workspace | Land tree on the left; overview, map, tasks, documents, risks, market, payments and team as tabs |
| Land unit page | Extent, owners, status, title chain, documents checklist, tasks, history |
| Task views | List, board, calendar, timeline, with bulk create and bulk assign |
| Map explorer | Parcels, survey boundaries, competitors, planned roads and zoning layers |
| Competitor page | Master details, survey history as a price and sales trend, linked parcels |
| Pricing workbench | Competitors side by side for a parcel, recommendation entry, revision history |
| Reports | Dashboards, saved views, exports |
| Administration | Users, roles, templates, master lists, holiday calendar |

**Mobile screens**

| Screen | Purpose |
| --- | --- |
| Today | Assigned visits and tasks as list and map, with sync state |
| Site check-in | GPS lock, distance from pin, start visit |
| Site capture | Guided steps: photos, boundary walk, site form, hazards |
| Competitors nearby | Map of known projects, add survey, add new project |
| Competitor survey | Form with live calculations and price sheet scan |
| Document scan | Scan, pick document type, pick land unit |
| Task detail | Checklist, outputs, comments, raise query, complete |
| Approvals | Approve, reject or return with one swipe and a reason |
| Sync centre | Queue, failures, retry |

**Design system.** One shared token set for colour, type and spacing across web and mobile, a status colour scale used identically on maps, boards and badges, and light and dark themes.

## High-level architecture

Three clients call one versioned API, which fronts six service modules sharing a relational database with map support.

*Diagram: Web and mobile clients share one API over modular services (architecture · 3 clients, 1 gateway, 6 service modules, data stores and external systems)*

The mobile app reads and writes its own local store; the field and sync module exchanges changes with it whenever a network is available.

**Key decisions**

| Area | Choice | Reason |
| --- | --- | --- |
| Service shape | One deployable with separate modules | Simpler to build and run for a small team; a module can be split out later if it needs its own scaling |
| Mobile | React Native with TypeScript, encrypted SQLite local store | One codebase for Android and iOS, with mature camera, location and background upload libraries |
| Web | React with TypeScript | Shares the design tokens, validation rules and API client with mobile |
| API | ASP.NET Core or Node with TypeScript, REST described in OpenAPI | Either fits; choose by the team’s skills |
| Database | PostgreSQL with PostGIS | Land boundaries, overlap checks and nearby searches are native queries |
| Files | Object storage with signed, resumable uploads | Photos go straight from phone to storage, not through the API servers |
| Sync | Change log per device, unique key per change, field-level merge | Safe retries and few conflicts on poor networks |
| Background work | Queue with workers | Text recognition, report generation and notifications do not slow user requests |
| Workflow | Configurable step engine stored as data | Stages, approvals and templates change without a release |
| Identity | OpenID Connect to the company identity provider | Single sign-on and automatic removal of leavers |
| Hosting | Managed containers in an India cloud region, defined as code | Data residency, repeatable environments, zero-downtime releases |
| Reporting | Read replica with reporting views | Dashboards never slow field sync |

**Security layers.** Sign-in at the gateway, role and project checks in every module, field-level restriction in the data layer, encryption in transit and at rest, and an append-only audit log.

## Data model and API

Tasks, documents, risks and comments all point at a “land scope”: one reference that can name a project, parcel, survey number or subdivision. This single rule is what lets work attach at any level and roll up.

| Entity | Key fields | Relates to |
| --- | --- | --- |
| Project | Name, city, micro-market, product, stage | Has many parcels and members |
| Parcel | Name, extent, deal type, deal terms, boundary, site attributes | Belongs to a project; has many survey numbers |
| Survey number | Number, village, hobli, taluk, district, extent, kharab, boundary | Belongs to a parcel; has many subdivisions |
| Subdivision | Hissa number, extent, status | Belongs to a survey number |
| Owner and holding | Person, share, contact | Links owners to survey numbers or subdivisions |
| Member | Person, role, project, optional parcel | Links people to projects |
| Task | Type, scope, assignee, due date, status, outputs, dependencies | Points at a land scope |
| Workflow instance | Template, current step, approvers, clock | Drives a task or approval |
| Document | Type, scope, version, validity, extracted fields | Points at a land scope |
| Risk | Type, severity, action, status | Points at a land scope |
| Site visit | Check-in, check-out, track, form, completeness | Belongs to a parcel and a task |
| Photo | File, position, direction, time, hash, label | Belongs to a visit or task |
| Competitor project | Developer, location, product, supply | Linked to parcels with distance |
| Competitor survey | Date, units sold, stage, price build-up | Belongs to a competitor project |
| Price recommendation | Product, price, basis, revision, sign-off | Belongs to a parcel |
| Statutory approval | Authority, reference, dates, outcome | Points at a land scope |
| Payment | Payee, amount, milestone, status | Belongs to a parcel |
| Audit event | Actor, action, record, time, position | Covers every entity |

**API outline.** A versioned REST API over HTTPS, described in OpenAPI, with token-based sign-in from the identity provider.

| Group | Endpoints |
| --- | --- |
| Land | `/projects`, `/projects/{id}/parcels`, `/parcels/{id}/survey-numbers`, `/survey-numbers/{id}/subdivisions`, `/projects/{id}/tree` |
| Work | `/tasks?scope=`, `/tasks/bulk`, `/task-templates`, `/workflows/{id}/actions`, `/queries` |
| Field | `/visits`, `/visits/{id}/check-in`, `/visits/{id}/boundary`, `/uploads` (resumable) |
| Market | `/competitors?near=&radius=`, `/competitors/{id}/surveys`, `/parcels/{id}/recommendations` |
| Documents | `/documents?scope=`, `/documents/{id}/versions`, `/checklists?scope=` |
| Sync | `/sync/pull?since=`, `/sync/push` (batched, each change with a unique key) |
| Reporting | `/reports/{name}`, `/exports` |
| Events | Webhooks for task, approval and stage changes |

Every write carries a client-generated unique key, so a retried request from a phone with a poor network is applied once.

## Integrations

| System | Purpose | Direction |
| --- | --- | --- |
| Company identity provider | Single sign-on, groups, leavers | In |
| Maps and routing provider | Base maps, satellite view, geocoding, driving distance | In |
| Karnataka land records (Bhoomi, Kaveri, Dishank) | Record of rights, encumbrance and survey map lookup, where permitted | In |
| Real estate regulator (RERA) portal | Competitor registration details and quarterly progress | In |
| Property portals | Resale price ranges | In |
| Text recognition service | Price sheets and land documents | Out and in |
| Email, push and messaging | Notifications and reminders | Out |
| Finance system | Payment requests and payment status | Both |
| Document signing | Internal approvals and agreements | Both |
| Business intelligence tool | Reporting data for self-service analysis | Out |
| Sales and construction systems | Project handover at the end of the land phase | Out |

Government portals do not all offer a supported interface. Where none exists, the platform stores the reference number and the downloaded document, and the lookup stays a manual task.

## Delivery phases

Delivery runs in four phases, each ending at a gate that proves the previous way of working can be retired.

*Diagram: Field capture ships second, once the land records it writes to exist (delivery roadmap · 4 phases, each with its exit gate)*

Phase 2 is highlighted because it delivers the mobile app, the part field staff will use daily. Phase durations depend on team size and the answers to the open questions, so none are stated here.

## Open questions and assumptions

**Questions**

- [ ] Does a web API or database already exist, or is this a new build?
- [ ] Is the first release Android only, or Android and iOS?
- [ ] Which cities and states are in scope after Bangalore? Each needs its own land terms and document list.
- [ ] Can one survey number belong to two parcels when only part of it is bought, or is a subdivision always created first?
- [ ] Which company systems must it connect to: identity provider, finance, document storage?
- [ ] Who approves a parcel for evaluation and who signs off pricing, and do limits vary by size or value?
- [ ] Are external advocates and surveyors given access, or do staff upload on their behalf?
- [ ] Cloud provider preference, and any rule beyond storing data in India?
- [ ] Should the 941 parcels and 269 competitor records in the current spreadsheets be migrated?

**Assumptions**

- Land terms and documents follow Karnataka practice.
- A parcel is one deal with one owner group; a project is one planned development.
- Field staff use company-managed or enrolled personal phones.
- Scale and service targets in the non-functional section are proposals, not confirmed figures.
