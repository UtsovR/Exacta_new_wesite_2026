import type { DashboardMetric } from "@/features/admin";

export function DashboardStatCard({ metric }: { metric: DashboardMetric }) {
  return (
    <article className="admin-stat-card" data-admin-stat-card={metric.id}>
      <span>{metric.label}</span>
      <strong>{metric.value}</strong>
      <p>{metric.detail}</p>
    </article>
  );
}
