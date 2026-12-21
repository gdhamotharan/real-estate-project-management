// The demo request and contact form. It reports success only when the server has saved the request.
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { post } from "../api.js";

export const roles = ["Property owner", "Real estate developer", "Legal professional", "Valuer or surveyor", "Bank or financial institution", "Property consultant", "Other"];
export const interests = ["The whole platform", "Property Passport and title", "Document management", "Legal due diligence", "Valuation", "Patta services", "Deed writing services", "Something else"];
const fromLink = { patta: "Patta services", deeds: "Deed writing services" };

function problems(v) {
  const found = {};
  if (!v.name.trim()) found.name = "Enter your full name";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.email.trim())) found.email = "Enter a valid email address";
  if (!v.organization.trim()) found.organization = "Enter your organization, or “Individual”";
  if (!v.role) found.role = "Choose your role";
  if (v.phone.trim() && !/^[0-9+() -]{7,20}$/.test(v.phone.trim())) found.phone = "Enter a valid contact number";
  return found;
}

export default function DemoRequest({ contact }) {
  const [params] = useSearchParams();
  const [values, setValues] = useState({ name: "", email: "", organization: "", role: "", phone: "", interest: fromLink[params.get("interest")] || interests[0], message: "", website: "" });
  const [errors, setErrors] = useState({});
  const [state, setState] = useState({ status: "editing" });

  const send = async event => {
    event.preventDefault();
    const found = problems(values);
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) return event.target.elements[first].focus();
    setState({ status: "sending" });
    try {
      await post("/demo-requests", values);
      setState({ status: "sent" });
    } catch (e) {
      setState({ status: "editing", error: e.message });
    }
  };

  const field = (name, label, control, optional) => (
    <div className={`mk-field ${name === "message" ? "full" : ""}`}>
      <label htmlFor={`f-${name}`}>{label}{optional && <span> (optional)</span>}</label>
      {control({ id: `f-${name}`, name, value: values[name], "aria-invalid": !!errors[name], "aria-describedby": errors[name] ? `e-${name}` : undefined, onChange: e => setValues(v => ({ ...v, [name]: e.target.value })) })}
      {errors[name] && <p className="mk-error" id={`e-${name}`}>{errors[name]}</p>}
    </div>
  );
  const choose = list => p => <select {...p}><option value="">Choose…</option>{list.map(x => <option key={x}>{x}</option>)}</select>;
  const input = (type, extra) => p => <input type={type} maxLength={200} {...extra} {...p} />;

  return (
    <div className="mk-wrap mk-page">
      <header className="mk-head">
        <p className="mk-eyebrow">{contact ? "Contact" : "Request a Demo"}</p>
        <h1>{contact ? "Talk to us about your property work." : "See LandIntel with your own workflow in mind."}</h1>
        <p className="mk-lead">Tell us who you are and what you want to check. Please do not include property documents or identity numbers.</p>
      </header>
      {state.status === "sent" ? (
        <div className="mk-done" role="status">
          <h2>Your request has been recorded.</h2>
          <p>No automatic email is sent. Our team will use the details you gave to get in touch.</p>
          <Link className="mk-btn ghost" to="/">Back to the home page</Link>
        </div>
      ) : (
        <form className="mk-form" onSubmit={send} noValidate>
          {field("name", "Full name", input("text", { autoComplete: "name" }))}
          {field("email", "Business email", input("email", { autoComplete: "email" }))}
          {field("organization", "Organization", input("text", { autoComplete: "organization" }))}
          {field("role", "Role", choose(roles))}
          {field("phone", "Contact number", input("tel", { autoComplete: "tel" }), true)}
          {field("interest", "Interested solution", choose(interests))}
          {field("message", "Message", p => <textarea rows="4" maxLength={2000} {...p} />, true)}
          {/* Filled in only by automated form fillers. */}
          <input className="mk-trap" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" value={values.website} onChange={e => setValues(v => ({ ...v, website: e.target.value }))} />
          {state.error && <p className="mk-error full" role="alert">{state.error}</p>}
          <div className="full">
            <button className="mk-btn" disabled={state.status === "sending"}>{state.status === "sending" ? "Sending…" : contact ? "Send message" : "Request a Demo"}</button>
            <p className="mk-small">How these details are used: <Link to="/legal/privacy">privacy notice</Link>.</p>
          </div>
        </form>
      )}
    </div>
  );
}
