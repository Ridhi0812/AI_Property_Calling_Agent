export default function StatusBadge({ status }) {
  const value = (status || "unknown")
    .toLowerCase()
    .replace(/_/g, " ");

  let className = "badge-neutral";

  if (
    ["interested", "qualified", "consented", "completed", "running"].includes(value)
  ) {
    className = "badge-success";
  } else if (
    ["not interested", "do not call", "unreachable", "failed"].includes(value)
  ) {
    className = "badge-danger";
  } else if (
    ["callback", "warm", "paused", "simulated"].includes(value)
  ) {
    className = "badge-warning";
  } else if (value === "hot") {
    className = "badge-hot";
  } else if (value === "cold") {
    className = "badge-cold";
  }

  return (
    <span className={`status-badge ${className}`}>
      <span className="status-dot" />
      {value}
    </span>
  );
}