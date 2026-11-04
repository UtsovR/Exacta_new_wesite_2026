import { redirect } from "next/navigation";
import {
  AdminShell,
  DashboardRecentSubmissions,
  DashboardSourceSummary,
  DashboardStatCard,
  DashboardStatusNotice
} from "@/components/admin";
import { getDashboardOverview } from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

export default async function AdminDashboardPage() {
  const overview = await getDashboardOverview();

  if (overview.status === "unauthenticated") {
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin/dashboard`);
  }

  return (
    <AdminShell
      activePath="/admin/dashboard"
      profile={overview.profile}
      status={overview.status}
    >
      <DashboardStatusNotice
        message={overview.message}
        status={overview.status}
      />
      <section className="admin-stat-grid" aria-label="Dashboard statistics">
        {overview.metrics.map((metric) => (
          <DashboardStatCard key={metric.id} metric={metric} />
        ))}
      </section>
      <div className="admin-dashboard-grid">
        <DashboardRecentSubmissions submissions={overview.recentSubmissions} />
        <DashboardSourceSummary sources={overview.sourceSummary} />
      </div>
    </AdminShell>
  );
}
