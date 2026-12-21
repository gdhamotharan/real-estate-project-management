# PropIntel — Land Acquisition Platform: Audit, Gap Analysis and Phased Plan

Stage 1 (audit) and Stage 2 (architecture) of the master prompt. **No code was changed in producing this document.**
Date: 21 Dec 2026. Repository branch: `feature/plan-and-land-aggregation` (commit `78a44a4`).

Every statement is labelled by its basis:

- **[Exists]** verified in the code and by running it (tests or end-to-end calls), not only because a page or menu exists.
- **[Evidence]** shown by the supplied reference documents.
- **[Recommended]** an enterprise capability proposed here; not evidenced by the documents.
- **[Confirm]** a business rule that needs stakeholder confirmation before it is built.

---

## 1. What the reference documents show

### 1.1 Bangalore Pricing Tracker.xlsx [Evidence]

This is the operational register of the **Market Intelligence & Pricing team**: land parcels received from land heads and the pricing returned to them.

| Sheet | What it holds |
|---|---|
| DATA (~1,030 rows) | Sl No, Land, Extent, Road width, Type of deal (OR, JD, JV, JD Redevelopment), Co-ordinates (decimal, degrees-minutes-seconds or a Google Maps link), Proposed product, Recommended 1st-year base price, Land head, Status (Visited / Not visited), In-charge, Comments, Request received date, Date of revert, Recommendation (Pricing shared, Pricing verbally shared, Opinion shared, Query, Hold/Delete, Critical), Query reply date |
| Holidays | Holiday calendar used for working days |
| Calc | Per parcel: land head, evaluated by, received and revert dates, **TAT in working days**, TAT bucket, deal type, recommendation, visit status, period flags, query reply date, TAT start date |
| DASHBOARD | Filters: from date, land head, deal type, visit status |
| MONTH WISE TREND | Month, Parcels received, Pricing shared, Query, Hold/Delete, In progress, Others, Up to 4 days, 5 to 7 days, More than 7 days, Average TAT |
| PARCEL LIST | The filtered parcels with TAT and bucket |
| Pivot Table | Recommendation counts per land head |
| Dated visit sheets | Visit planning lists with team assignment |

Observations: the data has quality problems that an import must report, not hide — `#NAME?` and `#VALUE!` formula errors, dates as text (`13.11.24`) and as serials, coordinates in three formats, inconsistent spellings ("PRICFING SHARED", "QUERY "), parcels without a request date ("No request date" bucket).

### 1.2 EAST – Competation data.xlsx [Evidence]

One sheet per micro-market (Budigere, Whitefield, Doddanekundi, Kannamangala, Seegehalli, Soukya Road, Varthur–Gunjur–Kodathi, Hosakote), one column per competing project, 30 fixed rows from PROJECT to "All inclusive price (A + B)", plus resale listing rows.

### 1.3 Nandi Hills (Nandi Upachar).pdf [Evidence]

The pricing team's **land assessment and competition report** for a 30-acre parcel in Devanahalli (it appears in the tracker's parcel list):

1. Cover: land name, extent, map link, "Market Intelligence & Pricing Team".
2. Site summary: location (coordinates), land extent, road width, deal type, product type; labelled site photographs (Access road ×2, Elevation).
3. Competition map: subject site "A", numbered competitors, a second candidate parcel marked; summary table (competition, type, distance, price); resale prices from listing portals (Magic Bricks, Housing, Commonfloor) as ranges.
4. Pricing table: quoted basic price, RBP basic price, RBP all-in price, **ticket size** ("8.39 Cr for 5400 sft").
5. Full comparison matrix in the EAST layout.

### 1.4 propintel-tour.webm [Exists]

Evidence of the current application only (recorded from this repository's demo).

### 1.5 What the documents do **not** show

Technical feasibility, commercial/financial feasibility (cost, revenue, margin), legal due diligence workflow, management approval, negotiation, payments, registration and handover are **not evidenced** by the supplied documents. They are requested by the master prompt and are standard in land acquisition, so they are marked **[Recommended]** and their rules **[Confirm]**.

---

## 2. Existing application — audit (Stage 1)

### A. Modules and their verified capabilities [Exists]

Stack: React 19 + Vite (`source/portal-react`), ASP.NET Core 10 + EF Core 10 + PostgreSQL (`source/PropIntel.Api`), an Express mock API with the same routes (`portal-react/server`), 171 .NET endpoints, 45 tables, row-level security per organization.

| Module | Verified capability |
|---|---|
| Properties & property workspace | Property records with survey number, owner, extent; 16 tabs (ownership, people in deeds, documents, patta, encumbrance, legal review, valuation, GIS & survey, layout plan, risk, litigation, approvals, transactions, activity, reports, passport) |
| Title chain & deeds | Title instruments with history, parent documents, extent observations, second-person verification |
| Documents | Upload with type check (magic bytes) and SHA-256 fingerprint, versions, withdraw (never delete), download history, AI text extraction (Claude) for EC and deeds |
| Legal, patta, EC, assessments | Legal records and events, patta records, encumbrance extraction, assessments (valuation) with approval by another person |
| Projects (step workflow) | Projects with team roles, project types (stages, steps, roles, skills/certificates, checklists, approver role), sequential/parallel stages, assignment with double-booking checks, statuses incl. *Waiting outside*, files, certificates |
| Plan and land aggregation | Per project: charter, business case with approval route, parcels, survey numbers, subdivisions, owners (asking/negotiated/agreed, payments), deal types (outright, JD/JV, redevelopment) with their own work, land ladder (identified → ready), contiguity, boundaries and overlap, 16-stage programme, WBS, CPM schedule, Gantt, baselines, change requests, deliverables with review, risks, issues, RACI, meetings, decisions, budget and EVM, leave and load, health, 20 reports, handover with conditions |
| One workflow | Property steps mirrored into the plan; Tasks & Approvals lists steps, plan work and decisions |
| Field app (`/field`) | Offline PWA: day's site work, check-in with GPS/accuracy/distance (500 m rule), photos with position, heading, time and SHA-256, boundary walk with area, site form, check-out, upload queue with retry and duplicate prevention; office review |
| Market | Competitors with dated surveys, worked-out sold %, sales/month, density, all-in price; import of the EAST workbook; parcel pricing with revisions and comparables; Excel competition report in the EAST layout |
| Organizations & access | Tenants with PostgreSQL row-level security, cookie sign-in, roles, project roles, parcel scopes, money roles with logged viewing, audit logs |
| Public site | Landing page, demo requests (rate-limited), legal pages, guide and video |

### B. Incomplete modules [Exists, partial]

- **Field app**: no video, no watermarking, no conflict detection between two devices editing one visit, no synchronization history screen beyond the phone's own list; needs **https** to use camera/GPS on phones (the deployed server is http).
- **Market**: no verification status per survey, no resale-portal rows, no ticket size, no competitor map, no "competition analysis" document in the Nandi layout.
- **Reports**: 20 plan reports print to PDF via the browser and export CSV; one Excel report; no generated PDF documents, no versioned report snapshots.
- **Notifications**: in-app bell only; no email, SMS or WhatsApp.
- **GIS**: boundaries as point lists with a plain drawing; no map tiles, no infrastructure layers, no PostGIS.

### C. Missing business capabilities

| Capability | Basis |
|---|---|
| **Pricing request intake and SLA tracking** (parcel received from a land head → evaluator assigned → visited → pricing/opinion/query/hold returned; TAT in working days with buckets; month-wise trend; per land head, evaluator and team) | [Evidence] Pricing Tracker — **not built** |
| Land head as a role, evaluator assignment, recommendation outcomes (Pricing shared, verbally shared, Opinion, Query, Hold/Delete, Critical), query reply cycle | [Evidence] |
| Land assessment & competition report in the Nandi layout (cover, site summary with photos, competition map, pricing table with ticket size, matrix) | [Evidence] |
| Opportunity (a land offer before it becomes a project), screening, duplicate detection across opportunities | [Recommended]; tracker rows behave like opportunities |
| Technical feasibility module with department verification | [Recommended] — today only a parcel field *Technical: feasible / not* |
| Commercial feasibility engine (costs, revenue, margin, scenarios, sensitivity) | [Recommended] — today only business-case text and budget |
| Legal observation register with severity, evidence, reviewer, resolution, clearance by authority | [Recommended]; partly in legal records and survey-number legal status |
| Configurable workflow engine (parallel, conditional, query, rework, hold, escalation, SLA) across departments | [Recommended]; today: approval routes (sequential, ≤6 steps) + step workflow (stages) |
| Department dashboards (executive, acquisition, field, market, legal, SLA) | [Evidence] for SLA; others [Recommended] |
| Bulk Excel import with validation report for land parcels | [Evidence] tracker migration |

### D. UI present but not functionally connected

| Item | Finding |
|---|---|
| **Apps** menu (`pages/Apps.jsx`) | A *clickable wireframe with sample data*; "Get directions" and "Download PDF report" only show "Not connected yet: demo only". Duplicates the real field app. **Violates rules 8 and 10.** |
| Data room invitations | "No invitation is sent. Email is not connected." (stated on screen) |
| Patta copy reading | "Reading the copy is not connected yet" (stated on screen) |
| Landing page "Planned" tags | Honest labels, not controls |
| Demo request in mock/static builds | Returns 503 by design; works in .NET |

### E. Backend APIs not consumed by the frontend

Of 171 .NET endpoints, 13 have no literal address in the screens; 12 are used through composed addresses (steps, certificates, downloads, decline, extraction). Only **`POST /api/competitors/import`** has no screen (used by `tools/import-competition.py`). Gap: no import screen with a validation report.

### F. Duplicate or overlapping functionality

| Overlap | Recommendation |
|---|---|
| **Two field-visit systems**: legacy `FieldVisit` table + `/api/field-app` (Apps page; photos as names, `Synced` boolean) vs plan visits + `field_photos` (real files, fingerprints, queue) | Retire the legacy one after migrating its rows; remove the Apps wireframe |
| Two workflow systems: project steps (per property) and plan activities | Joined (steps mirrored into the plan); a single engine is the target (Stage 6) |
| Two approval mechanisms: step approver role and plan approval routes | Unify in the workflow engine |
| Valuation (assessments) and market pricing (competitor surveys, parcel pricing) | Keep both: valuation is per property, pricing is per opportunity; link them |
| Plan "Technical: feasible" field and the requested technical feasibility module | Replace the field with the module's outcome |

### G. Entity relationships that do not fit the domain

1. **The plan is one JSON document per project** (`project_plans.Data`): parcels, survey numbers, owners, payments, activities, risks, visits live inside it. No foreign keys, no indexes, no unique constraints, no cross-project queries in SQL. Acceptable for a prototype; **not** for an enterprise system that must report across thousands of parcels. [Recommended: move to relational tables]
2. **Opportunity = Project.** A land offer starts as a project; there is no screening stage before a project is created, and no way to hold many offers cheaply.
3. **Parcel ↔ Property is 0..1 by id** inside the JSON; a parcel cannot link to several registered properties, and a property to several parcels across opportunities.
4. **Owners belong to a parcel**, not to survey numbers; an owner of several survey numbers, or a survey number with several owners, is not modelled (only share of extent).
5. **Competitors** are one JSON document each, not related to a `MarketArea`; developers are text.
6. Field visits are tied to an *activity*, not to a parcel assignment; several visits per parcel work, but a visit without an activity does not.

### H. Missing validation and business rules

- Coordinates accepted only as decimal "lat, lng"; the tracker also has DMS and map links. [Evidence]
- No working-day TAT, no SLA thresholds. [Evidence]
- No duplicate detection across projects for the same land by location radius (only survey number duplicates). [Recommended]
- No mandatory-evidence rule before an approval (e.g., field report and photos before pricing is shared). [Recommended, Confirm]
- Price recommendation has no approval. [Confirm]

### I. Missing approval mechanisms

- Pricing recommendation approval (who signs off the first-year base price) — [Confirm]
- Department clearances (technical, market, legal, finance) as gates before management approval — [Recommended]
- Approval outcomes *Approved with conditions*, *Further information required* — today: approve/reject/withdraw. [Recommended]
- Designation recorded on approvals; supporting documents attached to a decision. [Recommended]

### J. Reporting and dashboard deficiencies

- No SLA dashboard (the tracker's main purpose). [Evidence]
- No executive pipeline across opportunities; the portfolio covers projects only.
- No generated documents (PDF) for the 14 reports listed; only browser print.
- No report versioning tied to the data snapshot used.

### K. Security and data integrity concerns

| Concern | Severity |
|---|---|
| **Deployed server: PostgreSQL 5432 open to the internet with password `admin`**; all databases on the server exposed | Critical (operational) |
| Deployed site on **http**: sign-in cookies, documents and passwords unencrypted; phones block camera/GPS | High |
| Plan JSON document: a bug in one route can corrupt a whole project's plan; no row-level history except the plan log | Medium |
| Department-level and document-level access not modelled (project and parcel level exist) | Medium |
| Mock API has no sign-in (`?as=`) — fine for preview, must never hold real data | Low (documented) |
| Secrets: kept in user secrets and an admin-only settings file on the server; none in git (checked before each push) | OK |
| Tenant isolation: EF query filters **and** PostgreSQL row-level security | OK |

### L. Performance and scalability concerns

- Portfolio, reminders, field tasks and Tasks & Approvals load and compute **every plan** of the organization per request. Fine for tens of projects; slow for hundreds.
- The step-to-plan sync runs when a plan is read and may write; under load it should run as a background job on step changes.
- Competitor list loads all competitor documents into memory for each query.
- No caching, no background queue, no pagination on large lists.

---

## 3. Implementation gap matrix

Priority: P1 = evidenced and core, P2 = core enterprise, P3 = later.

| Module | Existing functionality | Required functionality | Gap | Priority | Proposed solution |
|---|---|---|---|---|---|
| Pricing request & SLA | None | Intake of parcels from land heads, evaluator, visit status, recommendation, query cycle, TAT in working days, buckets, month trend, per head/evaluator/team | Whole module | **P1** [Evidence] | `PricingRequest` relational table linked to Opportunity; working-day calendar from holidays; SLA dashboard; tracker import with error report |
| Opportunity & sourcing | Project + parcels inside plan JSON | Opportunity before project; many parcels, survey numbers, owners; source, broker, land head, priority; duplicate detection; bulk import | Entity and screens | **P1** | `LandOpportunity` (relational) that can be promoted to a Project; reuse parcels/owners after moving them to tables |
| Land assessment report (Nandi) | Excel competition matrix only | Cover, site summary with photos, competition map, pricing table with ticket size, matrix | Report | **P1** [Evidence] | Server-generated PDF from opportunity, field photos and competitor surveys; versioned snapshot |
| Market intelligence | Competitors, surveys, report, parcel pricing | Verification status, source, resale portal ranges, ticket size, map, unsold, absorption definition, MarketArea | Fields, map, area entity | **P1** [Evidence] | Extend survey; `MarketArea`; resale observations; map |
| Field investigation | Offline PWA, GPS, photos with fingerprint, boundary walk | Assignment with due date/priority, full checklist (topography, soil, drainage, surroundings, ownership observations), photo categories incl. N/S/E/W, video, watermark, conflict detection, sync history; https | Checklist depth, assignment entity, video, https | **P1** | `FieldSurveyAssignment`; checklist template config; categories; server-side watermark copy (original kept); retire legacy Apps |
| Relational data model | Plan as JSON | FKs, indexes, unique constraints, history, cross-project queries | Architecture | **P1** (enabler) | Move parcels, survey numbers, owners, payments, visits, activities to tables in steps, keeping API shapes |
| Workflow & approvals | Approval routes (sequential), step stages, change control | Configurable sequential/parallel/conditional, department clearances, query/rework/hold/resume, escalation, SLA, conditional approval | Engine | P2 | `WorkflowDefinition/Instance/Task/Decision` tables; reuse routes and delegations |
| Technical feasibility | Parcel field + feasibility template activity | Structured assessment per product category, evidence, risks, department approval | Module | P2 | `TechnicalAssessment` with findings and evidence |
| Commercial feasibility | Business case text, budget, EVM | Costs, revenue, margin, scenarios, sensitivity, thresholds from configuration | Module | P2 | `FinancialScenario` with assumptions vs actuals; thresholds in settings |
| Legal due diligence | Legal records, title chain, EC, survey-number legal status, title gate | Observation register (finding, severity, evidence, reviewer, action, resolution), clearance by authority, owner-wise checks | Register and clearance | P2 | `LegalObservation`, `LegalClearance` linked to survey numbers/owners/documents |
| Acquisition execution | Owner terms, payments, agreement and registration dates | Offers/counteroffers history, agreement versions, payment milestones, registration schedule, completion checklist | History and versions | P2 | Negotiation and agreement tables; reuse owners/payments |
| Handover | Handover conditions, report, admin reopen | Package with documents, photos, risks; receiving department acceptance | Acceptance and package | P2 | `HandoverPackage` + acceptance step |
| GIS | Point boundaries, area, overlap, plain map | Map tiles/satellite, survey layers, infrastructure, distances, PostGIS | Map and spatial storage | P2 | PostGIS (available on server), GeoJSON, Leaflet with a licensed tile source |
| Dashboards | Control tower, portfolio, people's load | Executive, acquisition, field, market, legal, SLA | Dashboards | P1 (SLA), P2 (others) | Built on relational tables |
| Reports | 20 plan reports, CSV, one Excel | 14 generated reports, PDF and Excel, versioned | Generation and versions | P2 | Server-side PDF; report snapshots |
| Documents | Versions, fingerprints, withdraw, extraction | Folders, categories per opportunity/parcel/owner, expiry, permissions, full-text search, preview | Association and search | P3 | Link documents to new entities; PostgreSQL full-text |
| Security | Tenants with RLS, roles, project/parcel scopes | Department and document level, approval authority limits | Department model | P2 | Department roles and authority limits in configuration |
| Notifications | In-app bell | Email/WhatsApp, escalation | Channels | P3 [Confirm provider] | Background job + provider |
| Legacy cleanup | Apps wireframe, legacy field visits | None | Remove duplicates | **P1** | Migrate then retire |

---

## 4. Target architecture (Stage 2)

### 4.1 Domain boundaries

Reuse what already represents the concept; add only what is missing.

| Proposed entity (prompt) | Decision |
|---|---|
| LandLead, LandOpportunity, LandSource, LandBroker | **New** `land_opportunities` (lead is an opportunity in status *Lead*); source and broker as columns/config lists |
| LandParcel, LandSurveyNumber, LandSubdivision, LandOwner, LandParcelBoundary | **Move** from plan JSON to tables `land_parcels`, `survey_numbers`, `subdivisions`, `land_owners`, `survey_number_owners` (many-to-many with share); boundary as GeoJSON + PostGIS geometry |
| LandAssembly, LandOpportunityParcel/Owner | **Join tables** `opportunity_parcels` (a parcel can move between opportunities; history kept) |
| FieldSurveyAssignment, FieldVisit, FieldPhoto, FieldGpsCapture, FieldBoundaryPoint, FieldInspectionChecklist | **Extend** existing visits/`field_photos`; new `field_assignments`, checklist templates; **retire** legacy `FieldVisit` |
| TechnicalFeasibility, InfrastructureAssessment, PlanningConstraint, EnvironmentalAssessment, FeasibilityRisk | **New** `technical_assessments` with typed findings (one table with category, not six) |
| MarketArea, CompetitorProject, CompetitorSurvey, CompetitorPricing, ProductBenchmark | **Reuse** `competitors` (move surveys to `competitor_surveys`), **new** `market_areas`; pricing and velocity are columns of a survey, not separate tables |
| AcquisitionCost, LandOwnerOffer, NegotiationHistory, FinancialScenario, CommercialFeasibility | **New** `owner_offers` (history), `financial_scenarios` with lines |
| OwnershipChain, TitleDocument, EncumbranceRecord, LitigationRecord | **Reuse** title chain, documents, EC, legal records |
| LegalObservation, LegalOpinion, LegalClearance | **New** observation and clearance tables |
| AcquisitionAgreement, PaymentMilestone, RegistrationRecord | **Move** owner agreements/payments from plan JSON to tables; add versions |
| HandoverPackage, HandoverAcceptance | **Extend** plan handover |
| PricingRequest (not in prompt; evidenced) | **New** — the tracker row |

### 4.2 Key relationships

```
Organization ─┬─ LandOpportunity ─┬─< OpportunityParcel >─ LandParcel ─┬─< SurveyNumber ─┬─< Subdivision
              │                    │                                     │                 └─< SurveyNumberOwner >─ LandOwner
              │                    ├─< PricingRequest (TAT, recommendation, queries)
              │                    ├─< FieldAssignment ─< FieldVisit ─< FieldPhoto / BoundaryPoint
              │                    ├─< Assessment (technical | market | commercial | legal) ─< Finding / Evidence
              │                    ├─< WorkflowInstance ─< WorkflowTask ─< Decision
              │                    └── Project (when approved) ── Plan (schedule, budget, risks)
              ├─ MarketArea ─< CompetitorProject ─< CompetitorSurvey
              └─ Property (registered record) >─< LandParcel  (many-to-many link)
```

### 4.3 Workflow architecture [Recommended, Confirm]

Definitions in configuration (per organization, per deal type): stages, tasks per department, mode (sequential/parallel), conditions (e.g., *legal starts when field report accepted*), mandatory evidence, SLA in working days, escalation target, outcome set. Instances created per opportunity; every decision stores approver, designation, decision, time, comments, documents, conditions, previous and new status. Existing approval routes and delegations become the decision layer of this engine.

### 4.4 API design

New resources under `/api/opportunities`, `/api/pricing-requests`, `/api/field-assignments`, `/api/assessments`, `/api/workflow`, `/api/reports/{kind}/{id}` (PDF/Excel). Existing plan endpoints keep their shapes while their storage moves to tables (no breaking change for the screens).

### 4.5 Data migration

1. Pricing Tracker → opportunities + pricing requests, with an import report listing every row with a problem (formula errors, unparsable dates, coordinates, unknown statuses) and nothing silently dropped.
2. Plan JSON → relational tables, one EF migration per entity group, with a verification script that compares counts and sums before and after.
3. Legacy `FieldVisit` rows → plan visits (no photos exist as files for them; kept as notes).
4. EAST workbook: already importable; re-import merges by name and micro-market.

---

## 5. Phased implementation plan

Each phase ends with: features, changed features, migrations, APIs, screens, tests run, outstanding issues, decisions needed.

| Phase | Scope | Why first |
|---|---|---|
| **0. Safety** (operational, no code) | Close PostgreSQL 5432 to the internet, change passwords, https on a domain | Critical exposure on the live server |
| **1. Pricing desk & SLA** | Opportunity + pricing request tables, intake screen, evaluator assignment, recommendation and query cycle, working-day TAT, SLA dashboard (month trend, buckets, per land head/evaluator/team), tracker import with error report | Directly evidenced; the team's daily register |
| **2. Land assessment report** | Nandi-layout PDF: cover, site summary with field photos, competition map, pricing table with ticket size, matrix; resale observations; survey verification status | Directly evidenced output |
| **3. Relational core** | Move parcels, survey numbers, owners (many-to-many), payments, visits from plan JSON to tables; parcel↔property many-to-many; duplicate detection by location | Enabler for every later phase |
| **4. Field investigation depth** | Assignments with due dates, full checklist from configuration, N/S/E/W photo categories, watermark copies, video, conflict detection, sync history; retire Apps wireframe and legacy field visits | Most important module per the prompt |
| **5. Assessments** | Technical, commercial (scenarios), legal observation register and clearance | Needs Phase 3 |
| **6. Workflow engine** | Departments, parallel/conditional, query/rework/hold, SLA, escalation, conditional approval | Needs Phases 1–5 to have tasks to route |
| **7. Execution & handover** | Offers history, agreement versions, payment milestones, registration, handover acceptance | Needs Phase 3 |
| **8. Dashboards & reports** | Executive and department dashboards; 14 generated reports (PDF/Excel), versioned | Needs data from all phases |
| **9. GIS** | PostGIS, map tiles, layers, distances | Needs a tile/imagery source decision |
| **10. Hardening** | Authorization tests per endpoint, tenant isolation tests, migration tests, performance, UI tests | Throughout; formal pass at the end |

---

## 6. Decisions requiring stakeholder confirmation

1. **Pricing desk statuses and outcomes**: confirm the list (Pricing shared, Pricing verbally shared, Opinion shared, Query, Hold/Delete, Critical) and whether "Visited / Not visited" is a separate field.
2. **TAT rule**: from request received date (or query reply date when there was a query) to revert date, in working days excluding Sundays and the holiday list — confirm, and confirm the buckets (≤4, 5–7, >7).
3. **Who approves a recommended first-year base price**, if anyone.
4. **Deal type codes**: OR = outright, JD, JV, JD Redevelopment — confirm meanings and any others.
5. **Opportunity vs project**: an opportunity becomes a project only after management approval? Or at screening?
6. **Departments and approval authorities** for the workflow engine (names, levels, financial thresholds).
7. **Maps**: which map tiles/satellite imagery may be used (Google Maps requires a paid licence for embedding; OpenStreetMap is free but has no satellite). PostGIS is available on the server (3.6.2) but **not** on the local development database; install it locally or keep a non-spatial fallback.
8. **Notifications**: email provider and/or WhatsApp Business account.
9. **Retiring the Apps wireframe and legacy field visits** — confirm there is no data in use.
10. **Moving plan data to relational tables** — a large, careful migration; confirm a maintenance window for the server.

---

## 7. Evidence of this audit

- Inventory scripts run on the repository: 171 .NET endpoints across 29 controllers, 45 tables, screen-to-endpoint comparison (section 2.E).
- Reference documents read: Pricing Tracker sheets and headers, EAST layout, Nandi Hills PDF (7 pages).
- Tests at the time of audit: mock 98/98, .NET 12/12; end-to-end runs recorded in `source/portal-react/docs/PLAN-MODULE.md`.
- Server check (read-only): PostGIS 3.6.2 available; PostgreSQL port 5432 reachable from the internet.

---

## 8. Deviation report (supplement §10)

Classification: **W** existing and working · **I** existing but incomplete · **A** existing but architecturally incorrect · **M** missing · **D** duplicate implementation · **C** requires business confirmation.

| Business requirement | Existing implementation | Class | Gap | Required change | Files affected | Priority | Test evidence |
|---|---|---|---|---|---|---|---|
| Pricing request register and turnaround (tracker) | **Pricing desk (Phase 1, built)** | W | Opportunity link | Link each request to a LandOpportunity (Phase 3) | `server/pricing*.js`, `Controllers/PricingController.cs`, `Services/PricingRules.cs`, `src/pages/plan/Pricing.jsx` | P1 | pricing.test.js 5/5, PricingRulesTests 2/2; workbook parity 35/35; .NET = mock on 941 parcels |
| Canonical statuses, source wording kept (§5) | Status mapping per organization (built) | W | — | — | same | P1 | pricing.test.js "statuses come from the organization's mapping" |
| Import batch history (§5) | Pricing imports recorded (built); competitor import not yet batched | I | Competitor batches | Same batch table for the EAST import | `server/market.js`, `MarketController.cs` | P2 | e2e: IMP-0001..0003 listed |
| Opportunity as central object (§1) | Project + parcels inside plan JSON | A | No LandOpportunity; parcels not relational | Phase 3: `land_opportunities`, junctions to parcels, owners, brokers, assessments, pricing requests | `Data/*`, `PlanController*.cs`, new controllers | P1 | — |
| Partial acquisition per parcel (§1, §7) | Parcel-level land ladder and stages exist; owner commercial status | I | Opportunity-level status; multiple transactions | Phase 3/7 | `server/plan/*`, `Services/Plan/*` | P2 | plan.test.js "keeps each state of the land apart" |
| Duplicate parcel detection (§1) | Survey-number duplicates across plans; boundary overlap | I | Village + subdivision + configurable rules; across opportunities | Phase 3 | `server/plan/measures.js`, `Services/Plan/PlanMeasures.cs` | P2 | plan.test.js boundaries/overlap |
| Field investigation, one implementation (§2) | Plan visits + `field_photos` (strong); legacy `FieldVisit` + `/api/field-app` (Apps wireframe) | D | Two implementations | Keep plan visits; migrate legacy rows; retire Apps page and `FieldAppController` after the replacement is tested | `FieldAppController.cs`, `Data/Entities.cs`, `src/pages/Apps.jsx` | P1 | plan.test.js site visits; .NET e2e visits/photos |
| Multiple surveyors per visit, reinspection, verification status (§2, §3) | One surveyor per visit; no evidence verification status | M | | Phase 4 | field app, `PlanField.cs` | P1 | — |
| GPS provenance kinds (§3) | Device GPS with accuracy and time; walked boundary vs parcel boundary kept apart | I | Five provenance kinds; capture source; device info per capture | Phase 4 | `server/plan/field.js`, `PlanField.cs` | P1 | — |
| Evidence hashes and history (§3) | SHA-256 checked on upload; originals kept; no modification history beyond upload | I | Verification status, history | Phase 4 | `PlanController.cs` UploadPhoto | P1 | e2e: wrong photo 422, right photo 200 |
| Pricing separate from market intelligence (§4) | Pricing desk and Market are separate workspaces, statuses and routes | W | Defined link (pricing request ↔ comparables) | Link a request to the competitors used, as parcel pricing does | `Pricing.jsx`, `pricingDesk.js` | P2 | — |
| Approval gates before management approval (§6) | Legal gate on agreements; handover conditions; approval routes | I | Gate set, conditional approval outcomes, override with reason | Phase 6 | workflow engine | P2 | plan.test.js legal gate, routes |
| Land assembly analytics (§7) | Contiguity, combined extent, overlaps, owner extent | I | Missing-parcel identification, access continuity, fragmentation | Phase 3/9 | measures | P2 | plan.test.js |
| Pipeline acres without double counting (§8) | Land ladder counts each acre once per state | I | Screened, field-investigated, commercially feasible states; drill-down | Phase 8 | measures, dashboards | P2 | plan.test.js land ladder |
| Regression baseline (§9) | 103 mock + 14 .NET tests; .NET end-to-end scripts | W | UI tests, authorization per endpoint | Phase 10 | tests | P2 | npm test 103/103, dotnet test 14/14 |
| Status list, TAT rule, buckets | Taken from the tracker | C | Confirm or change in the status mapping | — | — | — | — |
| Second Saturdays off | Taken from the tracker's holiday column F | C | Confirm | — | — | — | — |

## 9. Phase 1 report — pricing desk

**Features implemented:** pricing desk register (parcels received for pricing, evaluator, visit, recommendation as written, canonical status, price, received/revert/query-reply dates, comments, history); turnaround in working days as in the tracker; dashboard (received, pricing shared, query, hold/delete, in progress, others; buckets ≤4, 5–7, >7; within 7 days %; average turnaround); month-wise trend; per evaluator and per land head; status mapping per organization; import of the tracker with problems listed, idempotent re-import, conflicts for rows changed in the app, import batch history; CSV export.

**Existing features modified:** organization holidays (the tracker's 85 non-working days are added on import; nothing removed); tenant route wrapper now passes requests on (`server/tenants.js`); mock accepts large bodies only on the two import routes.

**Database migrations:** .NET `PricingDesk` — tables `pricing_requests`, `pricing_log`, `pricing_settings`, `pricing_imports`, sequences `pricing_number`, `pricing_import_number`; triggers: requests and batches never deleted, history never changed. Mock: `017_pricing_desk.sql`, `018_pricing_settings.sql`. No existing table changed.

**APIs created:** `GET/POST /api/pricing-desk`, `GET /api/pricing-desk/{id}`, `POST /api/pricing-desk/import` (administrator), `GET /api/pricing-desk/imports`, `GET/POST /api/pricing-desk/statuses` (change: administrator). No existing API changed.

**Frontend:** new page `src/pages/plan/Pricing.jsx` (menu *Pricing desk*, route `/pricing`); `Shell.jsx` menu and route; styles in `plan.css`.

**Tools:** `tools/import-pricing-tracker.py` (reads DATA and Holidays; DMYDATE dates; DMS coordinates; acres, guntas, square feet; single prices; problems listed).

**Tests executed:** npm 103/103 (5 new); dotnet 14/14 (2 new); turnaround against the workbook's own cached results 35/35; .NET and mock give identical results for all 941 parcels under four filters; authorization (non-administrator import and mapping refused, 403); idempotent re-import (941 unchanged); conflict on a row edited in the app.

**Outstanding issues:** requests are not yet linked to an opportunity (Phase 3); no screen to upload the workbook (the import runs from the tool); 386 imported rows have problems to check (290 without a request date, 104 prices written as text, 79 with a name in the query-reply column, 27 extents not read, 9 coordinates).

**Business decisions requiring confirmation:** the five statuses and the wording mapped to each; the turnaround rule; second Saturdays as holidays; who may record and change pricing (today: anyone of the organization; the mapping: administrators).

## 10. Phase 2 report — land assessment report

**Features implemented:** for each pricing request, a land assessment report in the team's Nandi Hills layout — cover; site summary (location, extent, road width, deal type, product) with labelled site photos; competition map (site "A", numbered competitors, scale; placed by coordinates, not a street map); summary table with resale prices from listing portals; pricing table with quoted basic, RBP basic, RBP all-in and ticket size; the full comparison, five projects a page, in the EAST layout. Competitors are chosen from Market, nearest first within 15 km, in the order shown. Issuing keeps the report's data as version n; issued versions never change. Printed as landscape pages from the browser (Save as PDF).

**Existing features modified (correction found by this phase):** the Market's all-in price used a calculated GST (rate × base, variable charges and car park). The Nandi report shows the team **enters** "Variable GST" as an amount that follows no single formula (18% of the charges for some projects, 5% of the base for others). A survey now holds the entered GST amount, used before any estimate; the EAST import reads the "Variable GST" row; re-importing fills the amount on surveys already imported without adding surveys. With this, the app reproduces the Nandi report's figures exactly (Kumar Palazzio ₹8,39,44,284, ₹15,545/sq ft, "8.39 Cr for 5400 sft"). Ticket size is cut, not rounded, to two decimals, as the report does ("1.60 Cr" for ₹1,60,84,920).

**Database migrations:** .NET `PricingReports` — column `pricing_requests.Report` (jsonb, default `{}`), tables `pricing_photos` (unique per request and SHA-256) and `pricing_reports` (unique per request and version); triggers: photos kept as sent, issued reports never changed. Mock: `019_pricing_reports.sql`, `020_pricing_photos.sql`.

**APIs created:** `GET/POST /api/pricing-desk/{id}/report`, `POST /api/pricing-desk/{id}/report/issue`, `GET /api/pricing-desk/{id}/reports/{version}`, `POST /api/pricing-desk/{id}/photos` (multipart), `GET /api/pricing-desk/photos/{photoId}`. Changed: surveys accept `gstAmount`; competitor import returns `filled`.

**Frontend:** report panel in each pricing request (choose competitors, resale lines, photos, preview, issue, versions); printable report page `/pricing-report/{id}[/{version}]` (`PricingReport.jsx`, `report.css`); GST amount on the Market survey form.

**Tests executed:** npm 107/107 (new: report, ticket size, entered GST and import fill, SQLite photo store); dotnet 15/15 (new: ticket size and entered GST against the Nandi figures); .NET end-to-end on the test database (candidates within 15 km, refusals, figures, photo once and download, issued version unchanged after a new survey, history); report printed to PDF and checked page by page.

**Outstanding issues:** the map is drawn from coordinates without street tiles (licence decision); 22 of the 247 imported competitors have no entered GST and use the estimate; most imported competitors have no coordinates, so they are offered for a report only after a site visit gives them a location; the PDF is made by the browser, not by the server.

**Business decisions requiring confirmation:** map tiles/satellite source and licence; whether a server-generated PDF (a PDF library added to the project) is needed; who may issue a report.

## 11. Phase 3, stage 3a report — land opportunities

**Features implemented:** land opportunity as a relational record (name, village, taluk, district, state, PIN code, coordinates, extent, road width and access, land classification, deal type, source, land head, acquisition manager, priority, status, initial expected price, date identified, initial recommendation, notes); every pricing request belongs to an opportunity, and an opportunity can have several pricing evaluations; brokers (several per opportunity); history of every change; possible duplicates (same name and village, or within 250 m) shown and never merged; a project made from an opportunity only once it is approved for pursuit, with the same checks as any project, and only once. Screens: *Opportunities* list with status counts and CSV, and an opportunity workspace (Overview, Pricing, Brokers, History).

**Existing features modified:** a new pricing request creates its opportunity, or joins one named; the import creates an opportunity per new row; the pricing desk links to the opportunity; project creation in the mock is a function used by the projects route and by opportunities (behaviour unchanged; all project tests pass).

**Database migrations:** .NET `Opportunities` — tables `land_opportunities` (row version, indexes on status and name, unique project link), `opportunity_brokers`, `opportunity_log`; column `pricing_requests.OpportunityId` with a foreign key; sequence `opportunity_number`; **data**: one opportunity made for every existing pricing request (server: 941, none left unlinked); triggers: opportunities never deleted, history never changed. Mock: `021_opportunities.sql` and a one-time link on first read. Before the server migration, the server database was backed up (`backup/repms-before-opportunities-*.dump`).

**APIs created:** `GET/POST /api/opportunities`, `GET /api/opportunities/{id}`, `POST /api/opportunities/{id}/brokers`, `POST /api/opportunities/{id}/project`. Changed: pricing requests accept and return `opportunityId`.

**Tests executed:** npm 110/110 (3 new), dotnet 16/16 (1 new); .NET end to end on the test database (942 requests linked, second evaluation, unknown opportunity refused, duplicate shown, project refused before approval and the second time, broker, history); server checked after the migration.

**Outstanding (stage 3b):** parcels, survey numbers, subdivisions and owners are still inside each project's plan document; they move to relational tables joined to opportunities (`opportunity_parcels`, many-to-many owners per survey number), with opportunity-level and parcel-level status for partial acquisition and configurable duplicate rules (survey number, subdivision, village, boundary).

**Business decisions requiring confirmation:** the twelve opportunity statuses; which statuses allow a project to be made (today: approved for pursuit, negotiation, partially acquired, acquired); the 250 m duplicate distance; who may change an opportunity's status (today: anyone of the organization).

## 12. Phase 3, stage 3b report — land register of opportunities

**Design decision.** Parcels are read by most of the plan engine (schedule, land ladder, gates, health, reports, visits, payments) in both APIs. Rewriting all of it in one step was the riskiest change of the project, so stage 3b adds a relational **land register** for opportunities and keeps **one writer for each fact**: before a project, the register is where parcels, survey numbers and owners are recorded; when a project is made, its plan is made from the register and from then on that parcel changes only in the plan, while the register shows its status from the plan and refuses its own edits. Stage 3c makes the plan read its parcels from the register, removing the copy.

**Features implemented:** parcels of an opportunity (village, hobli, taluk, district, extent and kharab in acres and guntas, coordinates, boundary, adjoining parcels, status on the same stages as the plan); survey numbers with subdivision (hissa), extent, kharab and legal status; owners recorded once and joined to survey numbers (or to a parcel when the survey number is not known) with share and extent — the owners of a survey number cannot exceed its extent; a parcel can move to another opportunity with its path kept; duplicates refused by the organization's rules (same village, survey number and subdivision; within a distance, 100 m by default; overlapping boundaries) unless a person gives a reason, which is kept; land assembly (total, acquired, pending and on-hold extent counted once, largest contiguous block, owner-wise extent, owners per 10 acres, survey numbers without owners or short of owners, boundary overlaps); a project made from an opportunity starts with its parcels, survey numbers and owners, linked both ways; parcels already in project plans are registered under an opportunity of their project. Screen: **Land** tab of the opportunity workspace.

**Existing features modified:** plan parcels carry `landParcelId`; the plan's parcel work helpers are shared with the register (.NET `internal`); making a project from an opportunity seeds its plan.

**Database migrations:** .NET `LandRegister` — tables `land_parcels` (row version), `opportunity_parcels` (dated links; one open link per parcel), `survey_numbers` (index on village, number, subdivision), `land_owners`, `owner_shares` (unique owner per survey number or parcel), `land_log`, `land_settings`; sequences `land_parcel_number`, `land_owner_number`; triggers: parcels never deleted, history never changed. Mock: `022_land_register.sql`. Server database backed up before deployment (`backup/repms-before-land-register-*.dump`).

**APIs created:** `GET /api/opportunities/{id}/land`, `POST /api/opportunities/{id}/parcels`, `POST /api/land-parcels/{id}/surveys`, `POST /api/land-parcels/{id}/owners`, `POST /api/land-parcels/{id}/move`, `GET/POST /api/land-settings` (change: administrator). Changed: `POST /api/opportunities/{id}/project` returns the number of parcels put into the plan.

**Tests executed:** npm 113/113 (3 new), dotnet 17/17 (1 new); .NET end to end on the test database: existing plan parcels registered and compared parcel by parcel with the plans (17 parcels, 28 survey numbers, 21 owners — identical), a second call registers nothing, duplicates refused and accepted with a reason, owners capped at the survey number, move with its path, project seeded, register shows the plan's status and refuses edits. **Defects found and fixed by these checks:** the .NET register gave each parcel the parcel-level owners of every parcel loaded with it (60 owners shown instead of 20; data stored correctly); the assembly did not count owners of a parcel whose survey number is not known.

**Outstanding:** stage 3c (the plan reads its parcels from the register); opportunity-level status is not yet worked out from parcel statuses (partial acquisition is visible in the land summary); the register is scanned for unregistered plan parcels on each opportunity read (to move to a one-time job).

**Business decisions requiring confirmation:** the duplicate rules (survey number match, 100 m, boundary overlap) and who may override them (today: anyone, with a reason); whether an owner must always be tied to a survey number.
