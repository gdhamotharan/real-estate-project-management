// Product previews for land aggregation and project work, drawn with React, CSS and SVG. All made-up sample data.
import { Icon, Status } from "./ui.jsx";

function Frame({ title, note = "Illustrative sample data", className = "", children }) {
  return (
    <figure className={`mk-frame ${className}`}>
      <div className="mk-frame-bar"><span className="mk-dots" aria-hidden="true"><i /><i /><i /></span><b>{title}</b><em>{note}</em></div>
      <div className="mk-frame-body">{children}</div>
    </figure>
  );
}
const Row = ({ label, children }) => <div className="mk-row"><span>{label}</span>{children}</div>;

const ladder = [["Identified", 100], ["Evaluated", 100], ["Approved for pursuit", 70], ["Owners agreed terms", 55], ["Under signed agreement", 30], ["Registered", 0], ["Title cleared", 30], ["Technically feasible", 30], ["Ready for development", 0]];

// The land ladder: each line counted from its own record.
export function LadderPreview({ hero }) {
  return (
    <Frame title={hero ? "Project control tower" : "Land: required to development-ready"} note={hero ? "Product preview · sample data" : undefined} className={hero ? "mk-hero-frame" : ""}>
      {hero && <div className="mk-identity">
        <span className="mk-icon"><Icon name="layers" /></span>
        <div><b>Sample 100-acre villa project</b><small>3 parcels · 6 survey numbers · target 100 acres</small></div>
      </div>}
      <div className="mk-ladder" role="img" aria-label="Land counted from its own records: 100 acres identified, 55 agreed, 30 signed, none registered or ready yet">
        {ladder.map(([label, acres]) => (
          <div key={label} className={`mk-rung ${label.startsWith("Ready") ? "goal" : ""}`}>
            <span>{label}</span><i><b style={{ width: `${acres}%` }} /></i><em>{acres} ac</em>
          </div>
        ))}
      </div>
      {hero && <div className="mk-panel mk-observe">
        <span className="mk-flag" aria-hidden="true">!</span>
        <div><b>Agreement held: title not cleared</b><small>Parcel B · Sy. No. 51 · an earlier sale agreement is not cancelled</small></div>
        <Status>Blocked</Status>
      </div>}
      {hero && <div className="mk-float"><Icon name="check" /><div><b>Tasks 100% ≠ land acquired</b><small>Each counted on its own facts</small></div></div>}
    </Frame>
  );
}

// A schedule with its critical chain and a legal gate.
const bars = [["Site inspection", 0, 8, ""], ["Boundary survey", 8, 14, ""], ["Title opinion · Sy. No. 45", 4, 20, "crit"], ["Owner negotiation", 8, 40, ""], ["Agreement execution", 42, 52, "gate"], ["Registration", 52, 62, "crit"], ["Consolidate and verify", 62, 76, "crit"], ["Handover", 78, 79, "mile"]];
export function PlanPreview() {
  return (
    <Frame title="Schedule">
      <div className="mk-gantt" role="img" aria-label="A schedule: the agreement waits for the title opinion; the critical chain runs through title, registration and consolidation to handover">
        {bars.map(([name, from, to, kind]) => (
          <div key={name} className="mk-gline"><span>{name}</span><i><b className={kind} style={{ left: `${from}%`, width: `${Math.max(1.5, to - from)}%` }} /></i></div>
        ))}
      </div>
      <div className="mk-legend"><span><b className="crit" />Critical chain</span><span><b className="gate" />Waits for a clear title</span><span><b className="mile" />Milestone</span></div>
    </Frame>
  );
}

// The surveyor's phone.
export function FieldPreview() {
  return (
    <figure className="mk-phone" aria-label="The field app on a phone: a site inspection with check-in, photos and a walked boundary">
      <div className="mk-phone-top"><b>LandIntel Field</b><span>No signal · 3 to send</span></div>
      <div className="mk-phone-body">
        <small>Site inspection · Parcel A</small>
        <div className="mk-chips"><span className="done">Check in</span><span className="done">Photos 4/5</span><span className="on">Boundary</span><span>Site</span></div>
        <div className="mk-panel">
          <Row label="Position">± 5 m · 16 m from the parcel</Row>
          <Row label="Corners walked">4 · 2 ac 16 g</Row>
          <Row label="On record">30 ac 0 g</Row>
        </div>
        <svg viewBox="0 0 220 120" className="mk-walk" role="img" aria-label="Four corners walked around the parcel">
          <polygon points="40,96 52,22 178,30 188,92" className="land" />
          {[[40, 96], [52, 22], [178, 30], [188, 92]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="6" className="pt" />)}
          <text x="114" y="66">2 ac 16 g</text>
        </svg>
        <span className="mk-phone-btn">Add this corner</span>
      </div>
    </figure>
  );
}

// Competing projects near a parcel.
const comps = [["Sample Greens Villas", "Villa", "1.4 km", "48%", "₹9,610"], ["Sample Airport Plots", "Plot", "2.2 km", "70%", "₹3,900"], ["Sample Heights", "Apartment", "3.1 km", "65%", "₹8,040"]];
export function MarketPreview() {
  return (
    <Frame title="Comparable projects within 15 km">
      <div className="mk-table" role="table" aria-label="Competing projects with distance, share sold and all-in price">
        <div role="row" className="head"><span role="columnheader">Project</span><span role="columnheader">Distance</span><span role="columnheader">Sold</span><span role="columnheader">All-in ₹/sq ft</span></div>
        {comps.map(([name, kind, km, sold, price]) => <div role="row" key={name}><span role="cell"><b>{name}</b><small>{kind}</small></span><span role="cell">{km}</span><span role="cell">{sold}</span><span role="cell"><b>{price}</b></span></div>)}
      </div>
      <div className="mk-panel mk-observe">
        <span className="mk-flag ok" aria-hidden="true">₹</span>
        <div><b>Recommended villa price: ₹9,400 a sq ft</b><small>Basis and the three comparables kept with each revision</small></div>
        <Status>Approved</Status>
      </div>
    </Frame>
  );
}
