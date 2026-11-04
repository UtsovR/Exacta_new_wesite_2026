import { LogOut } from "lucide-react";
import { Button, StatusBadge } from "@/components/ui";
import { logoutAdmin } from "@/features/authentication/actions";
import { ADMIN_ROLE_LABELS } from "@/features/authentication";
import type { AuthenticatedAdmin } from "@/features/authentication/server";
import type { DashboardStatus } from "@/features/admin";

function getStatusLabel(status: DashboardStatus) {
  if (status === "ready") {
    return "Live data";
  }

  if (status === "configuration-required") {
    return "Configuration required";
  }

  if (status === "unauthenticated") {
    return "Session required";
  }

  return "Data error";
}

function getStatusTone(status: DashboardStatus) {
  if (status === "ready") {
    return "success";
  }

  if (status === "configuration-required") {
    return "warning";
  }

  return "danger";
}

export function AdminTopBar({
  profile,
  status
}: {
  profile: AuthenticatedAdmin | null;
  status: DashboardStatus;
}) {
  return (
    <header className="admin-topbar">
      <div>
        <p className="eyebrow">Admin Dashboard</p>
        <h1>Overview</h1>
      </div>
      <div className="admin-topbar__actions">
        <StatusBadge tone={getStatusTone(status)}>{getStatusLabel(status)}</StatusBadge>
        <div className="admin-topbar__profile">
          <strong>{profile?.full_name ?? "Admin session"}</strong>
          <span>
            {profile?.role ? ADMIN_ROLE_LABELS[profile.role] : "Profile pending"}
          </span>
        </div>
        <form action={logoutAdmin}>
          <Button leadingIcon={<LogOut />} size="sm" type="submit" variant="secondary">
            Log out
          </Button>
        </form>
      </div>
    </header>
  );
}
