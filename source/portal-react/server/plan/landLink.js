// One copy of a parcel. The land register holds what a parcel IS: name, place, extent, kharab, location, boundary,
// adjoining parcels, status, note, its survey numbers (number, subdivision, village, extent, kharab, legal status and
// note) and the ownership shares recorded on them. A project's plan keeps only its own work on the parcel, linked by
// landParcelId: deal type, technical assessment, evaluation dates, owner deals and payments, the documents checklist
// and subdivisions of each survey number, and the parcel's plan history.
//
// compose() puts a stored plan together with the register for the plan code to work on; decompose() splits it back:
// the parcel facts go to the register, the plan keeps the rest. A parcel stored whole by an older version (its facts in
// the plan) is shown as stored and moved on the next save, the plan's values winning: until then the plan was the one
// place those facts changed. The .NET API has the same rules in Services/Plan/PlanLand.cs.

const PARCEL_FACTS = ["name", "village", "taluk", "district", "claimed", "kharab", "location", "boundary", "adjoins", "stage", "note", "landOwners"];
const SURVEY_FACTS = ["number", "village", "extent", "kharab", "legal", "legalNote", "landOwners"];
const omit = (x, keys) => Object.fromEntries(Object.entries(x).filter(([k]) => !keys.includes(k)));

/** "45/2A" → number 45, subdivision 2A (the plan writes them together, the register apart). */
export function splitNumber(n) {
  const s = String(n ?? "").trim(), i = s.indexOf("/");
  return i < 0 ? { number: s, subdivision: "" } : { number: s.slice(0, i).trim(), subdivision: s.slice(i + 1).trim() };
}
const joined = s => (s.subdivision ? `${s.number}/${s.subdivision}` : s.number);

/** A stored parcel still holding its facts (written before the register held them). */
export const storedWhole = x => x.name !== undefined;

/** The plan as the plan code works on it: each registered parcel's facts read from the register. */
export function compose(stored, registerById) {
  const parcels = stored.parcels ?? [], planIdOf = new Map(parcels.filter(x => x.landParcelId).map(x => [x.landParcelId, x.id]));
  return {
    ...stored,
    parcels: parcels.map(x => {
      const r = x.landParcelId ? registerById.get(x.landParcelId) : null;
      if (!r || storedWhole(x)) return x;
      const extras = new Map((x.surveys ?? []).map(s => [s.landSurveyId, s]));
      return {
        ...x, name: r.name, village: r.village ?? "", taluk: r.taluk ?? "", district: r.district ?? "", claimed: r.claimed ?? 0, kharab: r.kharab ?? 0,
        location: r.coordinates ?? "", boundary: r.boundary ?? [], adjoins: (r.adjoins ?? []).map(id => planIdOf.get(id)).filter(Boolean), stage: r.status, note: r.note ?? "", landOwners: r.owners ?? [],
        surveys: (r.surveys ?? []).map(s => {
          const e = extras.get(s.id) ?? {};
          return { hobli: r.hobli ?? "", taluk: r.taluk ?? "", documents: [], subdivisions: [], ...e, id: e.id ?? s.id, landSurveyId: s.id, number: joined(s), village: s.village || r.village || "", extent: s.extent ?? 0, kharab: s.kharab ?? 0, legal: s.legal, legalNote: s.note ?? "", landOwners: s.owners ?? [] };
        }),
      };
    }),
  };
}

/**
 * Splits a plan worked on by the plan code. Returns the plan to store (parcel facts left out of registered parcels) and
 * the register parcels to save, each with what changed. `make` gives what a new register record needs:
 * { opportunityId, newParcelId(), now, actor, projectId } — without an opportunityId a new plan parcel stays whole
 * in the plan until its land is known.
 */
export function decompose(plan, registerById, make) {
  const writes = [], landIdOf = new Map();
  // New plan parcels are registered first, so links between parcels can be written as register ids.
  for (const x of plan.parcels) {
    if (!x.landParcelId && make.opportunityId) {
      const id = make.newParcelId();
      x.landParcelId = id;
      registerById.set(id, { id, opportunityId: make.opportunityId, name: x.name, village: x.village ?? "", hobli: "", taluk: x.taluk ?? "", district: x.district ?? "", claimed: 0, kharab: 0, coordinates: "", boundary: [], adjoins: [], status: x.stage, note: "", surveys: [],
        // The owners the plan dealt with, as the register's first record of who holds the parcel.
        owners: x.landOwners ?? (x.owners ?? []).map(w => ({ ownerId: "", name: w.name, relation: "", contact: "", share: "", extent: w.extent ?? 0 })),
        planProjectId: make.projectId, planParcelId: x.id, links: [{ opportunityId: make.opportunityId, from: make.now, to: "" }], createdBy: make.actor, createdAt: make.now, _new: true });
    }
    if (x.landParcelId) landIdOf.set(x.id, x.landParcelId);
  }
  const parcels = plan.parcels.map(x => {
    const r = x.landParcelId ? registerById.get(x.landParcelId) : null;
    if (!r) return x;
    const before = JSON.stringify(facts(r));
    let n = Math.max(0, ...(r.surveys ?? []).map(s => Number(String(s.id).split("-S").pop()) || 0));
    const surveys = (x.surveys ?? []).map(s => {
      const { number, subdivision } = splitNumber(s.number);
      // A survey number written before the register held it: the register's own record of that number, if there is one.
      const known = s.landSurveyId ? null : (r.surveys ?? []).find(y => y.number === number && (y.subdivision ?? "") === subdivision);
      const id = s.landSurveyId || known?.id || `${r.id}-S${++n}`;
      s.landSurveyId = id;
      const owners = s.landOwners ?? known?.owners ?? [...registerById.values()].flatMap(p => p.surveys ?? []).find(y => y.id === id)?.owners ?? [];
      return { id, number, subdivision, village: s.village ?? "", extent: s.extent ?? 0, kharab: s.kharab ?? 0, legal: s.legal ?? "Not started", note: s.legalNote ?? "", owners };
    });
    Object.assign(r, {
      name: x.name, village: x.village ?? "", taluk: x.taluk ?? "", district: x.district ?? "", claimed: x.claimed ?? 0, kharab: x.kharab ?? 0, coordinates: x.location ?? "", boundary: x.boundary ?? [],
      adjoins: (x.adjoins ?? []).map(id => landIdOf.get(id)).filter(Boolean), status: x.stage, note: x.note ?? "", owners: x.landOwners ?? r.owners ?? [], surveys,
      planProjectId: r.planProjectId || make.projectId, planParcelId: r.planParcelId || x.id,
    });
    const created = !!r._new; delete r._new;
    if (created || JSON.stringify(facts(r)) !== before) writes.push({ parcel: r, created, changed: created ? [] : changedFacts(JSON.parse(before), facts(r)) });
    return { ...omit(x, PARCEL_FACTS), surveys: (x.surveys ?? []).map(s => omit(s, SURVEY_FACTS)) };
  });
  return { stored: { ...plan, parcels }, writes };
}

const facts = r => ({ name: r.name, village: r.village, taluk: r.taluk, district: r.district, claimed: r.claimed, kharab: r.kharab, coordinates: r.coordinates, boundary: r.boundary, adjoins: r.adjoins, status: r.status, note: r.note, owners: r.owners, surveys: r.surveys });
function changedFacts(a, b) {
  return Object.keys(b).filter(k => JSON.stringify(a[k]) !== JSON.stringify(b[k])).map(k => (["name", "village", "taluk", "district", "claimed", "kharab", "status", "note", "coordinates"].includes(k) ? `${k}: ${a[k] ?? ""} → ${b[k] ?? ""}` : k));
}
