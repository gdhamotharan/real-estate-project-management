import { render } from "../drafting/engine.js";

// The document's wording comes from the chosen template; this only lays it out.
const Segments = ({ list }) => list.map((s, i) => {
  if (s.sup) return <sup key={i}>{s.t}</sup>;
  if (s.blank) return <span key={i} className="ag-blank">{s.t}</span>;
  return s.b ? <b key={i}>{s.t}</b> : <span key={i}>{s.t}</span>;
});

function Block({ block }) {
  if (block.type === "h1") return <h2><Segments list={block.segments} /></h2>;
  if (block.type === "h2") return <h3><Segments list={block.segments} /></h3>;
  if (block.type === "center") return <p className="ag-center"><Segments list={block.segments} /></p>;
  if (block.type === "boundaries") return (
    <div className="ag-keep">
      <h4>Boundaries:</h4>
      <dl>{block.rows.map(([side, value]) => <div key={side}><dt>{side}</dt><dd>: <Segments list={value} /></dd></div>)}</dl>
    </div>
  );
  if (block.type === "measurements") return (
    <div className="ag-keep">
      <h4>ADMEASURING:</h4>
      <p className="ag-left">{block.rows.map(([label, value]) => <span key={label}>{label} : <Segments list={value} /> feet<br /></span>)}</p>
      <p><Segments list={block.total} /></p>
    </div>
  );
  if (block.type === "signatures") return <div className="ag-sign ag-keep">{block.names.map(n => <div key={n}>{n}</div>)}</div>;
  if (block.type === "witnesses") return (
    <div className="ag-keep">
      <h4>WITNESSES:</h4>
      {block.names.map((name, i) => <p key={i} className="ag-lines">{`${i + 1}. ${name || "\n\n"}`}</p>)}
    </div>
  );
  return <p><Segments list={block.segments} /></p>;
}

export default function AgreementDocument({ template, values, footer, gap }) {
  return (
    <table className="ag-doc">
      <tbody><tr><td>
        <div className="ag-stamp" style={{ height: `${gap}mm` }}><span>Space left for the stamp paper heading</span></div>
        {render(template.body, values).map((block, i) => <Block key={i} block={block} />)}
      </td></tr></tbody>
      {/* A table footer repeats on every printed page, for the signatures at the foot of each page. */}
      <tfoot><tr><td><div className="ag-foot">{footer.map(n => <span key={n}>{n.toUpperCase()}</span>)}</div></td></tr></tfoot>
    </table>
  );
}
