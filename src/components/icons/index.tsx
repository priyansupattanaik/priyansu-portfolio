import React from "react";
import { 
  Wrench, 
  Database, 
  Terminal, 
  Cloud, 
  Sparkles, 
  Layers, 
  FileCode2, 
  Mail 
} from "lucide-react";
import {
  IconGitHub,
  IconLinkedIn,
  IconPython,
  IconTypeScript,
  IconJavaScript,
  IconNextJs,
  IconReact,
  IconFastAPI,
  IconDocker,
  IconGit,
  IconFigma,
  IconTailwind,
} from "./brand-icons";

export {
  IconGitHub,
  IconLinkedIn,
  IconPython,
  IconTypeScript,
  IconJavaScript,
  IconNextJs,
  IconReact,
  IconFastAPI,
  IconDocker,
  IconGit,
  IconFigma,
  IconTailwind,
};

export function getToolIcon(iconName: string, className: string = "h-4 w-4"): React.ReactNode {
  switch (iconName.toLowerCase()) {
    case "python":
      return <IconPython className={className} />;
    case "typescript":
      return <IconTypeScript className={className} />;
    case "javascript":
      return <IconJavaScript className={className} />;
    case "sql":
      return <Database className={className} />;
    case "nextjs":
    case "next.js":
      return <IconNextJs className={className} />;
    case "react":
      return <IconReact className={className} />;
    case "fastapi":
      return <IconFastAPI className={className} />;
    case "nodejs":
    case "node.js":
      return <FileCode2 className={className} />;
    case "docker":
      return <IconDocker className={className} />;
    case "aws":
      return <Cloud className={className} />;
    case "git":
      return <IconGit className={className} />;
    case "linux":
      return <Terminal className={className} />;
    case "tailwind":
    case "tailwind css":
      return <IconTailwind className={className} />;
    case "figma":
      return <IconFigma className={className} />;
    case "motion":
      return <Sparkles className={className} />;
    case "designsystems":
    case "design systems":
      return <Layers className={className} />;
    case "github":
      return <IconGitHub className={className} />;
    case "linkedin":
      return <IconLinkedIn className={className} />;
    case "email":
      return <Mail className={className} />;
    default:
      return <Wrench className={className} />;
  }
}
