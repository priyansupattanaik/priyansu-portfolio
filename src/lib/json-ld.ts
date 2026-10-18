import { certifications } from '@/content/certifications';
import { education } from '@/content/education';
import { siteConfig } from '@/content/site';
import { skills } from '@/content/skills';

type JsonLd = Record<string, unknown>;

/** ProfilePage JSON-LD built only from src/content. */
export function buildJsonLd(): JsonLd {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    mainEntity: {
      '@type': 'Person',
      name: siteConfig.name,
      jobTitle: siteConfig.role,
      url: siteConfig.url,
      email: `mailto:${siteConfig.email}`,
      sameAs: [
        siteConfig.links.github,
        siteConfig.links.linkedin,
        siteConfig.links.x,
        siteConfig.links.medium,
        siteConfig.links.wellfound,
      ],
      alumniOf: education.map((item) => ({
        '@type': 'EducationalOrganization',
        name: item.institution,
      })),
      knowsAbout: skills.flatMap((group) => [...group.items]),
      hasCredential: certifications.map((item) => {
        const credential: JsonLd = {
          '@type': 'EducationalOccupationalCredential',
          name: item.name,
        };
        if ('url' in item) credential.url = item.url;
        return credential;
      }),
    },
  };
}

/** Serialize JSON-LD and escape "<" so the payload cannot break out of the script tag. */
export function serializeJsonLd(data: JsonLd): string {
  return JSON.stringify(data).replace(/</g, '\\u003c');
}
