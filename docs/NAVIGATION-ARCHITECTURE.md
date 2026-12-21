# PropIntel — Role-Based, Object-Centric Navigation: Architecture and UI/UX Gap Report

For review before any code change (brief §15). Date: 21 Dec 2026. Baseline: `docs/LAND-ACQUISITION-AUDIT.md` sections 1–12.

Labels as in the audit: **[Exists]** verified in code; **[Gap]** missing or incorrect; **[Proposed]** design; **[Confirm]** needs a business decision.

---

## 0. Baseline check (brief §13)

| Audit item | State in the code today | Evidence |
|---|---|---|
| Phase 0 security | Port 5432 closed to the internet (firewall rule). **Still open:** weak database password `admin`, server Administrator password shared in chat, plain http. | Port check from outside: closed |
| Phase 1 Pricing desk | Present and working | npm/dotnet tests; server: 941 requests |
| Phase 2 Assessment report | Present and working | Report versions, Nandi figures reproduced |
| Phase 3a Opportunities | Present and working | Server: 941 opportunities, all requests linked |
| **Phase 3b land register** | **Built, tested and deployed** (audit §12); **not yet committed to Git**. The brief lists it as outstanding; it is not. What remains of 3b is **stage 3c**: the plan reads its parcels from the register (single copy). | npm 113/113, dotnet 17/17; plans = register parcel by parcel (17/28/21) |

---

## 1. Current navigation [Exists]

**Sidebar (16 permanent items + 1 platform item):**

| Group | Items |
|---|---|
| Workspace | Dashboard · Portfolio · Projects · Opportunities · Pricing desk · Market · People's load · Verification Requests · Tasks & Approvals |
| Relationship & Insights | Customers & Partners · Reports & Analytics · Reports & Documentation · Apps |
| Administration | People, roles and skills · Project types · Accounts and settings |
| Platform | Organizations (platform administrator) |

**Routes (30):** `/dashboard`, `/portfolio`, `/projects`, `/projects/:id`, `/projects/:id/plan/:section` (17 plan tabs), `/projects/:id/status`, `/projects/:id/valuation/:key`, `/opportunities`, `/opportunities/:id`, `/pricing`, `/pricing-report/:id/:v` (standalone), `/market`, `/people-load`, `/properties`, `/properties/:id/:tab` (16 property tabs), `/requests`, `/tasks`, `/partners`, `/reports`, `/report-center`, `/report-builder`, `/agreements`, `/apps`, `/people`, `/attributes`, `/project-types`, `/admin`, `/organizations`, `/help`, `/field` (standalone phone app).

**Problems:**

1. **Menu-driven growth.** Each module added in phases 1–3 became a sidebar item (Opportunities, Pricing desk, Market, People's load). The user must know which module holds a task.
2. **The same land appears in four places:** an opportunity (Opportunities), its pricing requests (Pricing desk), its parcels (opportunity Land tab, or a project's plan Land tab), its registered property (Properties). There is no single place to open "the land".
3. **Three inboxes:** Tasks & Approvals (steps + plan work + decisions), the bell (notices), Pricing desk (requests by evaluator). The field app has its own list.
4. **No role-specific home.** Dashboard is the same for every person; the sidebar hides only the Administration group from non-administrators.
5. **Two product generations side by side:** the property verification product (Properties, Verification Requests, Customers & Partners, Reports & Documentation, Apps wireframe) and the land acquisition platform.
6. **Search** covers properties and IDs only (top bar), not opportunities, parcels, survey numbers, owners, pricing requests or competitors.
7. **Settings are scattered:** the working calendar sits on Project types; status mapping on the Pricing desk; duplicate rules in the land register; approval routes per project.

---

## 2. Proposed global navigation [Proposed]

Seven destinations, the same for everyone; each is filtered by what the person may see. Administration is shown only to administrators.

| # | Destination | What it is | Replaces |
|---|---|---|---|
| 1 | **Home** | Role-specific dashboard (§6) | Dashboard |
| 2 | **My Work** | One inbox of everything waiting for this person (§5) | Tasks & Approvals, bell items, the evaluator's view of the Pricing desk, the office view of field work |
| 3 | **Land** | Opportunity pipeline: search, filters, saved views, mine / my team / all; opens the opportunity workspace | Opportunities, Pricing desk (as a register view), Projects (as the post-approval view of an opportunity) |
| 4 | **Portfolio** | Organization-wide pipeline in acres, projects, land inventory, people's load | Portfolio, People's load, Projects list |
| 5 | **Market** | Market areas, competitors, surveys, pricing benchmarks | Market |
| 6 | **Reports** | Management and departmental reports, issued report versions | Reports & Analytics, Reports & Documentation, Report builder |
| 7 | **Administration** | Organization, people, departments, roles and permissions, workflow templates, approval authorities, master data (calendar, statuses, duplicate rules, deal types), integrations, audit log | People/roles/skills, Project types, Accounts and settings, Organizations |

**Global search** sits in the top bar (§9). **The bell** stays for alerts only; anything that needs action is in My Work.

**Not in the sidebar any more:** Pricing desk, People's load, Verification Requests, Customers & Partners, Apps, Projects (each becomes a view or a section, §4, §10).

---

## 3. Object hierarchy [Proposed]

```
Organization
└─ Land Opportunity  (OPP-xxxxx)                       ← primary object
   ├─ Land Parcel (LP-xxxxx)  ──< Survey Number (with subdivision) ──< Owner share >── Landowner (LO-xxxxx)
   │                          ──< Field Investigation (assignment ──< visits ──< photos, GPS, boundary)
   │                          ──< Legal observation / document
   ├─ Pricing Request (PRQ-xxxxx) ──< report versions ──> Competitor projects (Market)
   ├─ Assessment (technical | market | commercial | legal | valuation)  ──< findings, evidence, decision
   ├─ Broker
   ├─ Approval cycle (workflow instance ──< tasks ──< decisions)
   ├─ Acquisition Transaction (per landowner) ──< offers, agreement versions, payment milestones, registration
   ├─ Project (after approval: schedule, budget, risks, deliverables)
   └─ Development Handover (package ──< acceptance)
Registered Property (existing product: title chain, EC, patta, documents) >──< Land Parcel
Competitor project (Market) ──< surveys
```

**[Exists]** opportunities, parcels, survey numbers, owners and shares, pricing requests, report versions, brokers, competitors, projects, properties. **[Gap]** field investigation as an object (today: plan visits tied to activities), assessments, approval cycles, acquisition transactions, handover package as an object.

---

## 4. Object workspace definitions [Proposed]

Every object has one URL, one header, contextual sections (tabs) and a right-side panel. Sections appear only when relevant to the object's stage **and** permitted to the person; the API enforces the same.

### 4.1 Land Opportunity — `/land/:opportunityId/:section?`

**Header:** ID · name · village/taluk · extent · deal type · status · land head · acquisition manager. **Health strip:** lifecycle stage, departments done/pending, decisions pending, critical risks, open queries, SLA warnings.

| Section | Contents | Source today | Shown when |
|---|---|---|---|
| Overview | Fields, health, next steps | Opportunity overview [Exists] | Always |
| Parcels | Parcels, survey numbers, assembly summary, map | Land tab [Exists] | Always |
| Owners | Landowners and their shares across the opportunity | Land tab, owner-wise extent [Exists, partial] | Parcels exist |
| Brokers & sources | Brokers, source | Brokers tab [Exists] | Always |
| Map | Parcels, boundaries, competitors | Plan map [partial]; [Gap] PostGIS | Coordinates exist |
| Field | Investigations, visits, photos, sync status | Plan visits [Exists, in project only] | Investigation assigned |
| Pricing | Pricing requests, comparables, report versions | Pricing tab [Exists] | Always |
| Feasibility | Technical and commercial assessments | [Gap] | From screening |
| Legal | Observations, opinions, clearance per survey number | Plan survey legal status [partial] | From screening |
| Documents | Documents of the opportunity, parcels, owners | Property documents [Exists, by property] | Always |
| Workflow | Lifecycle timeline, approval cycles, decisions | [Gap] engine; plan approval routes [Exists] | Always |
| Negotiation | Offers per owner | Plan owners: asking/negotiated [partial] | Approved for pursuit |
| Acquisition | Agreements, payments, registration | Plan owners/payments [partial] | Approved for pursuit |
| Project | Schedule, budget, risks (today's plan) | Plan [Exists] | Project made |
| Reports | Issued reports of all kinds | Pricing reports [Exists] | Any issued |
| History | Every change to the opportunity and its children | Logs [Exists, per object] | Always |

**Right panel:** next action for this person, assignee and due date, pending approval, critical risk, recent activity.

### 4.2 Land Parcel — `/land/:opportunityId/parcels/:parcelId`
ID, opportunity (with association history), extent, survey numbers and subdivisions, owners and shares, boundary and GPS, road access, physical conditions (from field), visits and photos, documents, legal status per survey number, technical findings, acquisition status, history. [Exists]: register parcel data and history. [Gap]: parcel page itself, field/legal/technical sections.

### 4.3 Landowner — `/owners/:ownerId`
Profile, contact (restricted), survey numbers and shares across opportunities, ownership documents, verification, offers, negotiation, agreements, payments, outstanding amount (restricted to money roles), registration. [Exists]: owner record and shares. [Gap]: page, documents, transactions.

### 4.4 Field Investigation — `/field-investigations/:id` (office) and `/field` (phone)
Opportunity, parcel, location, survey numbers, assigned surveyors, instructions, previous visits, checklist, GPS, boundary, photos, observations, draft and sync status, submission and verification. [Exists]: phone app, visits, photos with fingerprints, review of the visit report. [Gap]: assignment object outside a project, multiple surveyors, checklist from configuration, verification.

### 4.5 Pricing Request — `/pricing/:requestId`
Request, opportunity, parcels, land head, evaluator, visit status, recommended price, comparables, calculations, queries, TAT, comments, report and versions, history. [Exists]: all of it in a drawer of the Pricing desk. [Gap]: a page of its own; query history as entries (today a date field).

### 4.6 Assessment — `/assessments/:id`
Type (technical, market, commercial, legal, valuation), department, evaluator, evidence, findings, risks, review, status, decision history. [Gap] for technical, commercial, legal; [Exists] valuation assessments on properties (old product) and pricing (market).

### 4.7 Acquisition Transaction — `/acquisitions/:id`
Landowner, parcels, consideration, agreement versions, payment milestones and status, registration and documents, outstanding obligations, completion. [Partial] in plan owners and payments; [Gap] as an object.

### 4.8 Development Handover — `/land/:opportunityId/handover`
Acquired land, registered parcels, boundary, survey numbers, ownership documents, legal clearance, technical reports, commercial approvals, risks, conditions, acceptance. [Partial] plan handover with conditions; [Gap] package and receiving acceptance.

---

## 5. My Work [Proposed]

One list built from every source, each item once:

| Source | Item | Today |
|---|---|---|
| Project steps | Step to do or approve | Tasks & Approvals [Exists] |
| Plan | Activities owned, change requests, deliverables, business case | Tasks & Approvals [Exists] |
| Pricing desk | Requests where I am evaluator; queries where I am land head | [Gap] (desk shows all) |
| Field | Investigations assigned to me | Field app list [Exists, phone only] |
| Assessments | Assessments assigned / to review | [Gap] |
| Workflow | Approvals waiting for me, delegated to me, escalated | Plan routes and delegations [partial] |
| Land register | Duplicates to resolve, survey numbers without owners (for the manager) | [Gap] |

**Tabs:** All · Assigned to me · Pending action · Awaiting my review · Awaiting my approval · Queries · Overdue · Completed · Delegated.
**Columns:** ID · type · opportunity · parcel · department · assignee · priority · due · SLA · status · next action.
**Click:** opens the object workspace at the section (e.g. `/land/OPP-00899/pricing?request=PRQ-00899`).
**No duplicates:** a work item is a reference to the object (type + id), not a copy; the same assessment in two queues is one row.

---

## 6. Role-to-workspace matrix [Proposed, Confirm roles]

Roles are **organization roles** assigned to accounts (several per person), separate from project roles. Today's organization roles (Administrator, Operations, Advocate, Valuer, Surveyor, Deed writer, Property owner, Project participant) do not match the brief; the mapping below is proposed for confirmation.

| Brief role | Proposed role | From today | Home | My Work shows | Workspaces (sections) |
|---|---|---|---|---|---|
| Land acquisition manager | Acquisition manager | Operations / project manager | My opportunities, pipeline, investigations, pricing, legal pending, negotiations | Opportunity tasks, queries to answer, approvals of the plan | Opportunity (all sections), parcel, owner (no money unless money role) |
| Land head | Land head | — (text field today) | My sourced opportunities, pricing done/pending, queries, hold, TAT | Queries on my requests, reports issued | Opportunity: Overview, Parcels, Pricing, Brokers, History |
| Field investigator | Surveyor / Field investigator | Surveyor | Today's assignments, drafts, failed sync | Investigations assigned | Field investigation; parcel (read); phone app |
| Pricing analyst | Pricing analyst | — | Incoming requests, assigned, pending visits, reports to issue, TAT | Requests where evaluator, queries | Pricing request; opportunity: Pricing, Parcels, Map; Market |
| Technical | Technical reviewer | — | Assessments assigned, constraints | Technical assessments | Assessment; opportunity: Field, Feasibility, Map |
| Legal | Legal reviewer | Advocate | Reviews, observations, clearance pending | Legal assessments, document requests | Opportunity: Legal, Documents, Owners; property (title chain) |
| Finance / commercial | Commercial reviewer (money role) | Finance (project role) | Commercial assessments, approval requests | Commercial assessments | Opportunity: Feasibility (commercial), Acquisition, Negotiation |
| Management / approver | Approver | Project sponsor / PMO | Pipeline, decisions waiting, clearances, risks, acres | Decisions | Opportunity: consolidated Overview, all assessments (read), Workflow |
| System administrator | Administrator | Administrator | Configuration, users, audit, health | — | Administration |

**[Confirm]** the role list; whether a land head is always a user (today often a name from the tracker); department list.

## 7. Role-to-action matrix [Proposed]

| Action (contextual, on the object) | Acq. mgr | Land head | Field | Pricing | Technical | Legal | Commercial | Approver | Admin |
|---|---|---|---|---|---|---|---|---|---|
| Create opportunity / submit parcel for pricing | ✓ | ✓ | | | | | | | ✓ |
| Edit opportunity, parcels, owners | ✓ | own | | | | | | | ✓ |
| Assign field investigation | ✓ | | | ✓ | | | | | |
| Record visit, photos, boundary | | | ✓ assigned | ✓ assigned | | | | | |
| Record pricing, issue pricing report | | | | ✓ assigned | | | | | |
| Raise / answer query | ✓ | ✓ answer | | ✓ raise | ✓ | ✓ | ✓ | ✓ raise | |
| Record technical findings, submit | | | | | ✓ assigned | | | | |
| Record legal observations, opinion, clearance | | | | | | ✓ assigned | | | |
| Record commercial scenarios, submit | | | | | | | ✓ assigned | | |
| Approve / approve with conditions / request info / hold / reject | | | | | | | | ✓ by authority | override with reason |
| Record offers, agreements, payments | ✓ | | | | | | ✓ money | | |
| Accept handover | | | | | | | | receiving dept. | |
| Configure workflow, roles, rules | | | | | | | | | ✓ |

"Assigned" = only on items assigned to the person; the API checks the assignment, not only the role.

## 8. Permission matrix [Proposed]

Permissions are **verbs on objects** (see, create, modify, submit, verify, approve, administer), granted to roles, narrowed by **scope**:

| Scope | Meaning | Today |
|---|---|---|
| Organization | Row-level security per tenant | [Exists] PostgreSQL RLS — kept |
| Department | Assessments and work of the department | [Gap] |
| Assignment | Items assigned to the person (or delegated to them for dates) | [Partial] plan activities, steps |
| Opportunity | Opportunities where the person is manager, land head, team member | [Gap] (today: all of the organization) |
| Parcel | A person limited to some parcels | [Exists] plan scopes — moved to opportunity level |
| Field | Restricted fields: prices, payments, owners' contacts | [Exists] money roles, logged viewing — extended to opportunity, owner, acquisition |
| Approval authority | Who may decide what, by amount/extent thresholds | [Partial] plan approval routes; [Gap] thresholds in configuration |

Enforced in API endpoints and services (same checks in the mock and .NET). The UI hides what the API would refuse; it never decides alone.

## 9. Global search [Proposed]

`GET /api/search?q=` across opportunities (ID, name, village), parcels (ID, name), survey numbers (number + subdivision), landowners, brokers, pricing requests, competitors, properties, projects — each filtered by the person's permissions, results grouped by type, each opening its workspace. [Exists] property search only.

## 10. Screen consolidation and retirement plan

| Today | Becomes | Data change | When |
|---|---|---|---|
| Dashboard | Home (role-specific) | none | Step 2 |
| Tasks & Approvals + bell actions | My Work | none (references) | Step 2 |
| Opportunities list | Land | none | Step 2 |
| Opportunity workspace | `/land/:id` with sections (§4.1) | none | Step 2 |
| Pricing desk | Land → view "Pricing register" + Pricing request page; dashboard part → Reports and the pricing analyst's Home | none | Step 3 |
| Projects list | Portfolio → Projects view; a project opens as its opportunity's **Project** section (projects without an opportunity keep `/projects/:id`) | none (3a made opportunities for projects) | Step 3 |
| People's load | Portfolio → People view | none | Step 2 |
| Market | Market (kept) | none | — |
| Reports & Analytics, Reports & Documentation, Report builder | Reports | none | Step 3 |
| Properties, Verification Requests, Customers & Partners | **[Confirm]** keep as the property verification product under one destination "Properties", or fold properties into parcels (a parcel links to registered properties) | none | Step 4 |
| Apps (wireframe) | **Retired** after the field investigation object is verified (audit §2.F) | migrate legacy FieldVisit rows | Phase 4 |
| People/roles/skills, Project types, Accounts, Organizations, working calendar, status mapping, duplicate rules | Administration sections | none | Step 2 |

**Retirement rule:** nothing is removed until its replacement is built, migrated and tested; old URLs redirect to the new workspace for one release.

## 11. User journeys (target, brief §16)

| # | Journey | Today | After |
|---|---|---|---|
| 1 | Acquisition manager: Home → My Work → opportunity → assign investigation → monitor → feasibility → acquisition | Opportunities → workspace; investigation needs a project plan; no feasibility; acquisition in plan | All inside `/land/:id`; actions in the right panel |
| 2 | Field investigator: My Work → investigation → parcel → visit → GPS → photos → checklist → submit → sync | Phone app list (project activities only) → visit | Same phone flow, assignments from My Work, no project needed |
| 3 | Pricing analyst: My Work → request → parcel → competitors → price → report → submit | Pricing desk → drawer | My Work → pricing request page (same features) |
| 4 | Legal: My Work → legal assessment → documents → observations → clarification → clearance | Plan survey legal status; property legal review | Assessment page with observations and clearance |
| 5 | Approver: Home → decisions → consolidated opportunity → approve with conditions / reject | Plan business case route | Opportunity Workflow section with all assessments |
| 6 | Admin: Administration → users, roles, permissions, workflow templates | Three separate admin pages | One Administration area |

Each journey becomes an automated end-to-end test (browser, signed in per role) in Phase 10, with checks of navigation, information shown, actions offered, API refusals, persistence, no duplicate work items, history.

## 12. Contextual action rules

1. An action is shown when **(a)** the object's stage allows it, **(b)** the person holds the permission in scope, **(c)** the item is assigned to them where assignment is required. The API checks (a)–(c) again.
2. The right panel shows **one primary next action** per person (e.g. "Record pricing" for the assigned evaluator, "Decide" for the approver), others in a menu.
3. Restricted information is not sent by the API to a person without the permission (as money fields are today), not merely hidden.
4. Every action writes history on the object.

---

## 13. UI/UX gap report

| # | Requirement (brief) | Today | Gap | Priority |
|---|---|---|---|---|
| U1 | Compact global navigation (§3) | 16 sidebar items | Restructure to 7 destinations | P1 |
| U2 | Role-specific Home (§5) | One dashboard | Home per role from real data | P1 |
| U3 | One My Work (§7) | Tasks & Approvals + bell + desk + phone list | Unified inbox with tabs, SLA, next action, deep links | P1 |
| U4 | Opportunity workspace layout (§8) | Header + 5 tabs | Health strip, sections by stage/permission, right panel | P1 |
| U5 | Parcel workspace (§4.2) | Parcel rows in a tab | Parcel page | P1 |
| U6 | Landowner workspace (§4.3) | Owner-wise table | Owner page; restricted contact/money | P2 |
| U7 | Field investigation from My Work (§4.4) | Needs a project activity | Investigation object (Phase 4) | P1 |
| U8 | Pricing request workspace (§4.5) | Drawer in desk | Page; query history | P2 |
| U9 | Assessment workspaces (§4.6) | Missing (technical/commercial/legal) | Phase 5 | P1 |
| U10 | Workflow timeline from persisted instances (§9) | Static stages in plan; no engine | Phase 6 + timeline | P1 |
| U11 | Global search (§10) | Properties only | Search API + results | P1 |
| U12 | Role/permission model (§11) | Organization roles of the old product; project roles; money roles | New roles, departments, scopes, verbs; API enforcement | P1 |
| U13 | Contextual actions (§6) | Buttons per page | Rules §12 | P1 |
| U14 | Administration in one place | Three pages + settings scattered | Administration sections | P2 |
| U15 | No dummy controls (§12) | Apps wireframe; "not connected" notices (data room e-mail, patta reading) | Retire / label honestly | P1 (Apps), P3 others |
| U16 | Saved views and filters | Portfolio saved views only | On Land, My Work | P3 |
| U17 | Mobile responsiveness | Field app mobile-first; office screens responsive but dense | Review per workspace | P2 |

## 14. Implementation plan, in dependency order

| Step | Content | Depends on |
|---|---|---|
| **0** | Security: change the `admin` database password (and the apps that use it), the server Administrator password, https with a domain and certificate | Your domain and a maintenance window **[Confirm]** |
| **1** | Commit stage 3b; this document approved | — |
| **2** | Navigation shell: 7 destinations, `/land/:id` workspace layout (header, health strip, right panel, sections), Home per role (from existing data), My Work (from existing sources), Portfolio views, Administration area, search API for existing objects, old URLs redirect | Roles confirmed (§6) |
| **3** | Permission model: organization roles, departments, scopes, verbs; enforced in both APIs; tests per endpoint | Step 2 |
| **4** | Stage 3c (plan reads parcels from the register); parcel and owner pages | Step 2 |
| **5** | Phase 4 field investigation object; retire Apps and legacy FieldVisit after migration | Steps 2–4 |
| **6** | Phase 5 assessments; Phase 6 workflow engine and timeline | Step 5 |
| **7** | Phase 7 acquisition transactions and handover | Step 6 |
| **8** | Phase 8 dashboards and server-generated PDF/Excel | Step 7 |
| **9** | Phase 9 GIS (PostGIS locally and on the server; map provider in configuration) | Map licence **[Confirm]** |
| **10** | Phase 10 journey tests per role, authorization tests per endpoint, performance | Throughout |

## 15. Decisions needed before Step 2

1. **Roles** (§6): the nine roles, their names, and whether one person can hold several (proposed: yes).
2. **Departments:** Land Acquisition, Field Investigation, Technical, Market Intelligence & Pricing, Finance, Legal, Management, Registration, Development — keep, rename, drop?
3. **Land head:** always a user account, or also a name only (as in the tracker)?
4. **The property verification product** (Properties, Verification Requests, Customers & Partners): keep as its own destination, or fold into parcels?
5. **Projects:** after approval, is the project always reached through its opportunity (proposed), or also as its own list?
6. **Working calendar:** is the second Saturday off for the whole company or only the pricing team? (Moves to Administration either way.)
7. **Https:** the domain name to use for the server.

---

## 16. Progress — Step 2, first part (21 Dec 2026)

Done, in the mock and .NET APIs alike, with tests (npm 116/116, dotnet 20/20):

- **Seven destinations** in the sidebar: Home, My Work, Land, Portfolio, Market, Reports, Administration. Pages that were menu items are tabs of their destination (Land: Opportunities · Pricing register; Portfolio: Overview · Projects and properties · People's load · Verification requests · Customers & partners; Reports: Analytics · Documentation · Report builder; Administration: Accounts and settings · People, roles and skills · Project types). Project participants and property owners still see only their projects.
- **Object addresses:** `/land/:id/:section` (e.g. `/land/OPP-00899/pricing`); `/land/pricing?request=PRQ-…` opens a request; `/market?competitor=…` opens a competitor. Old addresses (`/opportunities`, `/pricing`, `/tasks`) redirect.
- **My Work** now includes pricing requests: the evaluator gets "Record the pricing" while a request is in progress, the land head "Answer the query" when one is raised (rule: `pricingWork` in server/pricing.js and `PricingRules.WorkStep`).
- **Global search** `/api/search`: opportunities, parcels, survey numbers (as "45/2"), landowners (never by or with their contact), pricing requests, competitors, the projects the person is on, properties (server/search.js, Services/SearchRules.cs, Controllers/SearchController.cs).

Not yet: Home per role, the opportunity workspace's health strip and right panel, and the new roles. These wait for the decisions in §15.
