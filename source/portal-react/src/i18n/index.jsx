import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { languages, translate } from "./translate.js";

const KEY = "propintel.language";
const LanguageContext = createContext(null);
const stored = () => { try { return localStorage.getItem(KEY); } catch { return null; } };

export function LanguageProvider({ children }) {
  const [code, setCode] = useState(() => (Object.hasOwn(languages, stored() ?? "") ? stored() : "en"));
  useEffect(() => {
    document.documentElement.lang = code;
    try { localStorage.setItem(KEY, code); } catch { /* storage blocked: the choice lasts for this visit */ }
  }, [code]);
  const t = useCallback(text => translate(code, text), [code]);
  const value = useMemo(() => ({ code, setCode, t }), [code, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export const useLanguage = () => useContext(LanguageContext);
export const useT = () => useContext(LanguageContext).t;

export function LanguageSelect() {
  const { code, setCode } = useLanguage();
  return (
    <select className="language" aria-label="Language / மொழி" value={code} onChange={e => setCode(e.target.value)}>
      {Object.entries(languages).map(([key, { label }]) => <option key={key} value={key} lang={key}>{label}</option>)}
    </select>
  );
}
