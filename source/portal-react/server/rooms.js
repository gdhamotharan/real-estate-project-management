// Transaction data rooms: who may see which document, until when, and what they did.
// There is no sign-in or file storage yet, so this shows the rules; it does not secure anything.
import { today } from "./clock.js";
export const roles = ["Property owner", "Buyer", "Seller", "Advocate", "Valuer", "Bank", "Authorized representative"];
export const purposes = ["Sale", "Purchase", "Mortgage", "Lease", "Development", "Land acquisition"];
const levels = ["none", "view", "download"];

const text = (v, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const nextId = (list, prefix) => `${prefix}${Math.max(0, ...list.map(x => Number(x.id.slice(prefix.length)))) + 1}`;
const expired = person => !!person.expires && person.expires < today();

// Only what this participant has been given; nothing else about the room's documents.
function participantView(room, person) {
  const granted = room.access[person.id] ?? {};
  const documents = room.documents.filter(d => granted[d.id]).map(d => ({ ...d, level: granted[d.id] }));
  const seen = new Set(documents.map(d => d.id));
  return {
    id: room.id, name: room.name, participant: person, documents,
    requests: room.requests.map(r => ({ id: r.id, text: r.text, done: !!r.documentId })),
    comments: room.comments.filter(c => !c.documentId || seen.has(c.documentId)),
  };
}

export function roomRoutes(app, { store, find }) {
  const fail = (res, code, error) => res.status(code).json({ error });
  const get = id => store.rooms().find(r => r.id === id);
  const view = room => ({ ...room, participants: room.participants.map(p => ({ ...p, expired: expired(p) })), log: store.roomLog(room.id), persistent: store.persistent });
  const save = (room, actor, action, detail = "") => store.saveRoom(room, { roomId: room.id, at: new Date().toISOString(), actor, action, detail });

  app.get("/api/rooms", (req, res) => {
    const propertyId = text(req.query.propertyId);
    res.json({ roles, purposes, items: store.rooms().filter(r => !propertyId || r.propertyId === propertyId).map(r => ({ id: r.id, propertyId: r.propertyId, name: r.name, purpose: r.purpose, status: r.status })) });
  });

  app.post("/api/rooms", (req, res) => {
    const property = find(text(req.body?.propertyId)), name = text(req.body?.name, 100), actor = text(req.body?.actor);
    if (!property) return fail(res, 400, "Choose a registered property");
    if (!name) return fail(res, 400, "Name the data room");
    if (!purposes.includes(req.body?.purpose)) return fail(res, 400, "Choose the purpose");
    if (!actor) return fail(res, 400, "Enter your name");
    const number = Math.max(0, ...store.all.rooms().map(r => Number(r.id.slice(5)))) + 1;
    const room = { id: `ROOM-${String(number).padStart(4, "0")}`, propertyId: property.id, name, purpose: req.body.purpose, status: "Open", createdBy: actor, participants: [], documents: [], access: {}, requests: [], comments: [] };
    save(room, actor, "Data room created", name);
    res.status(201).json(view(room));
  });

  app.get("/api/rooms/:id", (req, res) => {
    const room = get(req.params.id);
    return room ? res.json(view(room)) : fail(res, 404, "Data room not found");
  });

  // Returns why this participant cannot enter, or their record.
  const admit = (room, id) => {
    const person = room.participants.find(p => p.id === id);
    if (!person) return { error: "Participant not found", code: 404 };
    if (room.status === "Closed") return { error: "The data room is closed", code: 403 };
    if (expired(person)) return { error: "This participant's access has expired", code: 403 };
    return { person };
  };

  app.get("/api/rooms/:id/as/:participant", (req, res) => {
    const room = get(req.params.id);
    if (!room) return fail(res, 404, "Data room not found");
    const { person, error, code } = admit(room, req.params.participant);
    return error ? fail(res, code, error) : res.json(participantView(room, person));
  });

  // Each action changes the room and returns { detail, action } for the history, or { error }.
  const actions = {
    participant(room, body) {
      const name = text(body.name, 100), expires = text(body.expires, 10);
      if (!name) return { error: "Enter the participant's name" };
      if (!roles.includes(body.role)) return { error: "Choose a role" };
      if (expires && !/^\d{4}-\d{2}-\d{2}$/.test(expires)) return { error: "Enter a valid expiry date" };
      room.participants.push({ id: nextId(room.participants, "P"), name, role: body.role, expires });
      return { action: "Participant added", detail: `${name} · ${body.role}` };
    },
    remove(room, body) {
      const person = room.participants.find(p => p.id === body.participant);
      if (!person) return { error: "Participant not found" };
      room.participants = room.participants.filter(p => p !== person);
      delete room.access[person.id];
      return { action: "Participant removed", detail: person.name };
    },
    document(room, body) {
      const name = text(body.name, 150);
      if (!name) return { error: "Name the document" };
      room.documents.push({ id: nextId(room.documents, "D"), name, category: text(body.category, 60) });
      return { action: "Document listed", detail: name };
    },
    access(room, body) {
      const person = room.participants.find(p => p.id === body.participant), doc = room.documents.find(d => d.id === body.document);
      if (!person || !doc) return { error: "Choose a participant and a document" };
      if (!levels.includes(body.level)) return { error: "Choose the permission" };
      const granted = { ...room.access[person.id] };
      if (body.level === "none") delete granted[doc.id];
      else granted[doc.id] = body.level;
      room.access[person.id] = granted;
      return { action: "Permission changed", detail: `${person.name} · ${doc.name} · ${body.level}` };
    },
    request(room, body) {
      const item = text(body.text, 200);
      if (!item) return { error: "Say which document is needed" };
      room.requests.push({ id: nextId(room.requests, "Q"), text: item, documentId: "" });
      return { action: "Document requested", detail: item };
    },
    fulfil(room, body) {
      const item = room.requests.find(r => r.id === body.request), doc = room.documents.find(d => d.id === body.document);
      if (!item || !doc) return { error: "Choose the document that answers the request" };
      item.documentId = doc.id;
      return { action: "Request answered", detail: `${item.text} · ${doc.name}` };
    },
    comment(room, body, actor) {
      const comment = text(body.text, 1000);
      if (!comment) return { error: "Write a comment" };
      if (body.document && !room.documents.some(d => d.id === body.document)) return { error: "Name the document" };
      room.comments.push({ at: new Date().toISOString(), by: actor, text: comment, documentId: body.document || "" });
      return { action: "Comment added", detail: comment };
    },
    open(room, body) {
      const { person, error } = admit(room, body.participant);
      if (error) return { error };
      const doc = room.documents.find(d => d.id === body.document);
      if (!doc || !room.access[person.id]?.[doc.id]) return { error: "This document is not shared with this participant" };
      return { action: "Document previewed", detail: doc.name, actor: person.name };
    },
    close(room) {
      room.status = "Closed";
      return { action: "Transaction closed", detail: "Participant access ended" };
    },
  };

  app.post("/api/rooms/:id/:action", (req, res) => {
    const room = get(req.params.id), { action } = req.params;
    if (!room) return fail(res, 404, "Data room not found");
    if (!Object.hasOwn(actions, action)) return fail(res, 404, "Unknown action");
    if (room.status === "Closed") return fail(res, 409, "The data room is closed");
    const actor = text(req.body?.actor);
    if (action !== "open" && !actor) return fail(res, 400, "Enter your name");
    const result = actions[action](room, req.body ?? {}, actor);
    if (result.error) return fail(res, 400, result.error);
    save(room, result.actor ?? actor, result.action, result.detail);
    res.json(view(room));
  });
}
