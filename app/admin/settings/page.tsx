import { redirect } from "next/navigation";
import {
  AdminShell,
  AdminStatusNotice,
  SiteSettingsAdminManager
} from "@/components/admin";
import { getAdminSiteSettings, type DashboardStatus } from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

function getShellStatus(status: string): DashboardStatus {
  if (status === "unauthorized") {
    return "error";
  }

  return status as DashboardStatus;
}

export default async function AdminSettingsPage() {
  const result = await getAdminSiteSettings();

  if (result.status === "unauthenticated") {
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin/settings`);
  }

  return (
    <AdminShell
      activePath="/admin/settings"
      profile={result.profile}
      status={getShellStatus(result.status)}
    >
      <AdminStatusNotice
        dataAttribute="settings"
        message={result.message}
        status={result.status}
      />
      {result.status === "ready" ? (
        <SiteSettingsAdminManager settings={result.settings} />
      ) : null}
    </AdminShell>
  );
}
