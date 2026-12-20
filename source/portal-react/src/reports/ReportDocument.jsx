import { longDay } from "../../server/clock.js";
import { useSession } from "../session.jsx";

// The printed report. Its wording is English whatever the portal language is.
const date = iso => (iso ? longDay(iso) : "Not yet");

function banner(status) {
  if (status === "Finalized") return "FINALIZED";
  if (status === "Superseded") return "SUPERSEDED – REPLACED BY A LATER REVISION";
  if (status === "Approved") return "APPROVED – NOT YET FINALIZED";
  return `DRAFT – NOT APPROVED${status === "Draft" ? "" : ` (${status})`}`;
}

function Block({ block }) {
  if (block.type === "text") return <p>{block.text}</p>;
  if (block.type === "list") return <ul>{block.items.map(i => <li key={i}>{i}</li>)}</ul>;
  if (block.type === "facts") return <dl>{block.items.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>;
  return (
    <table className="rb-grid">
      <thead><tr>{block.headers.map(h => <th key={h}>{h}</th>)}</tr></thead>
      <tbody>{block.rows.map((row, i) => <tr key={i}>{row.map((cell, j) => <td key={j}>{cell}</td>)}</tr>)}</tbody>
    </table>
  );
}

export default function ReportDocument({ report, templateName, content }) {
  const { signedIn } = useSession();
  const status = report.status || "Draft";
  const meta = [
    ["Report ID", report.id || "Not saved"], ["Property ID", report.propertyId], ["Template", `${templateName} (v${report.templateVersion || "1.0"})`], ["Revision", report.revision || 1],
    ["Created by", report.createdBy || "Not saved"], ["Created date", date(report.createdAt)], ["Assigned reviewer", report.reviewer || "Not assigned"],
    ["Reviewed by", report.reviewedBy || "Not reviewed"], ["Approval status", status], ["Finalized date", date(report.finalizedAt)],
  ];
  return (
    <table className={`rb-doc ${status === "Finalized" ? "" : "rb-unfinal"}`}>
      {/* The header repeats on every printed page, so no page can pass for an approved one. */}
      <thead><tr><td><div className="rb-banner">{banner(status)}{content.sample ? " · CONTAINS SAMPLE DATA – NOT FOR RELIANCE" : ""}<span>{report.id || "Unsaved"}</span></div></td></tr></thead>
      <tbody><tr><td>
        <h2>{report.title || templateName}</h2>
        <p className="rb-sub">{content.propertyName} · {report.propertyId}</p>
        <dl className="rb-meta">{meta.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        {report.revisionNotes && <p><b>Revision notes:</b> {report.revisionNotes}</p>}
        {content.sections.map((s, i) => (
          <section key={s.id}>
            <h3>{i + 1}. {s.title}</h3>
            {s.blocks.map((b, j) => <Block key={j} block={b} />)}
          </section>
        ))}
        <section>
          <h3>Source document references</h3>
          {content.sources.length
            ? <Block block={{ type: "table", headers: ["Document", "Category", "Date", "Review status"], rows: content.sources }} />
            : <p>No source document is referenced.</p>}
        </section>
        <section>
          <h3>Approval and revision history</h3>
          {report.history?.length
            ? <Block block={{ type: "table", headers: ["Date", "By", "Action", "Comment"], rows: report.history.map(h => [date(h.at), h.actor, h.action, h.comment]) }} />
            : <p>No history yet.</p>}
          <p className="rb-note">{signedIn
            ? "Names are those of the users signed in to the portal when each step was taken. They are not digital signatures."
            : "Names are as typed into the portal. The portal has no sign-in yet, so they are not verified identities or signatures."}</p>
        </section>
      </td></tr></tbody>
    </table>
  );
}
