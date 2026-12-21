import { useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { post, upload, useApi } from "./api.js";
import { Loading, Modal, useUi } from "./components.jsx";
import { EcFill } from "./EcFill.jsx";
import { ScanFill } from "./ScanFill.jsx";
import { useT } from "./i18n/index.jsx";

// A survey-number record: one survey number (with its subdivision) of a land, measured in acres and guntas. The
// record keeps its title chain, EC, RTC, documents and legal review. Flat, building, door and plot belonged to the old
// property-verification product: they are no longer asked, and an old record keeps what it had.
export const propertyFields = [
  ["survey", "Survey number", true], ["subdivision", "Subdivision (hissa)"], ["name", "Name of the land or field", true], ["area", "Extent (acres and guntas)"],
  ["owner", "Registered owner (as in the RTC)", true], ["address", "Location", true], ["village", "Village"], ["taluk", "Taluk"], ["district", "District"],
  ["sro", "Sub-Registrar Office"], ["pin", "PIN code"],
];
export const landClasses = ["Agricultural land", "Converted land (non-agricultural)", "Government or assigned land", "Other land"];
const oldFields = ["plot", "flat", "building", "door"];

// The fields of a property, empty or with its values. The location comes from the device, or is pasted from Google Maps.
export function PropertyFields({ values = {} }) {
  const t = useT(), spot = useRef(null), [note, setNote] = useState(""), parcels = useApi("/land-parcels").data?.items ?? [];
  const here = () => {
    if (!navigator.geolocation) return setNote("This device cannot give its location.");
    setNote("Finding your location…");
    navigator.geolocation.getCurrentPosition(
      at => { spot.current.value = `${at.coords.latitude.toFixed(6)}, ${at.coords.longitude.toFixed(6)}`; setNote(`Accurate to about ${Math.round(at.coords.accuracy)} m. Use it only when you are on the site.`); },
      () => setNote("The location could not be read."), { enableHighAccuracy: true, timeout: 15000 });
  };
  return <>
    <p className="statfoot full">{t("Fields marked * must be filled.")}</p>
    {propertyFields.map(([name, label, required]) => <label key={name}>{t(label)}{required && <span className="need" aria-hidden="true"> *</span>}<input name={name} required={required} maxLength={200} defaultValue={values[name] ?? ""} placeholder={name === "area" ? "2 ac 10 gunta" : undefined} /></label>)}
    <label>{t("Land classification")}<span className="need" aria-hidden="true"> *</span><select name="type" required defaultValue={values.type ?? ""}>
      <option value="">{t("Choose")}</option>{[...landClasses, ...(values.type && !landClasses.includes(values.type) ? [values.type] : [])].map(c => <option key={c} value={c}>{t(c)}</option>)}
    </select></label>
    <label>{t("Parcel of the land")}<select name="parcelId" defaultValue={values.parcelId ?? ""}>
      <option value="">{t("Not linked to a parcel yet")}</option>{parcels.map(x => <option key={x.id} value={x.id}>{x.id} · {x.name}{x.opportunity && ` (${x.opportunity})`}</option>)}
    </select></label>
    {oldFields.map(f => <input key={f} type="hidden" name={f} defaultValue={values[f] ?? ""} />)}
    <label className="full">{t("Location (latitude, longitude)")}<input ref={spot} name="location" placeholder="12.916500, 80.092100" defaultValue={(values.location ?? "").replace(",", ", ")} /></label>
    <p className="statfoot full"><button type="button" className="btn" onClick={here}>{t("Use my location")}</button> {note ? t(note) : t("Or in Google Maps right-click the place, click the numbers to copy them, and paste them here.")}</p>
  </>;
}

// Corrects the particulars of a property; the old values are kept in its history.
export function EditProperty({ property, onClose }) {
  const { toast, changed } = useUi(), t = useT();
  const { error, busy, submit } = useSubmit(`/properties/${property.id}`, () => { onClose(); changed(); toast("Saved."); });
  return (
    <Modal title="Edit the survey number record" onClose={onClose}>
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
    <Modal title="Register a survey number" onClose={onClose}>
      <form className="form" onSubmit={submit} ref={form}>
        {/* The static build has no server to read a file. */}
        {import.meta.env.MODE !== "static" && <><EcFill /><ScanFill /></>}
        <PropertyFields />
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary full" disabled={busy}>{t("Save the survey number")}</button>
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
