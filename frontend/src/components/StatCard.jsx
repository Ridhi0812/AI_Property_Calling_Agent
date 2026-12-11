export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  color = "purple",
}) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span className="stat-title">{title}</span>

        <div className={`stat-icon ${color}`}>
          {icon}
        </div>
      </div>

      <h2>{value}</h2>

      {subtitle && (
        <p className="stat-subtitle">{subtitle}</p>
      )}
    </div>
  );
}