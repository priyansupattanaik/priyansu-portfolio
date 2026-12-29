export function SkillChip({ name, tone }: { name: string; tone: string }) {
  return (
    <div className="skill-chip" data-tone={tone}>
      <span className="chip-label">{name}</span>
    </div>
  );
}
