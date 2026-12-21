// The public landing page: land aggregation and real-estate project management. "Available" and "Planned" tags say
// what exists today; every preview shows made-up sample data.
import { Link } from "react-router-dom";
import { Icon, Section, Tag, useReveal } from "./ui.jsx";
import { LegalReviewPreview, TitleChainPreview } from "./previews.jsx";
import { FieldPreview, LadderPreview, MarketPreview, PlanPreview } from "./previewsLand.jsx";

const values = [
  ["layers", "Land measured on its own facts", "Identified, agreed, signed, registered, title-cleared, feasible and ready land are each counted from records, never from ticked tasks."],
  ["clock", "One plan for every parcel", "A ready-made programme, work for each parcel and survey number, and dates worked out from the critical path."],
  ["pin", "Proof from the field", "Site visits with position, photos, walked boundaries and competitor surveys, captured on the phone even without signal."],
  ["check", "Decisions with a trail", "Approval routes, change requests and handover conditions, each tied to a named person."],
];

const platform = [
  ["clock", "Project planning", [["Charter and business case with an approval route", true], ["Sixteen-stage land aggregation programme", true], ["Critical path schedule and Gantt", true]]],
  ["layers", "Land aggregation", [["Parcels, survey numbers, subdivisions and owners", true], ["Land ladder from identified to ready", true], ["Contiguity, overlap and duplicate checks", true]]],
  ["scale", "Title and legal", [["Title opinion for each survey number", true], ["Agreements held until the title is clear", true], ["Title chain, encumbrance and court registers", true]]],
  ["pin", "Field work", [["Phone app that works without signal", true], ["Photos with position, direction and fingerprint", true], ["Survey-grade (RTK) boundaries", false]]],
  ["insight", "Market intelligence", [["Competitor projects and dated surveys", true], ["Recommended price for each parcel", true], ["Reading price sheets from photos", false]]],
  ["shield", "Money and control", [["Owner payments, budget and earned value", true], ["Change requests and baselines", true], ["Risks closed only with evidence", true]]],
  ["users", "People and workflow", [["Property steps by role, skill and certificate", true], ["One list of tasks and approvals", true], ["Leave and people's load", true]]],
  ["records", "Reports and alerts", [["Twenty reports, print and CSV", true], ["Reminders inside the app", true], ["Email and WhatsApp alerts", false]]],
];

const stages = [
  ["Create the project", "Team, roles and the registered properties it covers."],
  ["Charter and business case", "Target extent, budget and dates, approved through a route."],
  ["Record the land", "Parcels, survey numbers, owners and deal type: outright, joint development or redevelopment."],
  ["Plan the work", "The programme and each parcel's own work, with owners and a baseline."],
  ["Field and legal work", "Site visits from the phone; records, encumbrance and title opinion for every survey number."],
  ["Negotiate, sign, register", "Owner terms, advances and payments; agreements wait for a clear title."],
  ["Watch and correct", "Health with its reasons, reminders, risks and change requests."],
  ["Hand over", "Development-ready land, with its full record."],
];

const audiences = [
  ["layers", "Land aggregation teams", "Put a large holding together from many small parcels and owners, and know exactly how much is truly secured."],
  ["clock", "Real estate developers", "Run each acquisition as a project with a schedule, a budget, approvals and a clear finish line."],
  ["users", "Project managers and PMO", "See every project's health, the critical path and who is overloaded, across the portfolio."],
  ["pin", "Surveyors and field staff", "Get the day's site work on the phone and send proof from the land, even without signal."],
  ["scale", "Advocates", "Record the title opinion for each survey number; the agreement waits until the title is clear."],
  ["shield", "Management and finance", "Approve the business case and changes, and follow payments and forecast land cost."],
];

const security = [
  ["users", "Role-based access", "What a person can change depends on their role in the project.", true],
  ["pin", "Parcel-level access", "A person can be limited to some parcels and sees only their work.", true],
  ["lock", "Restricted figures", "Prices, payments and budgets are sent only to the manager and money roles; each viewing is logged.", true],
  ["clock", "Audit trails", "Every change to a plan, and every step and decision, is kept with who and when.", true],
  ["check", "No self-approval", "The author of a request never decides it; delegates stand in only for set dates.", true],
  ["layers", "Kept, not overwritten", "Baselines, price revisions, site photos and surveys are added to, never silently replaced.", true],
  ["key", "Organisation separation", "Each organisation's records are separated in the database itself.", true],
  ["share", "Outside participants", "Sign-in for owners, buyers and banks in a data room.", false],
];

const questions = [
  ["Is LandIntel a property listing or brokerage service?", "No. It is a platform for planning land projects and keeping their records. It does not advertise or sell property."],
  ["Why is land counted apart from tasks?", "Because a parcel can have every task done and still not be yours: an owner may not have signed, or a title may not be clear. LandIntel counts each state of the land from its own record."],
  ["Does the phone app need signal on site?", "No. Visits and photos are kept on the phone and sent when signal returns. The phone needs a secure (https) address to use the camera and location."],
  ["Does the platform give a legal opinion on title?", "No. Advocates record their opinions; the platform holds back agreements until they say the title is clear."],
  ["What do the Planned tags mean?", "The capability is not available yet. We show it so you can tell us whether it matters to you."],
];

const Actions = ({ second, to }) => (
  <div className="mk-actions">
    <Link className="mk-btn" to="/request-demo">Request a Demo <Icon name="arrow" size={17} /></Link>
    <Link className="mk-btn ghost" to={to}>{second}</Link>
  </div>
);

const Points = ({ items }) => <ul className="mk-points">{items.map(x => <li key={x}><Icon name="check" size={17} />{x}</li>)}</ul>;

function Feature({ flip, points, children }) {
  return (
    <div className={`mk-feature ${flip ? "flip" : ""}`}>
      <div className="mk-reveal">{points}</div>
      <div className="mk-reveal">{children}</div>
    </div>
  );
}

export default function Landing() {
  const ref = useReveal();
  return (
    <div ref={ref}>
      <section className="mk-hero" id="top" aria-labelledby="hero-title">
        <div className="mk-wrap mk-hero-layout">
          <div>
            <p className="mk-eyebrow">Land aggregation and project platform</p>
            <h1 id="hero-title">From Scattered Parcels to Development-Ready Land.</h1>
            <p className="mk-sub">Plan the project. Put the land together parcel by parcel. Clear every title. Hand over land ready to build.</p>
            <p className="mk-lead">LandIntel joins project management, land acquisition, title checks, field work and market pricing in one platform, so you always know how much land is truly secured.</p>
            <Actions second="See How It Works" to="/capabilities" />
            <p className="mk-trust"><Icon name="shield" size={17} /> Every approval is tied to a named person, and history is kept.</p>
          </div>
          <LadderPreview hero />
        </div>
      </section>

      <Section id="value" title="Project Management and Land, Connected.">
        <div className="mk-four">
          {values.map(([icon, title, text]) => (
            <div key={title} className="mk-value mk-reveal"><span className="mk-icon"><Icon name={icon} /></span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </Section>

      <Section id="platform" tone="soft" eyebrow="The LandIntel Platform" title="Everything a Land Project Needs, in One Place.">
        <div className="mk-platform">
          {platform.map(([icon, title, items]) => (
            <article key={title} className="mk-capability mk-reveal">
              <h3><span className="mk-icon"><Icon name={icon} /></span>{title}</h3>
              <ul>{items.map(([name, live]) => <li key={name}><span>{name}</span><Tag live={live} /></li>)}</ul>
            </article>
          ))}
        </div>
      </Section>

      <Section id="capabilities" eyebrow="How It Works" title="Eight Stages, From Project Start to Handover."
        text="The same route for every project. Field, legal and negotiation work repeat for each parcel; watching and correcting run throughout.">
        <ol className="mk-stages">
          {stages.map(([title, text], i) => <li key={title} className="mk-reveal"><b>{i + 1}</b><div><h3>{title}</h3><p>{text}</p></div></li>)}
        </ol>
      </Section>

      <Section id="land" tone="soft" eyebrow="Land Aggregation" title="Know How Much Land Is Truly Secured."
        text="Finishing tasks does not make land yours. Each rung is counted from its own record: an evaluation date, an owner's agreement, a signed agreement, a registration, a clear title, a feasibility finding.">
        <Feature points={<Points items={["Parcels with survey numbers, subdivisions and owners", "Outright purchase, joint development or redevelopment, each with its own work", "Adjoining parcels checked for one contiguous holding", "Boundaries compared on a map; overlaps and duplicate survey numbers flagged", "Linked to the property's title chain, legal records and documents"]} />}>
          <LadderPreview />
        </Feature>
      </Section>

      <Section id="plan" eyebrow="Project Planning" title="A Schedule That Knows the Land."
        text="Dates are worked out, not typed: durations, links and the working calendar give the critical path. A legal gate holds each agreement until every survey number of its parcel has a clear title.">
        <Feature flip points={<Points items={["Ready-made sixteen-stage programme", "Work added for every parcel and survey number", "Approval routes with delegates; nobody decides their own request", "Change requests show their effect on the finish before the decision", "Budget, owner payments and earned value for those allowed to see money"]} />}>
          <PlanPreview />
        </Feature>
      </Section>

      <Section id="services" tone="soft" eyebrow="Field Work" title="Proof From the Land, Even Without Signal."
        text="Surveyors install the field app from the browser on Android or iPhone. Each visit records where and when, photos with their position and direction, the boundary walked corner by corner, and what was seen.">
        <Feature points={<Points items={["The day's site inspections and boundary surveys", "Check-in more than 500 m away needs a reason", "Photos fingerprinted, so a changed file is refused", "Checking out sends the visit report for review", "Competitor surveys from the same app"]} />}>
          <FieldPreview />
        </Feature>
      </Section>

      <Section id="market" eyebrow="Market Intelligence" title="Price the Project Against the Market."
        text="Competing projects and their dated surveys, by micro-market. Share sold, sales a month and the all-in price are worked out from what was surveyed, and each parcel keeps its recommended price with the comparables behind it.">
        <Feature flip points={<Points items={["Competitor list for the whole organisation", "Surveys from site visits, calls, brokers and listings", "Prices compared within 15 km of each parcel", "Existing competition workbooks imported", "Every price revision kept with its basis"]} />}>
          <MarketPreview />
        </Feature>
      </Section>

      <Section id="legal" tone="soft" eyebrow="Title and Legal" title="Every Survey Number Checked Before Anything Is Signed."
        text="The title chain, encumbrance and court registers and the documents of each property stay at the heart of the platform. Automated observations are kept apart from professional opinion.">
        <Feature points={<><Points items={["Ownership and title chain in sequence", "Revenue records and encumbrance for each survey number", "Missing documents listed, not assumed", "Reports approved by someone other than the author"]} /><TitleChainPreview /></>}>
          <LegalReviewPreview />
        </Feature>
      </Section>

      <Section id="solutions" eyebrow="Who We Serve" title="Built for the People Who Put Land Together.">
        <div className="mk-three">
          {audiences.map(([icon, title, text]) => <article key={title} className="mk-audience mk-reveal"><span className="mk-icon"><Icon name={icon} /></span><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </Section>

      <Section id="security" tone="dark" eyebrow="Security and Trust" title="Built for Sensitive Land and Money Information."
        text="These describe how the platform behaves. No third-party security certification is claimed.">
        <div className="mk-four">
          {security.map(([icon, title, text, live]) => (
            <div key={title} className="mk-secure mk-reveal"><span className="mk-icon"><Icon name={icon} /></span><h3>{title}</h3><p>{text}</p>{!live && <Tag />}</div>
          ))}
        </div>
      </Section>

      <Section id="resources" eyebrow="Resources" title="Learn LandIntel, Then Ask Us Anything.">
        <div className="mk-two mk-guides">
          <a className="mk-service mk-reveal" href={`${import.meta.env.BASE_URL}guide/propintel-tour.webm`} target="_blank" rel="noopener noreferrer">
            <h3><span className="mk-icon"><Icon name="clock" /></span>Video tour, start to finish</h3>
            <p>About seven minutes with captions: create a project, record the land, plan the work, a site visit on the phone, review, approvals and handover. Demo data.</p>
            <span className="mk-more">Watch the video <Icon name="arrow" size={16} /></span>
          </a>
          <a className="mk-service mk-reveal" href={`${import.meta.env.BASE_URL}guide/project-workflow.html`} target="_blank" rel="noopener noreferrer">
            <h3><span className="mk-icon"><Icon name="layers" /></span>Project workflow guide</h3>
            <p>The route from project creation to development-ready land in diagrams: each stage, who does it, and where in the app.</p>
            <span className="mk-more">Read the guide <Icon name="arrow" size={16} /></span>
          </a>
        </div>
        <h3 className="mk-faq-title">Questions people ask first</h3>
        <div className="mk-faq">{questions.map(([q, a]) => <details key={q} className="mk-reveal"><summary>{q}</summary><p>{a}</p></details>)}</div>
      </Section>

      <section className="mk-closing" aria-labelledby="closing-title">
        <div className="mk-wrap mk-reveal">
          <h2 id="closing-title">Bring Every Parcel to the Finish Line.</h2>
          <p>Plan, acquire, verify and hand over development-ready land in one workspace.</p>
          <Actions second="Contact Us" to="/contact" />
        </div>
      </section>
    </div>
  );
}
