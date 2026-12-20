import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { post, useApi } from "../api.js";
import { Card, Heading, Loading, Pill, useUi } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import ReportDocument from "../reports/ReportDocument.jsx";
import "../reports/report.css";

const NAME_KEY = "propintel.name";
const storedName = () => { try { return localStorage.getItem(NAME_KEY) || ""; } catch { return ""; } };
const blankNotes = { opinion: "", assumptions: "", limitations: "" };

// Only people who may approve can be chosen, and never the author.
function ReviewerSelect({ value, author, onChange }) {
  const t = useT(), { data } = useApi("/reviewers");
  return (
    <label>{t("Reviewer")}
      <select value={value} onChange={e => onChange(e.target.value)}>
        <option value="">—</option>
        {data?.filter(name => name !== author).map(name => <option key={name} value={name}>{name}</option>)}
      </select>
    </label>
  );
}

function Editor({ report, initial, templates, properties, onSaved, onChoose }) {
  const t = useT(), { toast, changed } = useUi(), { signedIn, user } = useSession();
  const [form, setForm] = useState(() => report
    ? { propertyId: report.propertyId, template: report.template, title: report.title, sections: report.sections, sources: report.sources, notes: report.notes, revisionNotes: report.revisionNotes }
    : { ...initial, title: "", sections: null, sources: [], notes: blankNotes, revisionNotes: "" });
  const [typedName, setActor] = useState(storedName);
  const actor = signedIn ? user.name : typedName;
  const [reviewer, setReviewer] = useState(report?.reviewer || "");
  const [comment, setComment] = useState("");
  const [preview, setPreview] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const template = templates.find(x => x.id === form.template) || templates[0];
  const sections = form.sections ?? template.sections.map(s => s.id);
  const status = report?.status || "Draft";
  const editable = status === "Draft" || status === "Changes requested";
  const set = (key, value) => setForm(f => ({ ...f, [key]: value }));
  const toggle = (key, list, id) => set(key, list.includes(id) ? list.filter(x => x !== id) : [...list, id]);

  // While editing, the preview follows the choices. A submitted report shows its frozen content.
  const request = JSON.stringify({ ...form, template: template.id, sections });
  useEffect(() => {
    if (!editable) return;
    let current = true;
    const timer = setTimeout(() => {
      post("/report-preview", JSON.parse(request))
        .then(data => current && setPreview(data))
        .catch(e => current && setError(e.message));
    }, 250);
    return () => { current = false; clearTimeout(timer); };
  }, [request, editable]);

  const content = editable ? preview?.content : report.content;

  const run = async work => {
    setBusy(true);
    setError("");
    try {
      try { if (!signedIn) localStorage.setItem(NAME_KEY, actor); } catch { /* the name is asked again next time */ }
      await work();
    } catch (e) {
      setError(e.message);
    }
    setBusy(false);
  };
  const save = () => post(report ? `/property-reports/${report.id}` : "/property-reports", { ...form, template: template.id, sections, actor });
  const done = (saved, message) => { changed(); toast(message); onSaved(saved.id); };
  const step = (action, message, extra) => run(async () => {
    const saved = await post(`/property-reports/${report.id}/${action}`, { actor, comment, ...extra });
    setComment("");
    done(saved, message);
  });
  const submit = () => run(async () => {
    // Checked here first: saving a new report reloads the form, which would hide a later refusal.
    if (!reviewer.trim()) throw new Error("Choose a reviewer");
    if (reviewer.trim().toLowerCase() === actor.trim().toLowerCase()) throw new Error("The reviewer must be someone other than the author");
    const saved = await save();
    // Keep the saved draft open even if the next step is refused.
    changed();
    onSaved(saved.id);
    await post(`/property-reports/${saved.id}/submit`, { actor, reviewer });
    done(saved, "Submitted for review.");
  });

  const button = (label, onClick, primary) => <button type="button" className={`btn ${primary ? "primary" : ""}`} disabled={busy} onClick={onClick}>{t(label)}</button>;

  return (
    <div className="rb-layout">
      <div className="rb-controls">
        <Card title="Report details" aside={<Pill tone={status === "Finalized" ? "green" : "amber"}>{status}</Pill>}>
          <label>{t("Property")}
            <select value={form.propertyId} disabled={!!report} onChange={e => { set("propertyId", e.target.value); set("sources", []); }}>
              {properties.map(p => <option key={p.id} value={p.id}>{p.id} · {p.name}</option>)}
            </select>
          </label>
          <label>{t("Report template")}
            <select value={template.id} disabled={!!report} onChange={e => { set("template", e.target.value); set("sections", null); onChoose(e.target.value); }}>
              {templates.map(x => <option key={x.id} value={x.id}>{t(x.name)}</option>)}
            </select>
          </label>
          <fieldset disabled={!editable}>
            <label>{t("Report title")}<input value={form.title} maxLength={200} placeholder={template.name} onChange={e => set("title", e.target.value)} /></label>
            <legend>{t("Sections to include")}</legend>
            {template.sections.map(s => (
              <label className="rb-check" key={s.id}>
                <input type="checkbox" checked={s.required || sections.includes(s.id)} disabled={s.required} onChange={() => toggle("sections", sections, s.id)} />
                {t(s.title)}{s.required && <small> ({t("always included")})</small>}
              </label>
            ))}
          </fieldset>
          <fieldset disabled={!editable}>
            <legend>{t("Source documents to reference")}</legend>
            {!editable && report.sources.map(name => <p className="statfoot" key={name}>✓ {t(name)}</p>)}
            {!editable && !report.sources.length && <p className="statfoot">{t("No source document is referenced.")}</p>}
            {editable && preview?.documents.map(name => (
              <label className="rb-check" key={name}><input type="checkbox" checked={form.sources.includes(name)} onChange={() => toggle("sources", form.sources, name)} />{t(name)}</label>
            ))}
            {editable && preview && !preview.documents.length && <p className="statfoot">{t("No documents are recorded for this property.")}</p>}
          </fieldset>
          <fieldset disabled={!editable}>
            {[["opinion", "Opinion or final observations"], ["assumptions", "Assumptions"], ["limitations", "Additional limitations"]].map(([key, label]) => (
              <label key={key}>{t(label)}<textarea rows="2" maxLength={4000} value={form.notes[key]} onChange={e => set("notes", { ...form.notes, [key]: e.target.value })} /></label>
            ))}
            <label>{t("Revision notes")}<input value={form.revisionNotes} maxLength={1000} onChange={e => set("revisionNotes", e.target.value)} /></label>
          </fieldset>
        </Card>

        <Card title="Review and approval">
          {!signedIn && <label>{t("Your name")}<input value={actor} maxLength={200} onChange={e => setActor(e.target.value)} /></label>}
          {editable && (signedIn
            ? <ReviewerSelect value={reviewer} author={actor} onChange={setReviewer} />
            : <label>{t("Reviewer")}<input value={reviewer} maxLength={200} onChange={e => setReviewer(e.target.value)} /></label>)}
          {(status === "In review" || status === "Finalized") && (
            <label>{t(status === "In review" ? "Reviewer comment" : "Why is a revision needed?")}<textarea rows="2" maxLength={1000} value={comment} onChange={e => setComment(e.target.value)} /></label>
          )}
          {status === "In review" && <p className="statfoot">{t("Assigned reviewer")}: {report.reviewer}</p>}
          {error && <p className="error" role="alert">{t(error)}</p>}
          <div className="rb-actions">
            {editable && button("Save draft", () => run(async () => done(await save(), "Draft saved.")))}
            {editable && button("Submit for review", submit, true)}
            {status === "In review" && button("Approve", () => step("approve", "Report approved."), true)}
            {status === "In review" && button("Request changes", () => step("reject", "Sent back for changes."))}
            {status === "Approved" && button("Finalize", () => window.confirm(t("Finalize this report? It cannot be edited afterwards.")) && step("finalize", "Report finalized."), true)}
            {status === "Finalized" && button("Start a new revision", () => step("revise", "New revision created."))}
            {button("Print / Save as PDF", () => window.print())}
          </div>
          {!signedIn && <p className="statfoot">{t("There is no sign-in yet, so names are not verified.")}</p>}
        </Card>
      </div>
      <div className="rb-paper" lang="en">
        {content
          ? <ReportDocument report={report ? { ...report, ...(editable ? { title: form.title, revisionNotes: form.revisionNotes } : {}) } : { propertyId: form.propertyId, title: form.title, revisionNotes: form.revisionNotes }} templateName={template.name} content={content} />
          : <Loading />}
      </div>
    </div>
  );
}

export default function ReportBuilder() {
  const t = useT(), { version } = useUi();
  const [params, setParams] = useSearchParams();
  const id = params.get("report");
  const templates = useApi("/report-templates").data;
  const properties = useApi("/properties", version).data;
  const list = useApi("/property-reports", version).data;
  const current = useApi(id ? `/property-reports/${encodeURIComponent(id)}` : "/report-templates", version);
  const report = id && current.data && !Array.isArray(current.data) ? current.data : null;
  const initial = { propertyId: params.get("property") || properties?.items?.[0]?.id || "", template: params.get("template") || "comprehensive" };

  return (
    <>
      <Heading title="Report Builder" sub="Choose a template, check the preview, send it for review and finalize it.">
        <span className="selector">
          <select aria-label={t("Saved reports")} value={report?.id || ""} onChange={e => setParams(e.target.value ? { report: e.target.value } : {})}>
            <option value="">{t("＋ New report")}</option>
            {list?.items.map(r => <option key={r.id} value={r.id}>{r.id} · {r.title} · r{r.revision} · {t(r.status)}</option>)}
          </select>
        </span>
      </Heading>
      {list && !list.persistent && <div className="rb-note-box">{t("This version keeps reports only until the page is reloaded.")}</div>}
      {!templates || !properties || (id && !report)
        ? <Loading error={current.error} />
        // A change of report, status or revision starts the form again from the saved record.
        : <Editor key={report ? `${report.id}/${report.status}` : "new"} report={report} initial={initial} templates={templates} properties={properties.items}
          onSaved={saved => setParams({ report: saved })} onChoose={template => setParams(p => { p.set("template", template); return p; }, { replace: true })} />}
    </>
  );
}
