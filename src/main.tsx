import { createRoot } from "react-dom/client";
import App from "./App.tsx";
import "@fontsource-variable/inter-tight";
import "@fontsource-variable/hanken-grotesk";
import "@fontsource-variable/geist-mono";
import "./index.css";
import { registerSW } from "virtual:pwa-register";

registerSW({
  immediate: true,
});

createRoot(document.getElementById("root")!).render(
  <App />
);
