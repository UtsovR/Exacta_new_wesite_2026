import { redirect } from "next/navigation";
import {
  AdminShell,
  AdminStatusNotice,
  FeedbackDetailPanel,
  FeedbackFilters,
  FeedbackTable
} from "@/components/admin";
import {
  buildAdminFeedbackQueryString,
  getAdminFeedback,
  parseAdminFeedbackFilters,
  type DashboardStatus
} from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

type AdminFeedbackPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getShellStatus(status: string): DashboardStatus {
  if (status === "unauthorized") {
    return "error";
  }

  return status as DashboardStatus;
}

export default async function AdminFeedbackPage({
  searchParams
}: AdminFeedbackPageProps) {
  const filters = parseAdminFeedbackFilters(await searchParams);
  const result = await getAdminFeedback(filters);

  if (result.status === "unauthenticated") {
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin/feedback`);
  }

  const exportQuery = buildAdminFeedbackQueryString({
    ...filters,
    selected: undefined
  });
  const exportHref = exportQuery
    ? `/admin/feedback/export?${exportQuery}`
    : "/admin/feedback/export";

  return (
    <AdminShell
      activePath="/admin/feedback"
      profile={result.profile}
      status={getShellStatus(result.status)}
    >
      <AdminStatusNotice
        dataAttribute="feedback"
        message={result.message}
        status={result.status}
      />
      <FeedbackFilters
        exportHref={exportHref}
        filters={result.filters}
        serviceOptions={result.serviceOptions}
        statusOptions={result.statusOptions}
      />
      <div className="admin-feedback-layout">
        <FeedbackTable feedback={result.feedback} filters={result.filters} />
        <FeedbackDetailPanel
          feedback={result.selectedFeedback}
          statusOptions={result.statusOptions}
        />
      </div>
    </AdminShell>
  );
}
