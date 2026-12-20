// Turns one entry of an Encumbrance Certificate into values for the Register property form.
// A value the certificate does not hold is left empty; the PIN code is never in it.

// Entries that pass a property to someone. A mortgage or a receipt does not.
export const transfers = entries => {
  const passed = entries.filter(e => /conveyance|sale|gift|settlement|partition|release|exchange/i.test(e.type) && !/agreement/i.test(e.type));
  return passed.length ? passed : entries;
};

// The latest transfer is usually the present owner's: the best first guess of which entry is the property.
const when = d => Date.parse(d.replace(/-/g, " ")) || 0;
export const latest = entries => transfers(entries).reduce((best, e) => (!best || when(e.date) >= when(best.date) ? e : best), null);

// What the certificate says for all its entries: where it was searched.
export const ecPlace = ec => ({ village: ec.village, taluk: title(ec.taluk), district: ec.district, sro: ec.sro, survey: ec.survey.split("/")[0], subdivision: ec.survey.includes("/") ? ec.survey.slice(ec.survey.indexOf("/") + 1) : "" });

export const matches = (e, search) =>
  [e.number, e.date, e.flat, e.plot && `plot ${e.plot}`, ...e.buyers].join(" ").toLowerCase().includes(search.trim().toLowerCase());

const title = text => text.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());

export function ecFields(ec, e) {
  const flat = e.flat.split("-")[0].trim(), taluk = title(ec.taluk), village = e.village || ec.village;
  const place = [flat && `Flat ${flat}`, e.building, e.plot && `Plot ${e.plot}`, e.street];
  const fields = {
    name: place.filter(Boolean).join(", "),
    // When the entry does not say, a guess from what it describes; the person can change it.
    type: e.propertyType || (flat ? "Residential · Flat" : e.plot ? "Vacant land · Plot" : "Land"),
    address: [...place, village, taluk, ec.district].filter(Boolean).join(", "),
    owner: e.buyers.join(", "),
    // "60/17" is survey 60, sub-division 17.
    survey: e.survey.split("/")[0].trim(),
    subdivision: e.survey.includes("/") ? e.survey.slice(e.survey.indexOf("/") + 1).trim() : "",
    plot: e.plot,
    flat,
    building: e.building,
    area: e.extent,
    village,
    taluk,
    district: ec.district,
    sro: ec.sro,
  };
  return Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v.slice(0, 200)]));
}
