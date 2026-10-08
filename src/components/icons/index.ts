import type { ComponentType } from "react";
import type { IconProps } from "./IconSvg";
import IconVisionGuard from "./IconVisionGuard";
import IconCareerCopilot from "./IconCareerCopilot";
import IconQuickDesk from "./IconQuickDesk";
import IconPromptLab from "./IconPromptLab";
import IconAegisNode from "./IconAegisNode";
import IconLLM from "./IconLLM";
import IconVision from "./IconVision";
import IconBackend from "./IconBackend";
import IconFrontend from "./IconFrontend";
import IconTools from "./IconTools";
import IconResumeScanner from "./IconResumeScanner";
import IconVitamin from "./IconVitamin";
import IconPeerDrop from "./IconPeerDrop";
import IconMeteor from "./IconMeteor";

export const projectIcons = {
  visionguard: IconVisionGuard,
  "career-copilot": IconCareerCopilot,
  quickdesk: IconQuickDesk,
  promptlab: IconPromptLab,
  aegisnode: IconAegisNode,
} as const satisfies Record<string, ComponentType<IconProps>>;

export const moreIcons = {
  "resume-scanner": IconResumeScanner,
  vitamin: IconVitamin,
  peerdrop: IconPeerDrop,
  meteordrift: IconMeteor,
} as const satisfies Record<string, ComponentType<IconProps>>;

export const skillIcons = {
  llm: IconLLM,
  vision: IconVision,
  backend: IconBackend,
  frontend: IconFrontend,
  tools: IconTools,
} as const satisfies Record<string, ComponentType<IconProps>>;
