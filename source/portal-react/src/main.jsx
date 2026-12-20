import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter, HashRouter } from "react-router-dom";
import App from "./App.jsx";
import { LanguageProvider } from "./i18n/index.jsx";
import "./styles.css";
import "./app-extra.css";

// A files-only host cannot answer /properties and the like, so that build keeps the page after "#".
const staticBuild = import.meta.env.MODE === "static";
const Router = staticBuild ? HashRouter : BrowserRouter;
const routerProps = staticBuild ? {} : { basename: import.meta.env.BASE_URL.replace(/\/$/, "") || "/" };

// A tab opened before the site was updated asks for files that are gone: load the new version, but do not keep retrying.
window.addEventListener("vite:preloadError", event => {
  const last = Number(sessionStorage.getItem("reloadedAt") || 0);
  if (Date.now() - last < 60000) return;
  event.preventDefault();
  sessionStorage.setItem("reloadedAt", String(Date.now()));
  window.location.reload();
});

createRoot(document.getElementById("root")).render(
  <StrictMode><LanguageProvider><Router {...routerProps}><App /></Router></LanguageProvider></StrictMode>
);
