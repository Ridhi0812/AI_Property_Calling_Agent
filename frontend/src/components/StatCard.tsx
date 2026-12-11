
import type { ReactNode } from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon: ReactNode;
  color?: string;
}

export default function StatCard({
  title,
  value,
  subtitle,
  icon,
  color = "purple",
}: StatCardProps) {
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
