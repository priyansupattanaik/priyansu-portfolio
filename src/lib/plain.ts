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
    `> ${profile.title} in ${profile.city}. ${profile.availability}.${profile.specialty ? ` ${profile.specialty}` : ""}`,
    "",
    `Email: ${profile.email}`,
    "",
    "## Links",
    "",
    `- [Portfolio](https://${profile.domain}/)`,
    `- [Resume PDF](https://${profile.domain}/Priyansu_Pattanaik_CV.pdf)`,
    `- [Markdown Version](https://${profile.domain}/markdown)`,
    "",
    "## Work",
    "",
  ];
  for (const project of projects) {
    lines.push(`### ${project.name}`, "", project.caption, "", `Stack: ${project.stack.join(", ")}`);
    if (project.repo) lines.push(`- [Repo](${project.repo})`);
    if (project.live) lines.push(`- [Live](${project.live})`);
    lines.push("");
  }
  lines.push(
    "## Experience",
    "",
    experience.org,
    experience.role,
    experience.dates,
    ...(experience.highlights ?? []).map((item) => `- ${item}`),
    "",
    "## Education",
    "",
  );
  for (const item of education) lines.push(`- ${item.school}, ${item.program}, ${item.dates}`);
  lines.push("", "## Certifications", "");
  for (const item of certifications) {
    lines.push(
      item.verifyUrl
        ? `- [${item.issuer} — ${item.title}](${item.verifyUrl}) (${item.date})`
        : `- ${item.issuer}, ${item.title}, ${item.date}`,
    );
  }
  lines.push("", "## Skills", "");
  for (const group of skillGroups) lines.push(`- ${group.title}: ${group.items.join(", ")}`);
  lines.push("", "## Connect", "");
  for (const item of socials) {
    if (item.href) lines.push(`- ${item.name}: ${item.href}`);
  }
  lines.push("");
  return lines.join("\n");
}
