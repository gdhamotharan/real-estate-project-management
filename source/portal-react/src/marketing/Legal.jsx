// Factual notices about how the product behaves. They are not a substitute for wording reviewed by a lawyer.
import { Link, useParams } from "react-router-dom";

const pages = {
  privacy: ["Privacy notice", [
    ["What the demo and contact form collects", "Your name, business email, organization, role, the solution you are interested in and, if you give them, a contact number and message."],
    ["What it is used for", "To reply to your request. It is kept in the LandIntel database, where administrators can read it. The form sets no advertising or tracking cookies."],
    ["Signing in", "Signing in to the application sets one cookie that keeps you signed in."],
    ["Other services", "The pages load their fonts from Google Fonts, so your browser contacts Google when it opens them."],
  ]],
  "data-protection": ["Data protection", [
    ["Access", "Signed-in staff work within their role. Property owners see only the properties assigned to them."],
    ["History", "Sign-ins, document activity, title decisions and report approvals are logged, and the database refuses changes to that history."],
    ["Files", "Uploaded documents are reachable only by signed-in staff. The application does not itself encrypt stored files or scan them for viruses."],
    ["Certifications", "No third-party security certification is claimed."],
  ]],
  disclaimer: ["Disclaimer", [
    ["Not an official record", "LandIntel consolidates information entered on the platform. It does not replace records held by government authorities."],
    ["Not a legal opinion", "Automated observations are prompts for review. Legal opinions and valuations are the work of qualified professionals."],
    ["Previews", "Screens shown on this website use made-up sample data. Items marked Planned are not yet available."],
    ["Government decisions", "Assistance with applications and deeds does not guarantee approval or registration by any authority."],
  ]],
};

export default function Legal() {
  const [title, parts] = pages[useParams().page] ?? [];
  return (
    <div className="mk-wrap mk-page mk-text">
      <h1>{title ?? "Page not found"}</h1>
      {parts?.map(([heading, text]) => <section key={heading}><h2>{heading}</h2><p>{text}</p></section>)}
      <p><Link to="/">Back to the home page</Link></p>
    </div>
  );
}
