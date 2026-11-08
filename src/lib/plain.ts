import { certifications } from "@/content/certifications";
import { education } from "@/content/education";
import { experience } from "@/content/experience";
import { profile } from "@/content/profile";
import { projects } from "@/content/projects";
import { skillGroups } from "@/content/skills";
import { socials } from "@/content/socials";

export function plainPage() {
  const lines = [
    `# ${profile.name}`,
    "",
    profile.title,
    "",
    profile.availability,
    "",
    `Email: ${profile.email}`,
    "",
    `Location: ${profile.city}`,
    "",
    "## Work",
    "",
  ];
  for (const project of projects) {
    lines.push(`### ${project.name}`, "", project.caption);
    if (project.repo) lines.push(`Repo: ${project.repo}`);
    if (project.live) lines.push(`Live: ${project.live}`);
    lines.push("");
  }
  lines.push(
    "## Experience",
    "",
    experience.org,
    experience.role,
    experience.dates,
    "Completed",
    "",
    "## Education",
    "",
  );
  for (const item of education) lines.push(`- ${item.school}, ${item.program}, ${item.dates}`);
  lines.push("", "## Certifications", "");
  for (const item of certifications) lines.push(`- ${item.issuer}, ${item.title}, ${item.date}`);
  lines.push("", "## Skills", "");
  for (const group of skillGroups) lines.push(`- ${group.title}: ${group.items.join(", ")}`);
  lines.push("", "## Connect", "");
  for (const item of socials) {
    if (item.href) lines.push(`- ${item.name}: ${item.href}`);
  }
  lines.push("");
  return lines.join("\n");
}
