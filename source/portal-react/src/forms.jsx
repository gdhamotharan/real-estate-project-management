import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { post, upload, useApi } from "./api.js";
import { Loading, Modal, useUi } from "./components.jsx";
import { EcFill } from "./EcFill.jsx";
import { ScanFill } from "./ScanFill.jsx";
import { useT } from "./i18n/index.jsx";

export const propertyFields = [
  ["name", "Property name", true], ["type", "Property type", true], ["address", "Address", true], ["owner", "Registered owner", true],
  ["survey", "Survey number", true], ["subdivision", "Sub-division"], ["plot", "Plot number"], ["flat", "Flat number"], ["building", "Building"], ["door", "Door number"], ["area", "Extent"], ["village", "Village"], ["taluk", "Taluk"], ["district", "District"],
  ["sro", "Sub-Registrar Office"], ["pin", "PIN code"],
];

// The fields of a property, empty or with its values. The location comes from the device, or is pasted from Google Maps.
export function PropertyFields({ values = {} }) {
  const t = useT(), spot = useRef(null), [note, setNote] = useState("");
  const here = () => {
    if (!navigator.geolocation) return setNote("This device cannot give its location.");
    setNote("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      at => { spot.current.value = `${at.coords.latitude.toFixed(6)}, ${at.coords.longitude.toFixed(6)}`; setNote(`Accurate to about ${Math.round(at.coords.accuracy)} m. Use it only when you are on the site.`); },
      () => setNote("The location could not be read."), { enableHighAccuracy: true, timeout: 15000 });
  };
  return <>
    <p className="statfoot full">{t("Fields marked * must be filled.")}</p>
    {propertyFields.map(([name, label, required]) => <label key={name}>{t(label)}{required && <span className="need" aria-hidden="true"> *</span>}<input name={name} required={required} maxLength={200} defaultValue={values[name] ?? ""} /></label>)}
    <label className="full">{t("Location (latitude, longitude)")}<input ref={spot} name="location" placeholder="12.916500, 80.092100" defaultValue={(values.location ?? "").replace(",", ", ")} /></label>
    <p className="statfoot full"><button type="button" className="btn" onClick={here}>{t("Use my location")}</button> {note ? t(note) : t("Or in Google Maps right-click the place, click the numbers to copy them, and paste them here.")}</p>
  </>;
}

// Corrects the particulars of a property; the old values are kept in its history.
export function EditProperty({ property, onClose }) {
  const { toast, changed } = useUi(), t = useT();
  const { error, busy, submit } = useSubmit(`/properties/${property.id}`, () => { onClose(); changed(); toast("Saved."); });
  return (
    <Modal title="Edit property" onClose={onClose}>
      <form className="form" onSubmit={submit}>
        <PropertyFields values={property} />
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary full" disabled={busy}>{t("Save")}</button>
      </form>
    </Modal>
  );
}

function useSubmit(path, onDone) {
  const [error, setError] = useState(""), [busy, setBusy] = useState(false);
  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      onDone(await post(path, Object.fromEntries(new FormData(event.target))));
    } catch (e) {
      setError(e.message);
      setBusy(false);
    }
  };
  return { error, busy, submit };
}

// `onSaved` keeps the person on the page they are on; without it the new property is opened.
export function RegisterProperty({ onClose, onSaved }) {
  const navigate = useNavigate(), { toast, changed } = useUi(), t = useT(), form = useRef(null);
  const { error, busy, submit } = useSubmit("/properties", async p => {
    // Taken before the dialog closes, which takes the form with it.
    const ecs = form.current?.ecFiles ?? (form.current?.ecFile ? [form.current.ecFile] : []);
    onClose(); changed(); toast(`${p.id} registered.`);
    if (onSaved) await onSaved(p);
    // The certificates it was registered from are kept as documents of the property, so its project reads them too.
    if (ecs.length) {
      try {
        let first = "";
        for (const [i, ec] of ecs.entries()) {
          const sent = new FormData();
          sent.append("file", ec.file); sent.append("name", `Encumbrance certificate ${ec.period}${ecs.filter(x => x.period === ec.period).length > 1 ? ` (${i + 1})` : ""}`.trim()); sent.append("category", "Encumbrance");
          // The same content under another file name is already kept: nothing to say.
          const saved = await upload(`/documents/${p.id}`, sent).catch(e => { if (!/already uploaded/.test(e.message)) toast(e.message); return null; });
          first ||= saved?.items.find(f => f.category === "Encumbrance")?.id ?? "";
        }
        changed();
        // One certificate: its entries are read and shown for review at once. Several: they wait under Encumbrance.
        if (ecs.length === 1 && first) { await post(`/documents/${p.id}/${first}/extract`, {}); changed(); return navigate(`/properties/${p.id}/documents?read=${first}`); }
        if (ecs.length > 1) return navigate(`/properties/${p.id}/encumbrance`);
      } catch (e) { toast(e.message); }
    }
    if (!onSaved) navigate(`/properties/${p.id}`);
  });
  return (
    <Modal title="Register property" onClose={onClose}>
      <form className="form" onSubmit={submit} ref={form}>
        {/* The static build has no server to read a file. */}
        {import.meta.env.MODE !== "static" && <><EcFill /><ScanFill /></>}
        <PropertyFields />
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary full" disabled={busy}>{t("Save property")}</button>
      </form>
    </Modal>
  );
}

export function ServiceRequest({ propertyId, service, onClose }) {
  const { toast, changed } = useUi(), t = useT();
  const properties = useApi("/properties");
  const types = useApi("/service-types");
  const { error, busy, submit } = useSubmit("/service-requests", r => { onClose(); changed(); toast(`${r.id} created.`); });
  return (
    <Modal title="New document service request" onClose={onClose}>
      {!properties.data || !types.data ? <Loading error={properties.error || types.error} /> : (
        <form className="form" onSubmit={submit}>
          <label className="full">{t("Property")}
            <select name="propertyId" defaultValue={propertyId}>{properties.data.items.map(p => <option key={p.id} value={p.id}>{p.id} · {p.name}</option>)}</select>
          </label>
          <label className="full">{t("Service")}
            <select name="service" defaultValue={service}>{types.data.map(s => <option key={s} value={s}>{t(s)}</option>)}</select>
          </label>
          <p className="statfoot full">{t("The request uses the property's recorded particulars. Missing party or transaction details are collected afterwards.")}</p>
          {error && <p className="error full" role="alert">{t(error)}</p>}
          <button className="btn primary full" disabled={busy}>{t("Create request")}</button>
        </form>
      )}
    </Modal>
  );
}

export function NewRequest({ propertyId, onClose }) {
  const { toast, changed } = useUi(), t = useT();
  const { data, error: loadError } = useApi("/properties");
  const services = useApi("/verification-services");
  const { error, busy, submit } = useSubmit("/requests", r => { onClose(); changed(); toast(`${r.id} created.`); });
  return (
    <Modal title="New verification request" onClose={onClose}>
      {!data || !services.data ? <Loading error={loadError || services.error} /> : (
        <form className="form" onSubmit={submit}>
          <label>{t("Property")}
            <select name="propertyId" defaultValue={propertyId}>{data.items.map(p => <option key={p.id} value={p.id}>{p.id} · {p.name}</option>)}</select>
          </label>
          <label>{t("Service")}<select name="service">{services.data.map(s => <option key={s} value={s}>{t(s)}</option>)}</select></label>
          {error && <p className="error full" role="alert">{t(error)}</p>}
          <button className="btn primary full" disabled={busy}>{t("Create request")}</button>
        </form>
      )}
    </Modal>
  );
}
