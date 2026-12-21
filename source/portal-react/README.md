# PropIntel portal (React + local mock API)

## Run
Needs Node.js 22 or later.

    npm install
    npm run dev

Open http://localhost:5173. The API runs on http://localhost:4000 and Vite forwards `/api` to it.

One-server mode: `npm run build`, then `npm start`, then open http://localhost:4000.

Tests: `npm test`.

## Layout
- `server/data.js` – mock data
- `server/app.js` – API routes
- `src/pages/` – screens; `sections.jsx` holds the 13 property tabs
- `src/styles.css` – theme

## Languages
English and Tamil, chosen from the top bar and remembered in the browser. All Tamil text is in `src/i18n/ta.js`, one `English|தமிழ்` pair per line. The API stays in English and the app translates what it shows. To add a language, add a file like `ta.js` and list it in `src/i18n/translate.js`.

## API
| Method | Path | Returns |
|---|---|---|
| GET | /api/dashboard | headline figures, queue, pipeline, activity |
| GET | /api/properties?q=&status= | registry, searchable |
| GET | /api/properties/:id | one property |
| GET | /api/properties/:id/:tab | one workspace tab |
| POST | /api/properties | register (name, type, address, owner, survey required) |
| GET, POST | /api/requests | verification requests (POST: propertyId, service). Start one as a project with `requestId` in POST /api/projects |
| POST | /api/requests/:id/decline, /api/service-requests/:id/decline | decline a request (reason) |
| POST | /api/people, /api/people/:id | a person without an account (administrator). Here also `account: true`: the mock has no sign-in, so this marks someone who would sign in. Team members must be one of these or a sample account |
| GET | /api/notices | reminders for the person acting, worked out from the steps |
| GET, POST | /api/holidays, /api/holidays/:day/remove | holidays of the organization (administrator) |
| GET | /api/tasks | the work list: open project steps of the person acting (`mine`) and of the projects they manage (`team`) |
| GET | /api/partners, /api/reports, /api/admin | page data |
| GET | /api/report-center, /api/service-types | report library, document services |
| GET | /api/field-app | field app visit list, legal records, report scores |
| POST | /api/field-app/visits, /api/field-app/sync | save a site visit, sync saved visits |
| POST | /api/service-requests | Patta, deed or report request (propertyId, service) |

## Apps (mobile wireframe)

The **Apps** menu shows the field app for site visits, built from `../mobile-app/index.html`: a clickable prototype and an all-screens view. Location, photos, directions and the PDF download are simulated. Code: `src/pages/Apps.jsx`, `src/pages/apps.css`, `server/field.js`.

## Title chain and Property Passport
**Ownership & Title** records each transfer (from, to, date, supporting document). An entry stays *Pending verification* until someone other than the recorder verifies or disputes it, and is withdrawn rather than deleted. Observations (missing parent document, name, survey or extent mismatches) are prompts for a reviewer, not findings on title. **Property Passport** gathers only what has been recorded, never the sample figures, and prints to PDF. Code: `server/titles/`, `server/passport.js`, `src/pages/TitleChain.jsx`, `src/pages/Passport.jsx`.

## Transaction data room
On a property's **Transactions** tab: create a room, add participants (role and access expiry), list documents, give each participant *preview* or *preview and download* per document, track requested documents, comment and close. *View as* shows exactly what one participant gets. **It protects nothing yet:** there is no sign-in, no files are stored and no invitations are sent. Code: `server/rooms.js`, `src/pages/DataRoom.jsx`.

## Project types and per-property workflows
A project has a type (General, Valuation, Due diligence, Patta and revenue records, Loan and mortgage) that decides its steps. A step is either for the whole project or made once for each property, so each property moves through the workflow on its own. Adding a property gives it the project's property steps; a property whose work has begun cannot be removed. A new project can also copy the shape of an earlier one. An administrator edits the types on the **Project types** page (`/project-types`): the five types above are pre-defined and fixed; a custom type is made from nothing or based on any type (it copies that type's steps, then changes them on its own; a type others are based on cannot be removed), and a step can be limited a property step to some kinds of property, matched on the first part of the property's type ("Residential", "Commercial", "Vacant land"). Projects already made keep their steps, and each project keeps what a new property of it gets. Code: `server/projects.js` (`standardTypes`), `GET /api/project-types`, `POST /api/project-types`, `POST /api/project-types/:code/remove`, `src/pages/Projects.jsx`, `src/pages/ProjectTypes.jsx`. The .NET API has the same rules in `Controllers/ProjectsController.cs`; its migrations `ProjectTypes` and `ProjectTypeTable` add `Type` and `Shape` to projects, `PropertyId` to project steps and a `project_types` table, and set existing projects to General.

## Planned backend
The Express server is a stand-in. The production backend is to be .NET 8+ (`ControllerBase`), Entity Framework Core and PostgreSQL, keeping these API paths.

## Deeds & Documents
Choose a property, a document type (sale agreement, sale deed, settlement, gift, partition, release, mortgage, lease, power of attorney, rectification, cancellation) and then a template. The form shows only the details that template uses. There is a live preview, direct text edits and print / PDF, with space for the stamp paper heading and signature lines.

**Your own templates:** pick the closest one, press *Copy and edit template*, change the wording and save. Your copies are marked ★ and can be edited or deleted; built-in ones cannot. Paragraphs are separated by a blank line:

| Write | For |
| --- | --- |
| `# `, `## `, `^` | title, schedule heading, centred line |
| `**text**` | bold |
| `{{vendorName}}`, `{{anyNewName}}` | a detail; a new name appears in the form under *Other details* |
| `{{money:price}}`, `{{money:balance}}` | amount in figures and words |
| `{{date:deedDate}}`, `{{longdate:date}}` | 27.08.2012, 27th day of August 2012 |
| `{{party:vendor}}`, `{{party:buyer}}` | name, relation, age and address of a side |
| `{{#if hasLift}}…{{/if}}` | optional wording; names starting `has` become a tick box |
| `@boundaries`, `@measurements`, `@witnesses`, `@signatures A, B` | ready-made blocks |

Templates and saved details are kept in the database when the API server runs, and lost on reload in the files-only build.

**The built-in wording is a starting draft.** Apart from the 2012 undivided-share agreement, which follows the scanned original, it was written for this demo and has not been checked by a lawyer. Have an advocate or deed writer check any document, its stamp duty and registration before it is signed. Code: `src/drafting/`, `src/agreement/`, `src/pages/Agreement.jsx`, `server/agreement.js`.

The sample values for PROP-2026-00245 were transcribed from real scanned pages. Replace them in `server/agreement-sample.js` before sharing the project.

## Deploying

**Development:** `npm run dev` serves the screens on http://localhost:5173 with the real data of the .NET API (start it first; sign in there). `npm run dev:mock` uses the mock API instead, which has no sign-in and keeps its own data in `data/propintel.db`.

**Files only (what http://host/propcare/ uses now):** run `npm run build:static` and copy the contents of `dist`. It works in any folder and needs no API server: the mock API runs in the browser and addresses look like `/propcare/#/properties`. Changes are lost on reload, and the sample agreement uses made-up names. A plain `npm run build` is not for this: it expects the API server.

**With the API server:** run `vite build --base=/propcare/`, then mount `createApp()` from `server/app.js` at `/propcare` in your Express app, or run `npm start` with `BASE_PATH=/propcare`. There is no login, so remove `server/agreement-sample.js` details first.

## Report Builder

`/report-builder`. Needs Node 24. With the API server, reports and registered properties are saved in `data/propintel.db` (set `DATA_DIR` to move it). Status, limits and API: [docs/AUDIT.md](docs/AUDIT.md).

## Limits
Data is fictitious, held in memory and reset when the API restarts. There is no sign-in, so the API listens on this computer only. Export, upload, edit and similar buttons show a "demo" message. The tab findings are one sample template shared by the seeded properties.

## Public website
`/` is the landing page for visitors; a signed-in user goes to `/dashboard`. Other public addresses: `/platform`, `/solutions`, `/capabilities`, `/services`, `/resources`, `/request-demo`, `/contact`, `/legal/privacy`, `/legal/data-protection`, `/legal/disclaimer`. The code is in `src/marketing/`; all its styles start with `mk-`.

Set these when building to show them (nothing is shown otherwise): `VITE_CONTACT_EMAIL`, `VITE_CONTACT_PHONE`, `VITE_SITE_URL` (canonical address).

**Demo request API** (implemented in `portal-api`; the mock and files-only builds answer 503 and say nothing was sent):

`POST /api/demo-requests` with JSON `{ name, email, organization, role, phone?, interest?, message?, website }` where `website` must be empty. Replies `201 {"received":true}`, `400 {"error"}` or `429` (more than 5 in 10 minutes from one address). Administrators read them under Administration. No email is sent.

Before going live: have the privacy, data protection and disclaimer text reviewed, and add Terms of Service.


### Organizations, assignment rules and skills

- **Organizations (tenants):** each has its own properties, projects, types, people and everything recorded on them. Here the `X-Tenant` header (or `?tenant=`) names it, which separates lists but protects nothing, because there is no sign-in. The **organization administrator** (nobody chosen in the preview) runs one organization; the **platform administrator** (`as=@platform`) also adds organizations. Code: `server/tenants.js`. In the .NET API the organization is that of the account and is really protected; see `../portal-api/README.md`.
- **Status follows the work:** a property is *Not in a project*, *Not started*, *In progress*, *On hold*, *Delayed* or *Completed*, worked out from the steps of its projects when asked, never typed. Risk comes from title observations and open legal findings. The dashboard, the property overview, the activity log and the report figures are counted from the records; steps and activity are those of the projects the person may open. Each project has **Where it stands**: properties by stage, overdue, due soon, and open work by person. Rules: `server/status.js` and `Services/StatusRules.cs`.
- **No double booking:** a step can have a start date and a due date. A person cannot be assigned two unrelated steps whose days overlap (both ends count); steps of the same project and property, or whole-project steps, may share days. Refused with 409 `OVERLAP`, naming the step unless the person is on a project the assigning manager cannot see.
- **Skills, certificates and special features:** `attribute_definitions` says what can be recorded, `person_attributes` holds what each person has (entity-attribute-value). Each role of a step has its own needs, `requires: [{ role, skill, minimum }]`; a minimum is for numbers and for choices, which are listed from lowest to highest. A person must meet all the needs of one role they hold, on the day of the work. The records that met them are kept with the step (`matches`) and cannot be removed while a step relies on them. Needs are checked when a step is assigned, started or edited and when a member loses a role. Rules: `server/skills.js`, and `Services/SkillRules.cs` in the .NET API, where `project_step_roles`, `project_step_skills` and `project_step_skill_matches` also enforce them with keys, checks and triggers. Admin page: **People and skills** (`/people`): one page per person with skills, certificates, experience (recorded, and steps approved here) and project roles, and a catalogue of what can be recorded. Accounts are under Administration.
- **Sequential or parallel:** steps of one stage run in parallel, a later stage waits for the earlier ones. A step is placed with `run: "with" | "after" | "first"` and `at` (a stage); the other steps make room. Rules: `server/stages.js` and `Services/StageRules.cs`.

## Plan and land aggregation
Each project has a plan at `/projects/:id/plan/:section`, opened with **Plan and land** on the project page. Tabs: control tower, charter and business case, land (parcels, survey numbers, subdivisions, owners, payments, split and merge), work breakdown, Gantt, milestones, resources, budget with earned value, risks, issues and queries, change requests and baselines, deliverables, governance (stakeholders, RACI, meetings, decisions), handover and history. `/portfolio` and `/people-load` show every project's plan and people's load (`/resources` is the public website's page).

- **The land is measured apart from the work.** Identified, evaluated, approved, negotiated, contracted, registered, title-cleared, technically feasible and development-ready land are each counted from their own records. Finishing tasks moves none of them.
- **Dates are worked out, not typed.** The schedule follows durations, links (FS, SS, FF, SF with lag), what actually happened and the working calendar, by the critical path method. A loop of links is refused.
- **Gates hold work.** A parcel's agreement waits for a clear title on every survey number; an activity waits for its mandatory deliverables and completion criteria.
- **Change control.** The first baseline is set by the manager; later ones only by an approved change request, whose effect on the finish is shown before the decision. Earlier baselines are kept. Nobody decides their own request.
- **Restricted figures.** Prices, payments, budgets and owners' contact details are sent only to the project manager, administrators and the roles in `moneyRoles` (Finance, Project sponsor, Programme manager, PMO, Management).
- **Example data.** On an empty plan, the manager can fill a 100-acre example marked EXAMPLE DATA.

- **One workflow.** The project's steps (per property and for the whole project, done and approved on the project page) appear in the plan under "Property verification steps", as activities that follow them: owner, dates, started, approved. The plan cannot change them. Tasks & Approvals lists the steps, the plan activities a person owns, and decisions waiting for them. Rules: `server/plan/steps.js` and `Services/Plan/PlanSteps.cs`.

Also: approval routes with delegation, people limited to chosen parcels, parcel boundaries with a map and overlap check, links to registered properties, leave in people's load, suggested assignees, daily trends, plan reminders in the bell, a field-task feed (`/api/field-tasks`), 20 printable reports with CSV, Gantt drag, and a portfolio with saved views, programmes and a map. Full description, rules, API, tests and the requirement traceability matrix: [docs/PLAN-MODULE.md](docs/PLAN-MODULE.md).

Code: `server/plan/` (mock API) and `Services/Plan/`, `Controllers/PlanController*.cs` in the .NET API, which keep the same rules and send the same JSON. The .NET API stores a plan in `project_plans` (JSON) with its history in `plan_log` (migration `ProjectPlans`; the history cannot be changed). Screens: `src/pages/plan/`. Tests: `test/plan.test.js`.

## Land opportunities (`/opportunities`)

The central object of acquisition: land offered or found, from lead to acquisition. Each pricing request belongs to an opportunity (one is made for every request that has none); an opportunity can have several pricing evaluations, several brokers, and a history of every change. Possible duplicates (same name and village, or within 250 m) are shown, never merged. A project is made from an opportunity once it is approved for pursuit. Rules: `server/opportunities.js`, `Services/OpportunityRules.cs`; routes: `server/opportunityRoutes.js`, `Controllers/OpportunitiesController.cs`; tests: `test/opportunities.test.js`, `OpportunityRulesTests.cs`.

**Land register:** each opportunity's **Land** tab holds its parcels, survey numbers (with subdivision) and owners with their shares; duplicates are refused by the organization's rules (`/api/land-settings`) unless a reason is given; the land summary shows acquired against pending extent, owners and contiguity. A project made from the opportunity starts with these parcels; from then on they change in the project's plan, and the register shows their status from there. Rules: `server/landRegister.js`, `Services/LandRegisterRules.cs`; routes: `server/landRegisterRoutes.js`, `Controllers/LandRegisterController*.cs`; tests: `test/landRegister.test.js`, `LandRegisterRulesTests.cs`.

## Pricing desk (`/pricing`)

The register of the market intelligence and pricing team, as in their Bangalore Pricing Tracker: land parcels sent by land heads for pricing (land, extent, road width, deal type, coordinates, proposed product), the evaluator, site visit, recommendation (kept as written) and its status, the recommended first-year base price, and the request, revert and query-reply dates, with every change kept. Turnaround is worked out as the tracker does: working days from the request (or the query reply) to the revert, minus one, without Sundays and the organization's holidays; buckets up to 4, 5–7 and more than 7 days. The dashboard has the tracker's figures, a month-wise trend and tables by evaluator and land head. An administrator maps each recommendation wording to one of five statuses.

Import: `python tools/import-pricing-tracker.py "<tracker>.xlsx" --post http://127.0.0.1:5080/api --email <admin e-mail>` brings in the DATA sheet and the non-working days of the Holidays sheet. Each row's problems are listed on it, nothing is dropped, a second import changes only rows not edited in the app, and every import is recorded. Rules: `server/pricing.js`, `Services/PricingRules.cs`; routes: `server/pricingDesk.js`, `Controllers/PricingController.cs`; tests: `test/pricing.test.js`, `PricingRulesTests.cs`.

**Land assessment report:** each request has a report in the team's Nandi Hills layout (site summary with photos, competition map, summary and pricing tables with ticket size, full comparison). Choose competitors from Market, add resale prices and site photos, then preview or issue it: an issued version keeps its data and never changes. It prints from the browser as landscape pages (`/pricing-report/{id}/{version}`).

## Market (`/market`)

Competing projects, held once for the organization, each with dated surveys: units launched and sold, price quoted and after bargaining, charges, car park, GST and stage. Sold share, sales a month, density and the all-in price a square foot are worked out from what was entered. The GST amount is the one entered (the workbook's "Variable GST"), estimated from the rate only when none was entered. The page shows medians by product, a list with filters and CSV, each project's survey history and price trend, and forms to add a project or survey. Each parcel has a **Pricing** tab: the first-year base price recommended for each product, every revision kept with its basis and the comparable projects used, beside the projects within 15 km and of the project's micro-market.

An existing competition workbook (one sheet per micro-market, one column per project) is brought in by an administrator with `python tools/import-competition.py "<workbook>.xlsx" --post http://127.0.0.1:5080/api --email <admin e-mail>`; a project already listed gets the new surveys, and a survey is never added twice. The workbook has no coordinates, so imported projects are found by micro-market or name until a site visit gives them a location.

API: `GET /api/competitors?near=lat,lng&radius=km&market=&type=&q=`, `GET /api/competitors/{id}`, `POST /api/competitors` (add or change; the same name in the same micro-market is refused), `POST /api/competitors/{id}/surveys` (with `key`, once only), `POST /api/competitors/import` (administrator), `POST /api/projects/{id}/plan/parcels/{parcel}/pricing`. Code: `server/market.js`, `src/pages/plan/Market.jsx`; `Services/Market.cs`, `Controllers/MarketController.cs` and the `competitors` table (migration `Competitors`; a competitor is never deleted) in the .NET API. Tests: `test/market.test.js`, `PropIntel.Api.Tests/MarketTests.cs`.

## Field app (`/field`)

A phone screen for site visits, installable on Android and iPhone from the browser ("Add to Home screen"). It lists the site inspections and boundary surveys the person owns in any plan, and for each visit records: check-in with GPS position, accuracy and distance from the parcel (a reason is needed beyond 500 m); the required photos, each with position, compass direction, time and a SHA-256 fingerprint; a boundary walked corner by corner with its area; road width, access, hazards and spoken or typed notes; and check-out. Everything is saved on the phone first (IndexedDB) and sent when there is signal: visits by `POST /api/projects/{id}/plan/visits` (the phone makes the id, so sending twice changes nothing), then each photo by `POST .../plan/visits/{visit}/photos`, refused if it does not match its fingerprint. Recording a visit starts its activity; checking out sends the activity's site visit report for review. In the office, each parcel has a **Site visits** tab with the photos, and the manager can use a walked boundary as the parcel's boundary.

Code: `src/field/`, `public/field-sw.js`, `public/field.webmanifest`, `server/plan/field.js`. Tests: `test/plan.test.js`.

The field app also records **competitor surveys**: the projects within 10 km (or found by name), or a new one at the place the person stands, with the price quoted and after bargaining, units launched and sold, stage and notes. Kept on the phone and sent like visits; a site visit gives a location to a project that has none.

Limits:
- Both the mock API and the .NET API accept visits, photos and competitor surveys.
- A phone allows location and camera only over HTTPS (or on `localhost`), so test on a phone through an HTTPS address.
- A web page cannot tell a faked location, so the mock-location flag is not set by this app.
- On iPhone, sending happens while the app is open; there is no background sync.
- Competitor surveys come next.
