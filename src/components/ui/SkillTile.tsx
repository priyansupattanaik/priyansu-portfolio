import { skillLogos } from "@/lib/skillLogos";

export function SkillTile({ name, tone }: { name: string; tone: string }) {
  const mark = skillLogos[name];
  if (!mark) return null;
  return (
    <div className="skill-tile" data-tone={tone} data-name={name}>
      <svg
        className="logo"
        viewBox={name === "Scikit-learn" ? "1 4 22 13" : mark.viewBox}
        width="24"
        height="24"
        aria-hidden="true"
        focusable="false"
        dangerouslySetInnerHTML={{ __html: mark.body }}
      />
      <span className="skill-name">{name}</span>
    </div>
  );
}
