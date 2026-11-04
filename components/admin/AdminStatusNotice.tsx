import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { AdminEnquiryManagerStatus, DashboardStatus } from "@/features/admin";

type AdminNoticeStatus = DashboardStatus | AdminEnquiryManagerStatus;

function getTitle(status: AdminNoticeStatus) {
  if (status === "configuration-required") {
    return "Configuration required";
  }

  if (status === "unauthenticated") {
    return "Admin session required";
  }

  if (status === "unauthorized") {
    return "Permission required";
  }

  if (status === "error") {
    return "Data unavailable";
  }

  return "Ready";
}

export function AdminStatusNotice({
  dataAttribute,
  message,
  status
}: {
  dataAttribute: string;
  message?: string;
  status: AdminNoticeStatus;
}) {
  if (status === "ready" && !message) {
    return null;
  }

  const isReady = status === "ready";

  return (
    <section
      className="admin-status-notice"
      data-admin-state={dataAttribute}
      data-admin-state-value={status}
      role={isReady ? "status" : "alert"}
    >
      {isReady ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
      <div>
        <h2>{getTitle(status)}</h2>
        <p>{message ?? "This admin module is ready."}</p>
      </div>
    </section>
  );
}
