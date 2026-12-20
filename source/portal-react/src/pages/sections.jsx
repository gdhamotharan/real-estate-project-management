// The twelve property workspace tabs. Each receives its data from the API.
import { Link, useNavigate } from "react-router-dom";
import { useApi } from "../api.js";
import { Card, Demo, Events, Facts, Meter, Pill, Rows, Stats, Table, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { RecordStatus } from "./Passport.jsx";
import TitleChain from "./TitleChain.jsx";
import { Activity, StatusPill } from "./Board.jsx";

function Overview({ data, property: p }) {
  const t = useT();
  return (
    <>
      <RecordStatus property={p} />
      <div className="grid two">
        <Card title="Property particulars" aside="Registry profile"><Facts items={data.facts} /></Card>
        <Card title="Now being done" aside={<StatusPill value={p.status} />}>
          {data.steps.map((s, i) => (
            <div className="listrow" key={i}>
              <div><Link to={`/projects/${s.projectId}#property-${p.id}`}>{t(s.step)}</Link><small>{[s.project, s.assignee || t("Not assigned"), s.dueOn && `${t("Due date")} ${s.dueOn}`].filter(Boolean).join(" · ")}</small></div>
              {s.overdue ? <Pill tone="red">Overdue</Pill> : <StatusPill value={s.status} />}
            </div>
          ))}
          {!data.steps.length && <p className="statfoot">{t(p.status === "Not in a project" ? "This property is in no project. Add it to one on the project page." : p.status === "Completed" ? "Every step for this property is approved." : "The work is in a project that you are not on.")}</p>}
          <p className="statfoot">{t("The status follows the steps of the projects. It does not indicate legal clearance.")}</p>
        </Card>
      </div>
      <Card title="Recent activity" className="mt" aside={<Link to={`/properties/${p.id}/activity`}>{t("View all →")}</Link>}><Activity items={data.activity} own /></Card>
    </>
  );
}

const Ownership = ({ data, property }) => (
  <TitleChain property={property}>
    <div className="mt"><Pill tone="amber">SAMPLE DATA: the cards below are not recorded information</Pill></div>
    <div>
      <Card className="mt" title="Current ownership">
        <Table headers={["Owner / Party", "Ownership type", "Share", "Evidence", "Verification"]} rows={data.owners} status={[4]} />
      </Card>
      <Card className="mt" title="Title chain summary" aside="Historical ownership"><Events items={data.chain} /></Card>
    </div>
    <Card className="mt" title="Title document register">
      <Table headers={["Document", "Instrument type", "Execution / registration", "Parties", "Review result"]} rows={data.register} status={[4]} />
    </Card>
    <Card className="mt" title="Title review findings"><Rows items={data.findings} label="Open" tone="amber" /></Card>
  </TitleChain>
);

const Documents = ({ data }) => (
  <>
    <Stats items={data.stats} />
    <Card title="Property document register" aside={<Demo primary>＋ Upload documents</Demo>}>
      <Table headers={["Document name", "Category", "Date", "Pages", "Extraction", "Review status"]} rows={data.documents} status={[5]} />
    </Card>
    <Card className="mt" title="Document quality & control"><Rows items={data.quality} /></Card>
  </>
);

function Encumbrance({ data }) {
  const t = useT();
  return (
  <>
    <Stats items={data.stats} />
    <Card title="Encumbrance certificate details" aside={<Demo>Upload / replace EC</Demo>}><Facts items={data.facts} /></Card>
    <Card className="mt" title="EC transaction entries" aside="Extracted entries require source verification">
      <Table headers={["Date", "Document / Entry", "Type", "Executant → Claimant", "Consideration", "Review"]} rows={data.entries} status={[5]} />
    </Card>
    <div className="grid two mt">
      <Card title="Reconciliation checks"><Rows items={data.checks} label="Pending" /></Card>
      <Card title="Encumbrance observations">
        <p className="statfoot">{t("An EC is not a complete substitute for all forms of legal, equitable or unregistered claims. Findings require professional review.")}</p>
        <Demo primary>Assign EC review</Demo>
      </Card>
    </div>
  </>
  );
}

function Legal({ data }) {
  const t = useT();
  return (
  <>
    <Stats items={data.stats} />
    <div className="grid two">
      <Card title="Legal due diligence checklist"><Rows items={data.checklist} /></Card>
      <Card title="Assigned legal professional"><Facts items={data.assignment} /><p><Demo primary>Manage assignment</Demo></p></Card>
    </div>
    <Card className="mt" title="Legal observations & requisitions" aside={<Demo primary>＋ Add observation</Demo>}>
      <Table headers={["Ref", "Observation", "Severity", "Evidence", "Owner", "Status"]} rows={data.observations} status={[2, 5]} />
    </Card>
    <Card className="mt" title="Legal opinion preparation">
      <Rows items={data.opinion} />
      <p className="statfoot">{t("Final legal opinion must be prepared and approved by the appointed qualified advocate.")}</p>
    </Card>
  </>
  );
}

const Valuation = ({ data }) => (
  <>
    <Stats items={data.stats} />
    <div className="grid two">
      <Card title="Property measurement & characteristics"><Facts items={data.measurements} /></Card>
      <Card title="Valuation assignment"><Facts items={data.assignment} /><p><Demo primary>Schedule inspection</Demo></p></Card>
    </div>
    <Card className="mt" title="Valuation working sheet" aside="Values pending professional assessment">
      <Table headers={["Component", "Basis", "Quantity / rate", "Value", "Evidence"]} rows={data.worksheet} />
    </Card>
    <Card className="mt" title="Comparable property analysis">
      <Table headers={["Comparable", "Location", "Type", "Area", "Rate", "Adjustment"]} rows={data.comparables} />
    </Card>
  </>
);

function Gis({ data }) {
  const t = useT();
  return (
  <>
    <div className="grid two">
      <Card title="Parcel map & location" aside={<Pill tone="blue">Map integration pending</Pill>}>
        <div style={{ height: 270, background: "linear-gradient(135deg,#ebf9fe,#d9edf7)", borderRadius: 9, display: "grid", placeItems: "center", textAlign: "center" }}>
          <div><div style={{ fontSize: 40 }}>⌖</div><b>{t("Interactive cadastral map")}</b><p className="statfoot">{t("Connect licensed map tiles and verified parcel geometry.")}</p></div>
        </div>
      </Card>
      <Card title="Survey particulars"><Facts items={data.survey} /></Card>
    </div>
    <Card className="mt" title="Boundary and measurement schedule">
      <Table headers={["Boundary", "As per document", "Site / survey observation", "Match status"]} rows={data.boundaries} status={[3]} />
    </Card>
    <Card className="mt" title="Spatial due diligence layers"><Rows items={data.layers} label="Data source required" /></Card>
  </>
  );
}

function Risk({ data, property: p }) {
  const t = useT();
  return (
  <>
    <div>
      <Card title="Property risk profile" aside={<Pill tone="amber">{p.risk}</Pill>}>
        <div className="statnum">{data.score} / 100</div>
        <p className="statfoot">{t("Illustrative score. Configure weighted rules and evidence requirements before production use.")}</p>
        {data.dimensions.map(([label, value]) => <Meter key={label} label={label} value={value} suffix="/100" />)}
      </Card>
      <Card className="mt" title="Risk register"><Table headers={["Risk ID", "Finding", "Severity", "Owner", "Status"]} rows={data.register} status={[2, 4]} /></Card>
    </div>
    <Card className="mt" title="Risk treatment and resolution tracking"><Rows items={data.treatment} label="Workflow step" /></Card>
  </>
  );
}

function Litigation({ data }) {
  const t = useT();
  return (
  <>
    <Stats items={data.stats} />
    <Card title="Property litigation register" aside={<Demo primary>＋ Add case</Demo>}>
      <Table headers={["Case reference", "Court / forum", "Parties", "Case type", "Last event", "Status"]} rows={data.cases} status={[5]} />
      <p className="statfoot">{t("A blank case register does not mean the property is litigation-free.")}</p>
    </Card>
    <div className="grid two mt">
      <Card title="Search scope"><Rows items={data.scope} label="To be assigned" /></Card>
      <Card title="Case document repository"><Rows items={data.repository} label="Not uploaded" /></Card>
    </div>
  </>
  );
}

const Approvals = ({ data }) => (
  <>
    <Card title="Planning, building and statutory approvals" aside={<Demo>＋ Add approval</Demo>}>
      <Table headers={["Approval / certificate", "Authority", "Reference", "Date", "Validity", "Verification"]} rows={data.approvals} status={[5]} />
    </Card>
    <Card className="mt" title="Compliance observations"><Rows items={data.observations} label="Review required" /></Card>
  </>
);

const Transactions = ({ data }) => (
  <>
    <Stats items={data.stats} />
    <Card title="Historical transaction register" aside={<Demo primary>＋ Record transaction</Demo>}>
      <Table headers={["Date", "Instrument", "Registration ref.", "Transferor", "Transferee", "Consideration", "Status"]} rows={data.history} status={[6]} />
    </Card>
    <Card className="mt" title="Current transaction workspace"><Rows items={data.workspace} label="Not initiated" /></Card>
  </>
);

const ActivityLog = ({ data }) => <Card title="Activity log" aside="Newest first"><Activity items={data.activity} own /></Card>;

function ReportsServices({ data, property: p }) {
  const { open, version } = useUi(), navigate = useNavigate(), t = useT();
  const built = useApi(`/property-reports?propertyId=${p.id}`, version).data;
  const request = service => open("service", { propertyId: p.id, service });
  // Each row of the table opens the builder with the matching template.
  const templates = ["comprehensive", "legal", "valuation", "encumbrance", "certificate"];
  const button = (label, onClick, kind = "soft") => <button type="button" className={`btn ${kind}`} onClick={onClick}>{t(label)}</button>;
  return (
    <>
      <Stats items={data.stats} />
      <Card title="Property report generation" aside="Generate from approved property data">
        <p className="statfoot">{t("Reports should use the latest approved data and preserve the exact source records, reviewer approvals, report version and issue date.")}</p>
        <Table headers={["Report type", "Included information", "Data readiness", "Action"]} status={[2]}
          rows={data.reportTypes.map(([type, includes, readiness, action], i) => [type, <span className="wrap">{t(includes)}</span>, readiness, button(action, () => navigate(`/report-builder?property=${p.id}&template=${templates[i]}`), "")])} />
      </Card>
      <Card className="mt" title="Reports created for this property" aside={<Link className="btn primary" to={`/report-builder?property=${p.id}`}>{t("Open Report Builder")}</Link>}>
        {built && <Table headers={["Report ID", "Report title", "Revision", "Status", "Open"]} status={[3]}
          rows={built.items.map(r => [r.id, r.title, String(r.revision), r.status, <Link className="btn soft" to={`/report-builder?report=${r.id}`}>{t("Open")}</Link>])} />}
      </Card>
      <div className="grid two mt">
        <Card title="Patta services" aside="Revenue record assistance">
          <p className="statfoot">{t("Service requests for eligible revenue-record processes. The portal coordinates document preparation and application tracking; issuance or mutation remains with the competent revenue authority.")}</p>
          {data.pattaServices.map(([service, kind]) => (
            <div className="listrow" key={service}><div><b>{t(service)}</b><small>{t(kind)}</small></div>{button("Request", () => request(service))}</div>
          ))}
        </Card>
        <Card title="Pathiram / deed-writing services" aside="Drafting & registration support">
          <p className="statfoot">{t("Select the instrument required. Drafts should be prepared or reviewed by an authorized deed writer / advocate, with stamp duty, registration requirements and local practice validated before execution.")}</p>
          {data.deedServices.map((service, i) => (
            <div className="listrow" key={service}><span>{t(service)}</span><div className="rowend">{button("Draft", () => navigate(`/agreements?property=${p.id}&type=${data.deedTypes[i]}`), "")}{button("Request", () => request(service))}</div></div>
          ))}
        </Card>
      </div>
      <Card className="mt" title="Document drafting workflow" aside={button("＋ New deed-writing request", () => request(data.deedServices[0]), "primary")}>
        <Table headers={["Request ID", "Service", "Assigned professional", "Current stage", "Required next action", "Status"]} status={[5]}
          rows={data.requests.map(r => [r.projectId ? <Link to={`/projects/${r.projectId}`}>{r.id}</Link> : r.id, r.service, r.assignee, r.stage, r.nextAction || "—", r.status])} />
      </Card>
      <Card className="mt" title="Drafting instruction checklist">
        {data.checklist.map(([step, status], i) => <div className="listrow" key={step}><span>{i + 1}. {t(step)}</span><Pill>{status}</Pill></div>)}
      </Card>
      <div className="mt">
        <Card title="Finalized document vault">
          <Table headers={["Document", "Version", "Approved by", "Issued date", "File status"]} rows={data.vault} status={[4]} />
          <p className="statfoot">{t("Issued reports should be immutable. Corrections create a new version with a revision reason and full audit history.")}</p>
        </Card>
      </div>
    </>
  );
}

export const sections = {
  "reports-services": ReportsServices,
  overview: Overview, ownership: Ownership, documents: Documents, encumbrance: Encumbrance, legal: Legal, valuation: Valuation,
  gis: Gis, risk: Risk, litigation: Litigation, approvals: Approvals, transactions: Transactions, activity: ActivityLog,
};
