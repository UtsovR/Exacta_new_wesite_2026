import { redirect } from "next/navigation";
import {
  AdminShell,
  AdminStatusNotice,
  TeamAdminManager
} from "@/components/admin";
import {
  getAdminTeam,
  parseAdminSelectedId,
  type DashboardStatus
} from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

type AdminTeamPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getShellStatus(status: string): DashboardStatus {
  if (status === "unauthorized") {
    return "error";
  }

  return status as DashboardStatus;
}

export default async function AdminTeamPage({ searchParams }: AdminTeamPageProps) {
  const selectedId = parseAdminSelectedId(await searchParams);
  const result = await getAdminTeam(selectedId);

  if (result.status === "unauthenticated") {
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin/team`);
  }

  return (
    <AdminShell
      activePath="/admin/team"
      profile={result.profile}
      status={getShellStatus(result.status)}
    >
      <AdminStatusNotice
        dataAttribute="team"
        message={result.message}
        status={result.status}
      />
      {result.status === "ready" ? (
        <TeamAdminManager
          members={result.members}
          selectedMember={result.selectedMember}
        />
      ) : null}
    </AdminShell>
  );
}
