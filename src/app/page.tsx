import { StripeSeparator } from '@/components/layout/stripe-separator';
import { CertificationsSection } from '@/features/certifications/certifications-section';
import { ContactSection } from '@/features/contact/contact-section';
import { EducationSection } from '@/features/education/education-section';
import { ExperienceSection } from '@/features/experience/experience-section';
import { ProfileHeader } from '@/features/profile/profile-header';
import { ProfileLinks } from '@/features/profile/profile-links';
import { ProjectsSection } from '@/features/projects/projects-section';
import { SkillsSection } from '@/features/skills/skills-section';
import { buildJsonLd, serializeJsonLd } from '@/lib/json-ld';

export default function HomePage() {
  const jsonLd = serializeJsonLd(buildJsonLd());

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd }} />
      <ProfileHeader />
      <StripeSeparator />
      <ProfileLinks />
      <StripeSeparator />
      <ExperienceSection />
      <StripeSeparator />
      <ProjectsSection />
      <StripeSeparator />
      <SkillsSection />
      <StripeSeparator />
      <EducationSection />
      <StripeSeparator />
      <CertificationsSection />
      <StripeSeparator />
      <ContactSection />
    </>
  );
}
