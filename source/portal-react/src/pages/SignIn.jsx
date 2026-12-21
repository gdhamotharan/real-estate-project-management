import { useState } from "react";
import { Link } from "react-router-dom";
import { post } from "../api.js";
import { Modal, useUi } from "../components.jsx";
import { LanguageSelect, useT } from "../i18n/index.jsx";

function useForm(path, onDone) {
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
  // A message about what was sent goes once the person changes what they typed.
  const clear = () => { if (error) setError(""); };
  return { error, busy, submit, clear };
}

export default function SignIn({ onSignedIn, ended = false }) {
  const t = useT();
  const { error, busy, submit, clear } = useForm("/login", onSignedIn);
  return (
    <main className="signin">
      <div className="card">
        <div className="sectionhead"><h1>LandIntel</h1><LanguageSelect /></div>
        {ended && <p className="hint" role="status">{t("Your session has ended. Sign in again to carry on where you were.")}</p>}
        <form className="form" onSubmit={submit} onInput={clear}>
          <label className="full">{t("Email")}<input name="email" type="email" autoComplete="username" required autoFocus /></label>
          <label className="full">{t("Password")}<input name="password" type="password" autoComplete="current-password" required /></label>
          {error && <p className="error full" role="alert">{t(error)}</p>}
          <button className="btn primary full" disabled={busy}>{t("Sign in")}</button>
        </form>
        <p className="statfoot">{t("Ask your administrator for an account or a new password.")}</p>
        <p className="statfoot"><Link to="/">← {t("Back to the website")}</Link></p>
      </div>
    </main>
  );
}

export function ChangePassword({ onClose }) {
  const t = useT(), { toast } = useUi();
  const { error, busy, submit, clear } = useForm("/password", () => { toast("Password changed."); onClose(); });
  return (
    <Modal title="Change password" onClose={onClose}>
      <form className="form" onSubmit={submit} onInput={clear}>
        <label className="full">{t("Current password")}<input name="current" type="password" autoComplete="current-password" required /></label>
        <label className="full">{t("New password")}<input name="next" type="password" autoComplete="new-password" minLength={10} required /></label>
        <p className="statfoot full">{t("The password needs at least 10 characters, with a capital letter, a small letter and a number")}</p>
        {error && <p className="error full" role="alert">{t(error)}</p>}
        <button className="btn primary full" disabled={busy}>{t("Change password")}</button>
      </form>
    </Modal>
  );
}
