// Tests that are not about checklists tick the whole checklist when they submit a step.
// `base` ends with /api; `get(path, as)` reads with the same caller.
export async function withTicks(path, body, read) {
  const m = /^\/projects\/([^/]+)\/steps\/([^/?]+)$/.exec(path);
  if (!m || body?.action !== "submit" || "done" in body) return body;
  const project = await read(`/projects/${m[1]}`, body.as);
  const step = project?.steps?.find(x => x.key === decodeURIComponent(m[2]));
  return { ...body, done: (step?.checks ?? []).map((_, i) => i) };
}
