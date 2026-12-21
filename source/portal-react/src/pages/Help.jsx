import { Link } from "react-router-dom";
import { Card, Heading } from "../components.jsx";
import { useT } from "../i18n/index.jsx";

// How the main pieces of work are done, in the order an office does them.
const steps = [
  ["Set up the office", "An administrator adds an account for each person who signs in (Administration, Accounts and settings), and people who do not sign in, skills and certificates (People, roles and skills).", "/admin"],
  ["Define roles and tasks", "People, roles and skills: add the roles of your office and say which skills or certificates each role must hold. Under Tasks, add the tasks a workflow step is chosen from.", "/people?tab=roles"],
  ["Start a project", "Projects, New project: choose the type and the manager. Register the properties inside the project; an EC from TNREGINET fills the form.", "/projects"],
  ["Build the team", "On the project page choose a role, then a person. The list shows who holds what the steps of that role need.", "/projects"],
  ["Give out the work", "Add a step by choosing its task. Assign each step to a team member. Due dates come from the working days of the step. A person is never booked on two unrelated jobs on the same days.", "/my-work"],
  ["Do the work", "The assigned person presses Start, ticks the checklist and presses Submit. Work filed with an office waits under File with an office. The manager approves or returns it.", "/my-work"],
  ["Keep the records", "On a property: upload documents, read an EC into records, record ownership transfers, encumbrances, court cases, approvals, Patta, valuation and survey. A second person verifies each record.", "/projects"],
  ["Report", "Write a report from the records, send it to a reviewer, finalize it. Print the status report of a project for the client.", "/report-builder"],
];

export function Help() {
  const t = useT();
  return <>
    <Heading title="Help" sub="How the main pieces of work are done in LandIntel." />
    <Card>
      {steps.map(([title, text, to], i) => <div className="listrow roomy" key={title}><div><b>{i + 1}. {t(title)}</b><small>{t(text)}</small></div><Link className="btn" to={to}>{t("Open")}</Link></div>)}
      <p className="statfoot mt">{t("Nobody types a status: it follows from the steps. Records are never deleted: a mistake is withdrawn and entered again.")}</p>
    </Card>
  </>;
}
