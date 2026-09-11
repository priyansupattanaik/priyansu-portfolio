import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "./index.css";
import { registerSW } from "virtual:pwa-register";

// PWA Service Worker Registration
// This handles the offline caching and updates
registerSW({
  immediate: true, // Register immediately to start caching assets ASAP
  onNeedRefresh() {
    // When a new version is deployed, we can notify the user here.
    // For this portfolio, we'll log it, but the 'autoUpdate' config
    // in vite.config.ts will handle the actual update seamlessly.
    console.log("PWA: New content available, updating...");
  },
  onOfflineReady() {
    console.log("PWA: App is ready for offline use.");
  },
});

import { ThemeProvider } from "./components/theme-provider";
import { initInviteGate } from "./lib/identity";

// Netlify Identity invite links land on the site root with a token hash.
// The gate loads the widget on demand only in that case, then hands off to /admin/.
initInviteGate();

createRoot(document.getElementById("root")!).render(
  <ThemeProvider defaultTheme="dark" storageKey="vite-ui-theme">
    <App />
  </ThemeProvider>
);
