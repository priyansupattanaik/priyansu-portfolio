import { certifications } from "@/content/certifications";
import { education } from "@/content/education";
import { profile } from "@/content/profile";
import { skillGroups } from "@/content/skills";
import { socials } from "@/content/socials";

export const siteTitle = `${profile.name} | ${profile.title}`;

export const siteDescription =
  "Priyansu Pattanaik, AI Engineer in Bhubaneswar. Open to AI/ML engineer roles. Skills include Python, TypeScript, LLMs, RAG, React, and Next.js.";

const origin = `https://${profile.domain}`;

export function structuredData() {
  const knowsAbout = skillGroups.flatMap((group) => [...group.items]);
  const sameAs = socials.flatMap((item) => (item.href?.startsWith("http") ? [item.href] : []));
  const alumniOf = education.map((item) => ({
    "@type": "EducationalOrganization",
    name: item.school,
  }));
  const hasCredential = certifications.map((cert) => ({
    "@type": "EducationalOccupationalCredential",
    name: cert.title,
    credentialCategory: "certificate",
    recognizedBy: {
      "@type": "Organization",
      name: cert.issuer,
    },
    ...(cert.verifyUrl ? { url: cert.verifyUrl } : {}),
  }));
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${origin}/#person`,
        name: profile.name,
        jobTitle: profile.title,
        email: `mailto:${profile.email}`,
        url: `${origin}/`,
        image: `${origin}${profile.image}`,
        homeLocation: { "@type": "Place", name: profile.city },
        sameAs,
        knowsAbout,
        alumniOf,
        hasCredential,
      },
      {
        "@type": "WebSite",
        "@id": `${origin}/#website`,
        url: `${origin}/`,
        name: profile.name,
        description: siteDescription,
        publisher: { "@id": `${origin}/#person` },
      },
      {
        "@type": "ProfilePage",
        "@id": `${origin}/#profile`,
        url: `${origin}/`,
        name: siteTitle,
        mainEntity: { "@id": `${origin}/#person` },
      },
    ],
  };
}
