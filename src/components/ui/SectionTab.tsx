export function SectionTab({ children, tone }: { children: string; tone: string }) {
  return <p className={`section-tab tone-${tone}`}>{children}</p>;
}
