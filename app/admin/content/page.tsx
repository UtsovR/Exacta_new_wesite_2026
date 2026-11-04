import { redirect } from "next/navigation";
import {
  AdminShell,
  AdminStatusNotice,
  SiteContentAdminManager
} from "@/components/admin";
import {
  getAdminSiteContent,
  parseAdminSelectedId,
  type DashboardStatus
} from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

type AdminContentPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getShellStatus(status: string): DashboardStatus {
  if (status === "unauthorized") {
    return "error";
  }

  return status as DashboardStatus;
}

export default async function AdminContentPage({
  searchParams
}: AdminContentPageProps) {
  const selectedId = parseAdminSelectedId(await searchParams);
  const result = await getAdminSiteContent(selectedId);

  if (result.status === "unauthenticated") {
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin/content`);
  }

  return (
    <AdminShell
      activePath="/admin/content"
      profile={result.profile}
      status={getShellStatus(result.status)}
    >
      <AdminStatusNotice
        dataAttribute="content"
        message={result.message}
        status={result.status}
      />
      {result.status === "ready" ? (
        <SiteContentAdminManager
          entries={result.entries}
          selectedEntry={result.selectedEntry}
        />
      ) : null}
    </AdminShell>
  );
}
