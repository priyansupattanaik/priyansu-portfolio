type Stat = { value: string; label: string };

export function Stats({ stats }: { stats: readonly Stat[] }) {
  if (!stats.length) return null;
  return (
    <div className="profile-stat stat-row" role="list">
      {stats.map((stat) => (
        <div key={stat.label} className="stat" role="listitem">
          <strong className="stat-bold">{stat.value}</strong>
          <span className="stat-label">{stat.label}</span>
        </div>
      ))}
    </div>
  );
}
