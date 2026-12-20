// The public landing page. "Available" and "Planned" tags say what exists today.
import { Link } from "react-router-dom";
import { Icon, Section, Tag, useReveal } from "./ui.jsx";
import {
  DocumentIntelligencePreview, HeroPreview, LegalReviewPreview, PropertyPassportPreview, TitleChainPreview,
  TransactionDataRoomPreview, TransactionReadinessPreview, ValuationPreview,
} from "./previews.jsx";

const values = [
  ["records", "Unified property records", "One record per property for its ownership, documents, reviews and reports."],
  ["scale", "Evidence-based verification", "Each transfer names its supporting document and is checked by a second person."],
  ["scan", "Controlled document handling", "Files are versioned, fingerprinted and never silently replaced."],
  ["insight", "Actionable property insights", "Gaps, mismatches and pending steps are listed where the work happens."],
];

const platform = [
  ["pin", "Property Intelligence", [["Property identification and registration", true], ["Digital Property Passport", true], ["Consolidated property record", true]]],
  ["share", "Ownership & Title", [["Title chain and ownership history", true], ["Parent documents", true], ["Name and extent observations", true]]],
  ["scan", "Document Intelligence", [["Document repository with versions", true], ["Verification by a second person", true], ["OCR, extraction and comparison", false]]],
  ["scale", "Legal Due Diligence", [["Legal review reports with approval", true], ["Encumbrance register", true], ["Court case and approval registers", true]]],
  ["insight", "Property Valuation", [["Valuation reports with approval", true], ["Site visit records", true], ["Valuation and comparable sale records", true]]],
  ["layers", "GIS & Survey", [["Survey number and extent records", true], ["Survey results checked against title extent", true], ["Parcel boundaries on maps", false]]],
  ["shield", "Risk & Transaction Readiness", [["Title observations and missing items", true], ["Transaction data room for staff", true], ["Readiness checklist", true]]],
  ["records", "Reports & Certificates", [["Comprehensive property reports", true], ["Legal and valuation reports", true], ["Print and save as PDF", true]]],
];

const patta = ["New Patta assistance", "Patta transfer", "Joint Patta to individual Patta", "Subdivision", "Patta correction", "Patta retrieval", "Application tracking"];
const deeds = ["Sale deed", "Agreement of sale", "Settlement deed", "Gift deed", "Partition deed", "Release deed", "Mortgage deed", "Lease deed", "Power of attorney", "Rectification deed"];

const audiences = [
  ["pin", "Property Owners", "See your property's passport and finalized reports in one place, without chasing paper."],
  ["layers", "Real Estate Developers", "Keep land documents and acquisition checks together for every parcel under review."],
  ["scale", "Legal Professionals", "Organise title verification, record observations and issue reports with an approval trail."],
  ["insight", "Valuers and Surveyors", "Record site visits and measurements against the same property record."],
  ["shield", "Banks and Financial Institutions", "Review due diligence reports prepared for an authorised transaction."],
  ["users", "Property Consultants", "Coordinate document collection, verification and professional services."],
];

const security = [
  ["users", "Role-based access", "What a person can change depends on their role.", true],
  ["pin", "Property-level access", "Owner accounts see only the properties assigned to them.", true],
  ["lock", "Access-controlled storage", "Documents are reachable only by signed-in staff.", true],
  ["clock", "Audit trails", "Sign-ins, uploads, downloads and decisions are logged.", true],
  ["layers", "Version history", "A new file becomes a new version; the old one is kept.", true],
  ["check", "Approval tracking", "Reports need a reviewer other than the author.", true],
  ["share", "Controlled sharing", "Data rooms set what each participant may see. Participant sign-in is not yet available.", false],
  ["key", "Organisation-level permissions", "Separation between organisations on one installation.", false],
];

const questions = [
  ["Is PropIntel a property listing or brokerage service?", "No. It is a platform for checking and keeping property information. It does not advertise or sell property."],
  ["Does a Property Passport replace government records?", "No. It gathers the information recorded on the platform. Official records are held by the competent authorities."],
  ["Does the platform give a legal opinion on title?", "No. It can point out gaps and differences. Opinions are written and approved by qualified professionals."],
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
            <p className="mk-eyebrow">Property Intelligence Platform</p>
            <h1 id="hero-title">See Beyond Property Documents.</h1>
            <p className="mk-sub">Understand ownership. Verify legal records. Evaluate risks. Make confident property decisions.</p>
            <p className="mk-lead">PropIntel connects property documents, title history, legal due diligence, valuation and transaction work in one integrated platform.</p>
            <Actions second="Explore the Platform" to="/platform" />
            <p className="mk-trust"><Icon name="shield" size={17} /> Every approval is tied to a named person, and history is kept.</p>
          </div>
          <HeroPreview />
        </div>
      </section>

      <Section id="value" title="Property Intelligence, Connected.">
        <div className="mk-four">
          {values.map(([icon, title, text]) => (
            <div key={title} className="mk-value mk-reveal"><span className="mk-icon"><Icon name={icon} /></span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </Section>

      <Section id="platform" tone="soft" eyebrow="The PropIntel Platform" title="One Platform. Every Critical Property Detail.">
        <div className="mk-platform">
          {platform.map(([icon, title, items]) => (
            <article key={title} className="mk-capability mk-reveal">
              <h3><span className="mk-icon"><Icon name={icon} /></span>{title}</h3>
              <ul>{items.map(([name, live]) => <li key={name}><span>{name}</span><Tag live={live} /></li>)}</ul>
            </article>
          ))}
        </div>
      </Section>

      <Section id="capabilities" eyebrow="Digital Property Passport" title="Every Property. One Intelligent Identity."
        text="The passport gathers what has been recorded about a property: identification, ownership, documents, reviews and their history. It does not replace official government records.">
        <Feature points={<><Points items={["One identifier for each property", "Parent documents and ownership in sequence", "Each section says whether it is verified, pending or not available", "Printable, with verification history"]} /><TitleChainPreview /></>}>
          <PropertyPassportPreview />
        </Feature>
      </Section>

      <Section id="documents" tone="soft" eyebrow="AI Document Intelligence" badge={<Tag />} title="Turn Complex Property Documents Into Structured Intelligence."
        text="Planned: read a deed, pull out names, survey numbers and extent, and compare them with other records. AI will assist professionals; it will not certify legal validity. Uploading, versioning and manual verification are available today.">
        <div className="mk-reveal mk-wide"><DocumentIntelligencePreview /></div>
      </Section>

      <Section id="legal" eyebrow="Legal Due Diligence" title="Make Property Verification More Transparent."
        text="Every item has a plain status, and automated observations are kept apart from professional opinion.">
        <Feature flip points={<Points items={["Ownership and title chain verification", "Parent document and revenue record review", "Missing documents listed, not assumed", "Reports approved by someone other than the author", "Encumbrance and court searches are recorded by your team; no automatic search is connected"]} />}>
          <LegalReviewPreview />
        </Feature>
      </Section>

      <Section id="valuation" tone="soft" eyebrow="Valuation and Risk" title="Understand More Than the Market Value."
        text="Measurements, inspection notes, assumptions and risk observations sit beside the valuation. The figure itself is set by a qualified valuer, not by the software.">
        <Feature points={<><Points items={["Extent differences between recorded transfers are flagged", "Site condition recorded from field visits", "Assumptions and limitations written into the report"]} /><TransactionReadinessPreview /></>}>
          <ValuationPreview />
        </Feature>
      </Section>

      <Section id="services" eyebrow="Professional Property Services" title="From Verification to Professional Execution."
        text="PropIntel helps coordinate professional assistance and document workflows. Government decisions remain with the competent authorities.">
        <div className="mk-two">
          {[["Patta Services", "records", patta, "patta"], ["Deed Writing Services", "scale", deeds, "deeds"]].map(([title, icon, list, interest]) => (
            <article key={title} className="mk-service mk-reveal">
              <h3><span className="mk-icon"><Icon name={icon} /></span>{title}</h3>
              <Points items={list} />
              <Link className="mk-more" to={`/request-demo?interest=${interest}`}>Ask about {title.toLowerCase()} <Icon name="arrow" size={16} /></Link>
            </article>
          ))}
        </div>
      </Section>

      <Section id="workspace" tone="soft" eyebrow="Property Transaction Workspace" title="Bring Every Stakeholder Into One Secure Workspace."
        text="Today your team prepares the data room and previews exactly what each owner, buyer, seller, advocate, valuer or bank would see. Sign-in for outside participants is planned.">
        <Feature flip points={<Points items={["Permissions for each participant and document", "Document requests and answers", "Reviewer assignment and approval history", "Access history for the transaction", "Finalized reports printed or saved as PDF"]} />}>
          <TransactionDataRoomPreview />
        </Feature>
      </Section>

      <Section id="solutions" eyebrow="Who We Serve" title="Built around the people who rely on a property record.">
        <div className="mk-three">
          {audiences.map(([icon, title, text]) => <article key={title} className="mk-audience mk-reveal"><span className="mk-icon"><Icon name={icon} /></span><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </Section>

      <Section id="security" tone="dark" eyebrow="Security and Trust" title="Built for Sensitive Property Information."
        text="These describe how the platform behaves. No third-party security certification is claimed.">
        <div className="mk-four">
          {security.map(([icon, title, text, live]) => (
            <div key={title} className="mk-secure mk-reveal"><span className="mk-icon"><Icon name={icon} /></span><h3>{title}</h3><p>{text}</p>{!live && <Tag />}</div>
          ))}
        </div>
      </Section>

      <Section id="resources" eyebrow="Resources" title="Questions people ask first.">
        <div className="mk-faq">{questions.map(([q, a]) => <details key={q} className="mk-reveal"><summary>{q}</summary><p>{a}</p></details>)}</div>
      </Section>

      <section className="mk-closing" aria-labelledby="closing-title">
        <div className="mk-wrap mk-reveal">
          <h2 id="closing-title">Bring Clarity to Every Property Decision.</h2>
          <p>Connect property records, legal due diligence, valuation and professional services in one intelligent workspace.</p>
          <Actions second="Contact Us" to="/contact" />
        </div>
      </section>
    </div>
  );
}
