export const navItems = [
  { href: "/work", id: "work", label: "Work" },
  { href: "/experience", id: "experience", label: "Experience" },
  { href: "/credentials", id: "credentials", label: "Credentials" },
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
