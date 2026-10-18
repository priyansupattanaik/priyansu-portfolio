import { certifications } from '@/content/certifications';
import { education } from '@/content/education';
import { experience } from '@/content/experience';
import { projects } from '@/content/projects';
import { siteConfig } from '@/content/site';
import { skills } from '@/content/skills';

export const dynamic = 'force-static';

function bullet(lines: readonly string[]): string {
  return lines.map((line) => `- ${line}`).join('\n');
}

function buildLlmsText(): string {
  const experienceBlock = experience
    .map((item) =>
      [
        `## ${item.role} — ${item.company}`,
        `${item.period} · ${item.duration} · ${item.location}`,
        bullet(item.bullets),
        item.tech.join(', '),
      ].join('\n'),
    )
    .join('\n\n');

  const projectBlock = projects
    .map((project) =>
      [
        `## ${project.name}`,
        'status' in project ? project.status : '',
        project.subtitle,
        bullet(project.description),
        project.tech.join(', '),
        'live' in project.links ? project.links.live : '',
        'github' in project.links ? project.links.github : '',
      ]
        .filter((line) => line.length > 0)
        .join('\n'),
    )
    .join('\n\n');

  const skillBlock = skills.map((group) => `## ${group.label}\n${group.items.join(', ')}`).join('\n\n');

  const educationBlock = education
    .map((item) => `## ${item.degree}\n${item.institution}\n${item.period} · ${item.location}`)
    .join('\n\n');

  const certificationBlock = certifications
    .map((item) =>
      [item.name, item.issuer, item.date, 'url' in item ? item.url : ''].filter((line) => line.length > 0).join('\n'),
    )
    .join('\n\n');

  return [
    `# ${siteConfig.name}`,
    siteConfig.role,
    siteConfig.title,
    siteConfig.url,
    ...siteConfig.summary,
    siteConfig.email,
    siteConfig.links.github,
    siteConfig.links.linkedin,
    siteConfig.links.x,
    siteConfig.links.medium,
    siteConfig.links.wellfound,
    siteConfig.links.cv,
    '# Experience',
    experienceBlock,
    '# Projects',
    projectBlock,
    '# Skills',
    skillBlock,
    '# Education',
    educationBlock,
    '# Certifications',
    certificationBlock,
  ].join('\n\n');
}

export function GET(): Response {
  return new Response(buildLlmsText(), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  });
}
