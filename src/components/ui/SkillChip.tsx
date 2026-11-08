export function SkillChip({ name, tone }: { name: string; tone: string }) {
  return (
    <div className="lift skill-chip" data-sh="4" data-r="8" data-tone={tone}>
      <span className="lift-s" data-shadow="" aria-hidden="true" />
      <span className="lift-f chip-label">{name}</span>
    </div>
  );
}
