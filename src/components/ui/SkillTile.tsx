import { skillLogos } from "@/lib/skillLogos";

export function SkillTile({ name, tone }: { name: string; tone: string }) {
  const mark = skillLogos[name];
  if (!mark) return null;
  return (
    <div className="lift skill-tile" data-sh="4" data-r="8" data-tone={tone}>
      <span className="lift-s" data-shadow="" aria-hidden="true" />
      <span className="lift-f skill-face">
        <svg className="logo" viewBox={mark.viewBox} aria-hidden="true" dangerouslySetInnerHTML={{ __html: mark.body }} />
        <span className="skill-name">{name}</span>
      </span>
    </div>
  );
}
