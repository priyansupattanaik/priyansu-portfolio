import { createStudio } from "./studio.js";
import {
  buildAegisNode,
  buildCareerCopilot,
  buildPromptLab,
  buildStockwise,
  buildVisionGuard,
} from "./scenes.js";

const builders = {
  "career-copilot": buildCareerCopilot,
  "vision-guard-ai": buildVisionGuard,
  aegisnode: buildAegisNode,
  "prompt-lab": buildPromptLab,
  stockwise: buildStockwise,
};

const params = new URLSearchParams(window.location.search);
const slug = params.get("scene") || "career-copilot";
const builder = builders[slug] || buildCareerCopilot;

const studio = createStudio();
const step = builder(studio);

window.renderFrame = (frame, totalFrames) => {
  const t = (frame % totalFrames) / totalFrames;
  step(t);
  studio.composer.render();
};

// Render initial hero preview frame at t=0.25 if opened directly
window.renderFrame(90, 360);
window.__RENDERER_READY__ = true;
