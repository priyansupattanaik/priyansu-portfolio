export const SECTIONS = [
  { id: "top", label: "Profile" },
  { id: "about", label: "About" },
  { id: "github", label: "GitHub" },
  { id: "projects", label: "Projects" },
  { id: "stack", label: "Stack" },
  { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "certifications", label: "Certifications" },
  { id: "contact", label: "Contact" },
] as const;

export const SECTION_IDS = SECTIONS.map((section) => section.id);
