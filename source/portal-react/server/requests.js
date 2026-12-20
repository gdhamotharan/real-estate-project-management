// A request is the start of work: accepting it makes a project, and from then on its status is that of the project.
// The .NET API has the same rules in Services/WorkView.cs (Linked) and Controllers/ProjectsController.cs (Create).

// The project type that a service starts. In the .NET API an administrator can change it for each service.
const starts = {
  "Legal due diligence": "due-diligence", "Encumbrance review": "due-diligence", "Property valuation": "valuation",
  "Legal Due Diligence Report": "due-diligence", "Comprehensive Property Report": "due-diligence", "Valuation Report": "valuation",
};
export const typeFor = (service, category = "") => starts[service] ?? (/mortgage/i.test(service) ? "loan" : null) ?? (category === "Patta" || /patta/i.test(service) ? "patta" : "general");

export const closed = ["Completed", "Declined"];

// The request as it is shown. `project` is the one it started, if any; its name is given only to those who may open it.
export function linked(row, { project, visible, admin }) {
  const steps = project?.steps ?? [], open = steps.filter(s => s.status !== "Approved"), stage = Math.min(...open.map(s => s.stage));
  const now = [...new Set(open.filter(s => s.stage === stage).map(s => s.title))].join(" / ");
  return {
    ...row, note: row.note ?? "", projectType: row.projectType ?? typeFor(row.service),
    ...(project ? {
      status: !open.length ? "Completed" : steps.some(s => s.status !== "Not started") ? "In progress" : "Accepted",
      assignee: project.members.find(m => m.role === "Project manager")?.name ?? row.assignee,
      ...("stage" in row ? { stage: now || "Completed", nextAction: "" } : {}),
    } : {}),
    projectId: project && visible ? project.id : "", project: project && visible ? project.name : "",
    canStart: admin && !project && !closed.includes(row.status),
  };
}
