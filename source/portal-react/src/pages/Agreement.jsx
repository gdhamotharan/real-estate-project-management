import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { post, useApi } from "../api.js";
import { Heading, Loading, Modal, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import AgreementDocument from "../agreement/Document.jsx";
import { groups } from "../agreement/fields.js";
import { review } from "../agreement/format.js";
import { fieldsUsed } from "../drafting/engine.js";
import { filled, withSections } from "../drafting/sections.js";
import "../agreement/agreement.css";

const known = new Map(groups.flatMap(g => g.fields.map(f => [f[0], f])));
const label = key => key.replace(/^has/, "").replace(/([a-z])([A-Z0-9])/g, "$1 $2").replace(/^./, c => c.toUpperCase());

// The form for one template: only the details it mentions, plus any custom ones.
// Every section is offered, including those currently left out, so that details can be typed into them.
function formGroups(template, values, type) {
  const every = Object.fromEntries(groups.flatMap(g => (g.toggle ? [[g.toggle, true]] : [])));
  const { keys, toggles } = fieldsUsed(template.body, { ...values, ...every, hasNoBoundaries: true });
  toggles.delete("hasNoBoundaries");
  const titles = { "Vendor (seller)": `First party: ${type.first}`, "Purchaser (buyer)": `Second party: ${type.second}` };
  const shown = groups
    .map(g => ({ ...g, title: titles[g.title] ?? g.title, toggle: g.toggle && toggles.has(g.toggle) ? g.toggle : null, fields: g.fields.filter(f => keys.has(f[0])) }))
    .filter(g => g.fields.length || g.toggle);
  const other = [...keys].filter(k => !known.has(k));
  const extraToggles = [...toggles].filter(k => !groups.some(g => g.toggle === k));
  if (other.length) shown.push({ title: "Other details", fields: other.map(k => [k, label(k), "textarea"]) });
  extraToggles.forEach(k => shown.push({ title: label(k), toggle: k, fields: [] }));
  return shown;
}

// Whether a section goes into the document.
function Choice({ group, d, onChange }) {
  const t = useT();
  if (!group.show) return <label className="ag-check"><input type="checkbox" checked={!!d[group.toggle]} onChange={e => onChange(group.toggle, e.target.checked)} />{t("Include in the document")}</label>;
  return (
    <label className="wide">{t("In the document")}
      <select value={d[group.show] ?? ""} onChange={e => onChange(group.show, e.target.value)}>
        <option value="">{t(group.always ? "Include" : "Automatic: when details are entered")}</option>
        {!group.always && <option value="yes">{t("Always include")}</option>}
        <option value="no">{t("Leave out")}</option>
      </select>
    </label>
  );
}

function Field({ field: [name, text, type = "text", options], value, onChange }) {
  const t = useT();
  const props = { name, value: value ?? "", onChange: e => onChange(name, e.target.value) };
  return (
    <label className={type === "textarea" ? "wide" : ""}>
      {t(text)}
      {type === "select" ? <select {...props}>{options.map(o => <option key={o}>{o}</option>)}</select>
        : type === "textarea" ? <textarea rows="2" maxLength="2000" {...props} />
          : <input type={type} min={type === "number" ? 0 : undefined} maxLength="400" {...props} />}
    </label>
  );
}

function TemplateEditor({ template, isNew, type, onClose, onSaved }) {
  const t = useT(), { toast, changed } = useUi();
  const [name, setName] = useState(isNew ? `${template.name} (copy)` : template.name);
  const [body, setBody] = useState(template.body);
  const [error, setError] = useState("");
  const save = async event => {
    event.preventDefault();
    try {
      const saved = await post(isNew ? "/doc-templates" : `/doc-templates/${template.id}`, { type: type.id, name, body });
      changed();
      toast("Template saved.");
      onSaved(saved.id);
    } catch (e) {
      setError(e.message);
    }
  };
  return (
    <Modal title="Template" onClose={onClose}>
      <form className="ag-template" onSubmit={save}>
        <label>{t("Template name")}<input value={name} maxLength={100} onChange={e => setName(e.target.value)} required /></label>
        <label>{t("Wording")}<textarea lang="en" rows="16" value={body} onChange={e => setBody(e.target.value)} required /></label>
        <p className="statfoot">{t("Leave a blank line between paragraphs. Details go in double braces and appear in the form:")} <code>{"{{vendorName}} {{money:price}} {{date:deedDate}} {{party:buyer}} {{anyNewName}}"}</code></p>
        <p className="statfoot"><code>{"# Title   ## Schedule   ^Centred   **Bold**   @boundaries   @measurements   @signatures A, B   @witnesses   {{#if hasFlat}} … {{/if}}"}</code></p>
        {error && <p className="error" role="alert">{t(error)}</p>}
        <button className="btn primary">{t("Save template")}</button>
      </form>
    </Modal>
  );
}

function Editor({ propertyId, type, template, templates, initial, note, onTemplate }) {
  const t = useT(), { toast, changed } = useUi();
  const [d, setD] = useState(initial);
  const [page, setPage] = useState("A4");
  const [gap, setGap] = useState(130);
  const [wording, setWording] = useState("form"); // "form" | "editing" | "edited"
  const [copy, setCopy] = useState(0);
  const [editor, setEditor] = useState(null); // null | "copy" | "edit"
  const change = (key, value) => setD(previous => ({ ...previous, [key]: value }));
  const form = formGroups(template, d, type);
  const values = withSections(d);
  const used = fieldsUsed(template.body, values);
  const notes = review(d, form.flatMap(g => g.fields).filter(f => used.keys.has(f[0])), used.optional);
  const leftOut = form.filter(g => g.toggle && !values[g.toggle]);
  if (leftOut.length) notes.push({ text: "Left out of the document", detail: leftOut.map(g => g.title) });
  // Once the text has been changed by hand, the form is locked so it cannot overwrite it.
  const locked = wording !== "form";

  const run = async work => {
    try {
      await work();
    } catch (error) {
      toast(error.message);
    }
  };
  const save = () => run(async () => {
    await post(`/agreements/${propertyId}?type=${type.id}`, { ...d, templateId: template.id });
    changed();
    toast("Document details saved.");
  });
  const remove = () => window.confirm(t("Delete this template?")) && run(async () => {
    await post(`/doc-templates/${template.id}`, { remove: true });
    changed();
    onTemplate("");
    toast("Template deleted.");
  });
  const discard = () => { setWording("form"); setCopy(c => c + 1); };

  return (
    <>
      <style>{`@page{size:${page};margin:16mm 18mm}`}</style>
      <div className="ag-opts">
        <label className="ag-pick">{t("Template")}
          <select value={template.id} disabled={locked} onChange={e => onTemplate(e.target.value)}>
            {templates.map(x => <option key={x.id} value={x.id}>{x.builtIn ? t(x.name) : `${x.name} ★`}</option>)}
          </select>
        </label>
        <button type="button" className="btn" onClick={() => setEditor("copy")}>{t("Copy and edit template")}</button>
        {!template.builtIn && <button type="button" className="btn" onClick={() => setEditor("edit")}>{t("Edit template")}</button>}
        {!template.builtIn && <button type="button" className="btn" onClick={remove}>{t("Delete template")}</button>}
      </div>
      <div className="ag-opts">
        <label>{t("Paper size")}<select value={page} onChange={e => setPage(e.target.value)}><option>A4</option><option>legal</option></select></label>
        <label>{t("Stamp space on page 1 (mm)")}<input type="number" min="0" max="200" value={gap} disabled={locked} onChange={e => setGap(Math.min(200, Math.max(0, Number(e.target.value))))} /></label>
        <button type="button" className="btn" onClick={save}>{t("Save details")}</button>
        <button type="button" className="btn" onClick={() => setWording(wording === "editing" ? "edited" : "editing")}>{t(wording === "editing" ? "Finish editing text" : "Edit text directly")}</button>
        {locked && <button type="button" className="btn" onClick={discard}>{t("Discard text changes")}</button>}
        <button type="button" className="btn primary" onClick={() => window.print()}>{t("Print / Save as PDF")}</button>
      </div>
      <div className="ag-notes" role="status">
        <b>{t("Check before printing")}</b>
        <ul>
          <li>{t("This is a draft. Have an advocate or deed writer check the wording, stamp duty and registration before signing.")}</li>
          {locked && <li>{t("Text changes are not saved. Print before leaving this page. The form is locked until you discard them.")}</li>}
          {note && <li>{t(note)}</li>}
          {notes.map(n => <li key={n.text}>{t(n.text)}{n.detail && <>: {n.detail.map(t).join(", ")}</>}</li>)}
        </ul>
      </div>
      <div className="ag-layout">
        <form className="ag-form" onSubmit={e => e.preventDefault()}>
          <fieldset disabled={locked}>
            {form.map((g, i) => (
              <details key={g.title} open={i === 0 || undefined}>
                <summary>
                  {t(g.title)}
                  {!!g.fields.length && <small className="ag-count">{g.fields.filter(f => f[2] !== "select" && filled(d[f[0]])).length}/{g.fields.filter(f => f[2] !== "select").length}</small>}
                  {g.toggle && !values[g.toggle] && <small className="ag-out">{t("Left out")}</small>}
                </summary>
                <div className="ag-fields">
                  {g.toggle && <Choice group={g} d={d} onChange={change} />}
                  {g.fields.map(f => <Field key={f[0]} field={f} value={d[f[0]]} onChange={change} />)}
                </div>
              </details>
            ))}
          </fieldset>
        </form>
        <div key={`${copy}/${template.id}`} className="ag-paper" contentEditable={wording === "editing"} suppressContentEditableWarning>
          <AgreementDocument template={template} values={values} footer={[type.first, type.second]} gap={gap} />
        </div>
      </div>
      {editor && <TemplateEditor template={template} isNew={editor === "copy"} type={type} onClose={() => setEditor(null)}
        onSaved={id => { setEditor(null); onTemplate(id); }} />}
    </>
  );
}

export default function Agreement() {
  const t = useT(), { version } = useUi();
  const [params, setParams] = useSearchParams();
  const properties = useApi("/properties", version).data;
  const library = useApi("/doc-templates", version).data;
  // A deed is drafted for one property: it is opened from that property, never for a sample one.
  const propertyId = params.get("property") || "";
  const typeId = params.get("type") || "sale-agreement";
  const { data, error } = useApi(propertyId ? `/agreements/${encodeURIComponent(propertyId)}?type=${encodeURIComponent(typeId)}` : null, version);

  const type = library?.types.find(x => x.id === typeId) ?? library?.types[0];
  const templates = library?.templates.filter(x => x.type === type?.id) ?? [];
  // The address decides first, then what was saved, then the first template.
  const template = templates.find(x => x.id === params.get("template")) ?? templates.find(x => x.id === data?.templateId)
    ?? templates.find(x => x.id === library?.defaults?.[type?.id]) ?? templates[0];
  const set = changes => setParams(previous => {
    const next = new URLSearchParams(previous);
    Object.entries(changes).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    return next;
  }, { replace: true });

  return (
    <>
      <Heading title="Deeds & Documents" sub="Choose the document and template, fill in the details, check the preview and print.">
        <span className="selector">
          <select aria-label={t("Property")} value={propertyId} onChange={e => set({ property: e.target.value })}>
            {!propertyId && <option value="">{t("Choose a property")}</option>}
            {properties?.items.map(p => <option key={p.id} value={p.id}>{p.id} · {p.name}</option>)}
          </select>
          <select aria-label={t("Document type")} value={typeId} onChange={e => set({ type: e.target.value, template: "" })}>
            {library?.types.map(x => <option key={x.id} value={x.id}>{t(x.name)}</option>)}
          </select>
        </span>
      </Heading>
      {propertyId && <p className="statfoot"><Link to={`/properties/${propertyId}`}>← {t("Back to the property")}</Link></p>}
      {!propertyId ? <p className="hint" role="note">{t("A deed is drafted for one property. Choose the property above, or open it from its project and press Draft a document.")}</p>
        : !data || !template ? <Loading error={error} />
        : <Editor key={`${propertyId}/${type.id}`} propertyId={propertyId} type={type} template={template} templates={templates}
          initial={data.values} note={data.note} onTemplate={id => set({ template: id })} />}
    </>
  );
}
