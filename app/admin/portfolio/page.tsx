import { redirect } from "next/navigation";
import {
  AdminShell,
  AdminStatusNotice,
  PortfolioAdminManager
} from "@/components/admin";
import {
  getAdminPortfolio,
  parseAdminSelectedId,
  type DashboardStatus
} from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

type AdminPortfolioPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getShellStatus(status: string): DashboardStatus {
  if (status === "unauthorized") {
    return "error";
  }

  return status as DashboardStatus;
}

export default async function AdminPortfolioPage({
  searchParams
}: AdminPortfolioPageProps) {
  const selectedId = parseAdminSelectedId(await searchParams);
  const result = await getAdminPortfolio(selectedId);

  if (result.status === "unauthenticated") {
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin/portfolio`);
  }

  return (
    <AdminShell
      activePath="/admin/portfolio"
      profile={result.profile}
      status={getShellStatus(result.status)}
    >
      <AdminStatusNotice
        dataAttribute="portfolio"
        message={result.message}
        status={result.status}
      />
      {result.status === "ready" ? (
        <PortfolioAdminManager
          projects={result.projects}
          selectedProject={result.selectedProject}
          serviceOptions={result.serviceOptions}
        />
      ) : null}
    </AdminShell>
  );
}
