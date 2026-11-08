type Stat = { value: string; label: string };

export function Stats({ stats }: { stats: readonly Stat[] }) {
  if (!stats.length) return null;
  return (
    <p className="profile-stat stat-row">
      {stats.map((stat) => (
        <span key={stat.label} className="stat">
          <strong className="stat-bold">{stat.value}</strong>{" "}
          <span className="stat-label">{stat.label}</span>
        </span>
      ))}
    </p>
  );
}
