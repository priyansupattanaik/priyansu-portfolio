export const navItems = [
  { href: "/work", id: "work", label: "Work" },
  { href: "/experience", id: "experience", label: "Experience" },
  { href: "/education", id: "education", label: "Education" },
  { href: "/certifications", id: "certifications", label: "Certifications" },
  { href: "/skills", id: "skills", label: "Skills" },
  { href: "/connect", id: "connect", label: "Connect" },
  { href: "/contact", id: "contact", label: "Contact" },
] as const;

export type SectionId = (typeof navItems)[number]["id"];

export const sectionIds: readonly SectionId[] = navItems.map((item) => item.id);

export function sectionIdFromPath(pathname: string): SectionId | "hero" | null {
  if (pathname === "/" || pathname === "") return "hero";
  const slug = pathname.replace(/^\/+|\/+$/g, "");
  const match = navItems.find((item) => item.id === slug);
  return match ? match.id : null;
}
