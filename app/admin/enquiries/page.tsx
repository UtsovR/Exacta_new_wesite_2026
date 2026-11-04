import { redirect } from "next/navigation";
import {
  AdminShell,
  AdminStatusNotice,
  EnquiriesTable,
  EnquiryDetailPanel,
  EnquiryFilters
} from "@/components/admin";
import {
  buildAdminEnquiryQueryString,
  getAdminEnquiries,
  parseAdminEnquiryFilters,
  type DashboardStatus
} from "@/features/admin";
import { ADMIN_LOGIN_PATH } from "@/features/authentication";

type AdminEnquiriesPageProps = {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

function getShellStatus(status: ReturnType<typeof parseAdminEnquiryFilters> extends never ? never : string): DashboardStatus {
  if (status === "unauthorized") {
    return "error";
  }

  return status as DashboardStatus;
}

export default async function AdminEnquiriesPage({
  searchParams
}: AdminEnquiriesPageProps) {
  const filters = parseAdminEnquiryFilters(await searchParams);
  const result = await getAdminEnquiries(filters);

  if (result.status === "unauthenticated") {
    redirect(`${ADMIN_LOGIN_PATH}?next=/admin/enquiries`);
  }

  const exportQuery = buildAdminEnquiryQueryString({
    ...filters,
    selected: undefined
  });
  const exportHref = exportQuery
    ? `/admin/enquiries/export?${exportQuery}`
    : "/admin/enquiries/export";

  return (
    <AdminShell
      activePath="/admin/enquiries"
      profile={result.profile}
      status={getShellStatus(result.status)}
    >
      <AdminStatusNotice
        dataAttribute="enquiries"
        message={result.message}
        status={result.status}
      />
      <EnquiryFilters
        exportHref={exportHref}
        filters={result.filters}
        serviceOptions={result.serviceOptions}
        statusOptions={result.statusOptions}
      />
      <div className="admin-enquiry-layout">
        <EnquiriesTable enquiries={result.enquiries} filters={result.filters} />
        <EnquiryDetailPanel
          enquiry={result.selectedEnquiry}
          notes={result.notes}
          statusOptions={result.statusOptions}
        />
      </div>
    </AdminShell>
  );
}
