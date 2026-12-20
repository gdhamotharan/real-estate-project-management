// Product previews drawn with React, CSS and SVG. Everything in them is made-up sample data.
import { useEffect, useState } from "react";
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

export function HeroPreview() {
  return (
    <Frame title="Property workspace" note="Product preview · sample data" className="mk-hero-frame">
      <div className="mk-identity">
        <span className="mk-icon"><Icon name="pin" /></span>
        <div><b>Plot 14, Sample Garden Layout</b><small>SAMPLE-0001 · Survey 112/4B · 2,400 sq.ft</small></div>
      </div>
      <div className="mk-hero-grid">
        <div className="mk-panel">
          <h4>Verification</h4>
          <Row label="Ownership"><Status>Verified</Status></Row>
          <Row label="Documents"><span className="mk-num">8 of 9</span></Row>
          <Row label="Legal review"><Status>Pending</Status></Row>
          <Row label="Valuation"><Status>Pending</Status></Row>
        </div>
        <div className="mk-panel">
          <h4>Connected records</h4>
          <svg viewBox="0 0 220 132" role="img" aria-label="Documents linked to the property: parent deed, sale deed, patta and survey sketch">
            <g className="mk-wires"><path d="M110 66L42 22M110 66L178 22M110 66L42 112M110 66L178 112" /></g>
            {[["Parent deed", 42, 22], ["Sale deed", 178, 22], ["Patta", 42, 112], ["Survey", 178, 112]].map(([label, x, y]) => (
              <g key={label}><rect x={x - 40} y={y - 13} width="80" height="26" rx="8" className="mk-node" /><text x={x} y={y + 4}>{label}</text></g>
            ))}
            <circle cx="110" cy="66" r="21" className="mk-hub" /><text x="110" y="70" className="mk-hub-text">Plot 14</text>
          </svg>
        </div>
      </div>
      <div className="mk-panel mk-observe">
        <span className="mk-flag" aria-hidden="true">!</span>
        <div><b>Extent differs between two records</b><small>Sale deed 2,400 sq.ft · Survey sketch 2,362 sq.ft</small></div>
        <Status>Requires review</Status>
      </div>
      <div className="mk-float"><Icon name="shield" /><div><b>Checked by a second person</b><small>Approval history kept</small></div></div>
    </Frame>
  );
}

const graph = [["Property", 70, 40], ["Owner", 190, 40], ["Documents", 310, 40], ["Transactions", 310, 130], ["Legal review", 190, 130], ["Valuation", 70, 130]];

export function PropertyPassportPreview() {
  return (
    <Frame title="Digital Property Passport">
      <div className="mk-cols">
        <dl className="mk-facts">
          {[["Property ID", "SAMPLE-0001"], ["Location", "Sample Village, Sample Taluk"], ["Survey number", "112/4B"], ["Recorded owner", "Owner C"], ["Parent documents", "2 recorded"], ["Verification history", "14 entries"]].map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
        </dl>
        <div>
          <Row label="Encumbrance"><Status>Not available</Status></Row>
          <Row label="Legal review"><Status>Pending</Status></Row>
          <Row label="Valuation"><Status>Pending</Status></Row>
          <Row label="Title observations"><Status>Requires review</Status></Row>
        </div>
      </div>
      <svg viewBox="0 0 380 170" role="img" aria-label="Property links to owner, documents, transactions, legal review and valuation">
        <g className="mk-wires"><path d="M70 40H310V130H70" /></g>
        {graph.map(([label, x, y], i) => (
          <g key={label}><rect x={x - 52} y={y - 17} width="104" height="34" rx="9" className={i ? "mk-node" : "mk-node first"} /><text x={x} y={y + 4}>{label}</text></g>
        ))}
      </svg>
    </Frame>
  );
}

const chain = [
  { owner: "Owner A", year: "1998", deed: "Settlement deed", status: "Verified", detail: "Parent document on file and checked by an advocate." },
  { owner: "Owner B", year: "2009", deed: "Sale deed", status: "Verified", detail: "Extent and survey number agree with the earlier deed." },
  { owner: "Owner C", year: "2017", deed: "Gift deed", status: "Requires review", detail: "The transferor's name is spelt differently from the previous deed." },
];

export function TitleChainPreview() {
  const [chosen, setChosen] = useState(2);
  const item = chain[chosen];
  return (
    <Frame title="Title chain">
      <ol className="mk-chain">
        {chain.map((c, i) => (
          <li key={c.owner}>
            <button type="button" aria-pressed={i === chosen} onClick={() => setChosen(i)}>
              <b>{c.owner}</b><small>{c.deed} · {c.year}</small><Status>{c.status}</Status>
            </button>
          </li>
        ))}
      </ol>
      <p className="mk-detail" aria-live="polite"><b>{item.owner} · {item.year}.</b> {item.detail}</p>
    </Frame>
  );
}

const extracted = [["Vendor", "Owner B", 0.97], ["Purchaser", "Owner C", 0.96], ["Survey number", "112/4B", 0.99], ["Extent", "2,400 sq.ft", 0.91]];
const steps = ["Upload deed", "Read the pages", "Identify owners", "Survey and extent", "Compare records", "Flag differences", "Send for review"];

export function DocumentIntelligencePreview() {
  const [step, setStep] = useState(steps.length);
  useEffect(() => {
    if (step >= steps.length) return;
    const timer = setTimeout(() => setStep(s => s + 1), 650);
    return () => clearTimeout(timer);
  }, [step]);
  return (
    <Frame title="Document intelligence" note="Planned capability · illustration">
      <ol className="mk-steps">{steps.map((s, i) => <li key={s} className={i < step ? "done" : ""}>{s}</li>)}</ol>
      <div className="mk-cols">
        <div className="mk-paper" aria-label="Sample deed text">
          <h4>SALE DEED (sample)</h4>
          <p>This deed is executed by <mark className={step > 2 ? "on" : ""}>Owner B</mark> in favour of <mark className={step > 2 ? "on" : ""}>Owner C</mark>.</p>
          <p>All that land in Survey No. <mark className={step > 3 ? "on" : ""}>112/4B</mark> measuring <mark className={step > 3 ? "on" : ""}>2,400 sq.ft</mark> …</p>
        </div>
        <div>
          <table className="mk-table">
            <thead><tr><th scope="col">Field</th><th scope="col">Value</th><th scope="col">Confidence</th></tr></thead>
            <tbody>{extracted.map(([field, value, sure], i) => (
              <tr key={field} className={step > (i < 2 ? 2 : 3) ? "" : "mk-empty"}>
                <th scope="row">{field}</th><td>{value}</td>
                <td><span className="mk-bar"><i style={{ width: `${sure * 100}%` }} /></span>{Math.round(sure * 100)}%</td>
              </tr>
            ))}</tbody>
          </table>
          <Row label="Survey sketch extent: 2,362 sq.ft"><Status>{step > 5 ? "Differs" : "Pending"}</Status></Row>
          <Row label="Professional verification"><Status>Pending</Status></Row>
        </div>
      </div>
      <button type="button" className="mk-btn ghost small" onClick={() => setStep(0)} disabled={step < steps.length}>Replay the illustration</button>
    </Frame>
  );
}

const review = [
  ["Ownership verification", "Verified"], ["Title chain", "Requires review"], ["Parent documents", "Verified"], ["Encumbrance certificate", "Pending"], ["Revenue records", "Verified"],
  ["Litigation", "Pending"], ["Planning approvals", "Requires review"], ["Tax receipts", "Adverse finding"], ["Missing documents", "Pending"],
];

export function LegalReviewPreview() {
  const [filter, setFilter] = useState("All");
  const filters = ["All", "Verified", "Pending", "Requires review", "Adverse finding"];
  return (
    <Frame title="Legal due diligence">
      <div className="mk-chips" role="group" aria-label="Show findings by status">
        {filters.map(f => <button type="button" key={f} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>)}
      </div>
      <div className="mk-list">{review.filter(([, s]) => filter === "All" || s === filter).map(([label, status]) => <Row key={label} label={label}><Status>{status}</Status></Row>)}</div>
      <div className="mk-cols mk-split">
        <div className="mk-panel"><h4>System observation</h4><p>Names differ between the 2009 and 2017 deeds.</p><small>Raised automatically. Not a legal opinion.</small></div>
        <div className="mk-panel"><h4>Advocate's observation</h4><p>Obtain an identity affidavit before proceeding.</p><small>Written and signed off by a professional.</small></div>
      </div>
    </Frame>
  );
}

const extents = [["Sale deed", 2400], ["Patta", 2400], ["Survey sketch", 2362]];

export function ValuationPreview() {
  return (
    <Frame title="Valuation and risk">
      <div className="mk-cols">
        <div>
          <h4>Land extent across records (sq.ft)</h4>
          {extents.map(([label, value]) => (
            <div className="mk-measure" key={label}><span>{label}</span><span className="mk-bar"><i className={value < 2400 ? "warn" : ""} style={{ width: `${(value - 2250) / 1.6}%` }} /></span><b>{value.toLocaleString("en-IN")}</b></div>
          ))}
          <Row label="Built-up area"><span className="mk-num">1,650 sq.ft</span></Row>
          <Row label="Site inspection"><Status>Received</Status></Row>
        </div>
        <div>
          <Row label="Valuation"><span className="mk-num">Set by the valuer</span></Row>
          <Row label="Comparable transactions"><span className="mk-num">Entered with sources</span></Row>
          <Row label="Assumptions"><span className="mk-num">Recorded in the report</span></Row>
          <Row label="Extent observation"><Status>Requires review</Status></Row>
          <Row label="Transaction readiness"><Status>Pending</Status></Row>
        </div>
      </div>
    </Frame>
  );
}

const ready = [["Title chain recorded", true], ["Transfers verified", true], ["Documents verified", true], ["Legal report finalized", false], ["Valuation report finalized", false]];

export function TransactionReadinessPreview() {
  const done = ready.filter(r => r[1]).length;
  return (
    <Frame title="Transaction readiness">
      <div className="mk-ready">
        <svg viewBox="0 0 80 80" width="96" height="96" role="img" aria-label={`${done} of ${ready.length} items complete`}>
          <circle cx="40" cy="40" r="32" className="mk-ring" />
          <circle cx="40" cy="40" r="32" className="mk-ring on" strokeDasharray={`${(done / ready.length) * 201} 201`} transform="rotate(-90 40 40)" />
          <text x="40" y="45">{done}/{ready.length}</text>
        </svg>
        <div>{ready.map(([label, ok]) => <Row key={label} label={label}><Status>{ok ? "Verified" : "Pending"}</Status></Row>)}</div>
      </div>
    </Frame>
  );
}

const people = ["Buyer", "Advocate", "Bank"];
const shared = [["Sale deed", ["View", "Download", "View"]], ["Parent deed", ["—", "Download", "View"]], ["Legal report", ["—", "Download", "—"]]];

export function TransactionDataRoomPreview() {
  return (
    <Frame title="Transaction data room">
      <table className="mk-table">
        <thead><tr><th scope="col">Document</th>{people.map(p => <th key={p} scope="col">{p}</th>)}</tr></thead>
        <tbody>{shared.map(([name, levels]) => <tr key={name}><th scope="row">{name}</th>{levels.map((l, i) => <td key={i}><span className={`mk-perm ${l === "—" ? "off" : ""}`}>{l}</span></td>)}</tr>)}</tbody>
      </table>
      <Row label="Request: latest encumbrance certificate"><Status>Pending</Status></Row>
      <Row label="Legal reviewer assigned"><span className="mk-num">Advocate</span></Row>
      <ul className="mk-log">
        <li><Icon name="clock" size={15} /> Sale deed listed</li>
        <li><Icon name="clock" size={15} /> View permission given to Buyer</li>
        <li><Icon name="clock" size={15} /> Draft report sent for approval</li>
      </ul>
    </Frame>
  );
}
