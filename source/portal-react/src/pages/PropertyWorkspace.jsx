import { useState } from "react";
import { Link, Navigate, useNavigate, useParams } from "react-router-dom";
import { EditProperty } from "../forms.jsx";
import { PlaceMap } from "./PlaceMap.jsx";
import { LegalReview } from "./LegalReview.jsx";
import { useApi } from "../api.js";
import { Demo, Heading, Loading, Pill, useUi } from "../components.jsx";
import { sections } from "./sections.jsx";
import Passport from "./Passport.jsx";
import DataRoom from "./DataRoom.jsx";
import TitleChain from "./TitleChain.jsx";
import Files from "./Files.jsx";
import Patta from "./Patta.jsx";
import DeedPeople from "./DeedPeople.jsx";
import LayoutPlan from "./LayoutPlan.jsx";
import LegalTab, { registerTabs } from "./Legal.jsx";
import Assessments, { assessmentTabs } from "./Assessments.jsx";
import { useT } from "../i18n/index.jsx";
import { useSession } from "../session.jsx";
import { StatusPill } from "./Board.jsx";

const riskTones = { High: "red", Medium: "amber", "Nothing open": "blue", "Not assessed": "grey" };

// The parcel a record belongs to, with its land, linking to the land's page.
function ParcelName({ id }) {
  const x = useApi("/land-parcels").data?.items?.find(y => y.id === id);
  return x ? <Link to={`/land/${x.opportunityId}/land`}>{x.name} ({x.id}{x.opportunity && `, ${x.opportunity}`})</Link> : <>{id}</>;
}

const tabs = [
  ["overview", "Overview"], ["ownership", "Ownership & Title"], ["people", "People in the deeds"], ["documents", "Documents"], ["patta", "Patta"], ["encumbrance", "Encumbrance"],
  ["legal", "Legal Review"], ["gis", "GIS & Survey"], ["layout", "Layout plan"], ["risk", "Risk Analysis"],
  ["litigation", "Litigation"], ["approvals", "Approvals & Compliance"], ["transactions", "Transactions"], ["activity", "Activity Log"],
  ["reports-services", "Reports & Services"], ["passport", "Property Passport"],
];

function Section({ property, tab, onEdit }) {
  if (tab === "patta") return <Patta property={property} />;
  if (tab === "people") return <DeedPeople property={property} />;
  if (tab === "layout") return <LayoutPlan property={property} />;
  // Where the property is comes first on GIS & Survey.
  if (tab === "gis") return <><PlaceMap property={property} onEdit={onEdit} /><TabSection property={property} tab={tab} /></>;
  return tab === "passport" ? <Passport property={property} /> : <TabSection property={property} tab={tab} />;
}

function TabSection({ property, tab }) {
  const { version } = useUi(), t = useT(), { signedIn } = useSession();
  const answer = useApi(`/properties/${property.id}/${tab}`, version), error = answer.error;
  if (!answer.data) return <Loading error={error} />;
  // With sign-in only the records of the organization are shown: no sample cards under them, also for the sample properties.
  const own = ["ownership", "documents", "transactions", "risk", "legal", ...Object.keys(registerTabs), ...Object.keys(assessmentTabs)];
  const data = signedIn && own.includes(tab) ? { ...answer.data, empty: true } : answer.data;
  if (signedIn && tab === "legal") return <LegalReview property={property} />;
  // The title chain can be recorded even when the property has no other records.
  const assessed = Object.hasOwn(assessmentTabs, tab);
  if (data.empty && assessed) return <Assessments property={property} tab={tab} />;
  if (data.empty && tab === "ownership") return <TitleChain property={property} />;
  if (data.empty && (tab === "risk" || Object.hasOwn(registerTabs, tab))) return <LegalTab property={property} tab={tab} />;
  if (data.empty && tab === "documents") return <Files property={property} />;
  if (data.empty && tab === "transactions") return <DataRoom property={property} />;
  if (data.empty) return <div className="card">{t("No records yet for this property.")}</div>;
  const Body = sections[tab];
  // The data room sits above the earlier transaction cards.
  if (tab === "transactions") return <><DataRoom property={property} /><Body data={data} property={property} /></>;
  if (assessed) return <><Assessments property={property} tab={tab} /><p className="statfoot">{t("Everything below this line is sample data, not your records.")}</p><Body data={data} property={property} /></>;
  // The registers and checklist sit above the earlier sample cards in the same way as the files.
  if (tab === "risk" || Object.hasOwn(registerTabs, tab)) return <><LegalTab property={property} tab={tab} /><p className="statfoot">{t("Everything below this line is sample data, not your records.")}</p><Body data={data} property={property} /></>;
  // Real files sit above the earlier sample register.
  if (tab === "documents") return <><Files property={property} /><p className="statfoot">{t("Everything below this line is sample data, not your records.")}</p><Body data={data} property={property} /></>;
  return <Body data={data} property={property} />;
}

export default function PropertyWorkspace() {
  const { isOwner, signedIn } = useSession();
  // Owners have the passport only.
  const { id, tab = isOwner ? "passport" : "overview" } = useParams();
  const navigate = useNavigate(), { open, version } = useUi(), t = useT();
  const { data: p, error } = useApi(`/properties/${encodeURIComponent(id)}`, version);
  const list = useApi("/properties", version).data;
  const active = tabs.find(t => t[0] === tab);
  const [editing, setEditing] = useState(false);

  if (!p) return error ? <><Heading title="Property not found" sub={`${id}: ${t(error)}`} /><p><Link className="btn primary" to="/projects">{t("Back to projects")}</Link></p></> : <Loading />;
  if (isOwner && tab !== "passport") return <Navigate to={`/properties/${p.id}/passport`} replace />;
  if (!active) return <p>{t("Unknown section.")} <Link to={`/properties/${p.id}`}>{t("Go to the overview")}</Link></p>;

  return (
    <>
      <Heading title="Survey number record" sub="Owners, title chain, encumbrance, RTC, documents and legal review of one survey number of a land.">
        {!isOwner && <Link className="btn primary" to={`/properties/${p.id}/documents`}>{t("＋ Add document")}</Link>}
      </Heading>
      <div className="property-banner">
        <div className="property-top">
          <div>
            <div className="eyebrow">{p.id} · {t("Survey number record")}</div>
            <div className="property-name">{p.survey ? `${t("Sy. No.")} ${p.survey}${p.subdivision ? `/${p.subdivision}` : ""} · ` : ""}{p.name}</div>
            <div className="property-meta">{[p.address, p.area].filter(Boolean).join(" · ")}<br />{t(p.type)} · {t("Registered owner")}: {p.owner}
              {!isOwner && <><br />{p.parcelId ? <>{t("Parcel")}: <ParcelName id={p.parcelId} /></> : t("Not yet linked to a parcel: edit the record to choose its parcel.")}</>}</div>
            <div className="property-badges">
              <StatusPill value={p.status} />{p.stage && <span className="pill blue">{t("Now")}: {p.stage.split(" / ").map(t).join(" / ")}</span>}
              <Pill tone={riskTones[p.risk]}>{`${t("Risk")}: ${t(p.risk)}`}</Pill>{signedIn && <span className="pill">{p.docs} {t("documents")}</span>}
            </div>
          </div>
          {!isOwner && <div className="actions">
            {signedIn ? <button type="button" className="btn" onClick={() => setEditing(true)}>{t("Edit the record")}</button> : <Demo>Edit the record</Demo>}
            <Link className="btn" to={`/agreements?property=${p.id}`}>{t("Draft a document")}</Link>
            <button type="button" className="btn primary" onClick={() => open("request", { propertyId: p.id })}>{t("＋ Due-diligence request")}</button>
          </div>}
        </div>
      </div>
      <div className="selector mb">
        <label htmlFor="propertySelect"><b>{t("Survey number record")}</b></label>
        <select id="propertySelect" value={p.id} onChange={e => navigate(`/properties/${e.target.value}/${tab}`)}>
          {(list?.items || [p]).map(x => <option key={x.id} value={x.id}>{x.id} · {x.name}</option>)}
        </select>
        <span className="statfoot">{t("Switching loads that survey number's record and tabs")}</span>
      </div>
      <nav className="property-tabs" aria-label={t("Property sections")}>
        {/* A survey number of a land is valued by the pricing desk, not here; the passport stays for property owners only. */}
        {tabs.filter(([key]) => (isOwner ? key === "passport" : key !== "passport")).map(([key, label]) => (
          <Link key={key} to={`/properties/${p.id}/${key}`} className={key === tab ? "active" : ""} aria-current={key === tab ? "page" : undefined}>{t(label)}</Link>
        ))}
      </nav>
      <div className="sectionhead"><h2>{t(active[1])}</h2><span>{t("Property reference")}: {p.id}</span></div>
      <Section key={`${p.id}/${tab}`} property={p} tab={tab} onEdit={signedIn && !isOwner ? () => setEditing(true) : null} />
      {editing && <EditProperty property={p} onClose={() => setEditing(false)} />}
    </>
  );
}
