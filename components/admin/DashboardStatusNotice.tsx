import { AlertTriangle, CheckCircle2 } from "lucide-react";
import type { DashboardStatus } from "@/features/admin";

export function DashboardStatusNotice({
  message,
  status
}: {
  message?: string;
  status: DashboardStatus;
}) {
  if (status === "ready" && !message) {
    return null;
  }

  const isReady = status === "ready";

  return (
    <section
      className="admin-status-notice"
      data-admin-dashboard-state={status}
      role={isReady ? "status" : "alert"}
    >
      {isReady ? <CheckCircle2 aria-hidden="true" /> : <AlertTriangle aria-hidden="true" />}
      <div>
        <h2>
          {status === "configuration-required"
            ? "Configuration required"
            : status === "error"
              ? "Dashboard data unavailable"
              : status === "unauthenticated"
                ? "Admin session required"
                : "Dashboard ready"}
        </h2>
        <p>{message ?? "Dashboard overview is ready."}</p>
      </div>
    </section>
  );
}
