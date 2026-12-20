// Where the property is: a Google map at the location a person set, with a link for directions.
// The browser asks Google for the map, so only the coordinates leave this computer.
import { useState } from "react";
import { Card } from "../components.jsx";
import { useT } from "../i18n/index.jsx";
import { useUi } from "../components.jsx";

export function PlaceMap({ property: p, onEdit }) {
  const t = useT();
  if (!p.location) return (
    <Card title="Location on the map" className="mb">
      <p className="statfoot">{t("No location is set for this property yet. Set it with Edit property: stand on the site and use your location, or copy the point from Google Maps (right-click the place, then click the numbers shown).")}</p>
      {onEdit && <button type="button" className="btn" onClick={onEdit}>{t("Set the location")}</button>}
    </Card>
  );
  const [lat, lng] = p.location.split(",");
  return (
    <Card title="Location on the map" className="mb" aside={<a className="btn" href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`} target="_blank" rel="noopener noreferrer">{t("Open in Google Maps")}</a>}>
      <iframe title={t("Location on the map")} className="placemap" loading="lazy" referrerPolicy="no-referrer"
        src={`https://maps.google.com/maps?q=${lat},${lng}&z=18&t=k&output=embed`} />
      <p className="statfoot">{t("Latitude")} {lat} · {t("Longitude")} {lng} · {t("Set by a person; the survey boundary itself is not drawn.")}</p>
    </Card>
  );
}
