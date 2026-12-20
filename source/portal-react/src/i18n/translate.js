import ta from "./ta.js";

// To add a language: create a file shaped like ta.js and list it here.
export const languages = { en: { label: "English" }, ta: { label: "தமிழ்", ...ta } };

// The English text is the key. Anything without a translation is shown in English.
export function translate(code, text) {
  const language = languages[code];
  if (!language?.entries || typeof text !== "string") return text;
  const t = value => translate(code, value);
  if (language.entries.has(text)) return language.entries.get(text);

  // Keep the symbols around button labels: "＋ Register property", "View all →".
  const wrapped = text.match(/^([＋↓⌕✓]\s+)(.+)$|^(.+?)(\s+→)$/);
  if (wrapped) return wrapped[1] ? wrapped[1] + t(wrapped[2]) : t(wrapped[3]) + wrapped[4];

  for (const separator of [" · ", " – "]) {
    if (text.includes(separator)) return text.split(separator).map(t).join(separator);
  }
  for (const [pattern, build] of language.patterns) {
    const match = text.match(pattern);
    if (match) return build(match, t);
  }
  return text;
}
