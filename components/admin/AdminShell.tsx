import type { ReactNode } from "react";
import type { DashboardStatus } from "@/features/admin";
import type { AuthenticatedAdmin } from "@/features/authentication/server";
import { AdminSidebar } from "./AdminSidebar";
import { AdminTopBar } from "./AdminTopBar";

export type AdminShellProps = {
  activePath: string;
  children: ReactNode;
  profile: AuthenticatedAdmin | null;
  status: DashboardStatus;
};

export function AdminShell({
  activePath,
  children,
  profile,
  status
}: AdminShellProps) {
  return (
    <div className="admin-shell">
      <AdminSidebar activePath={activePath} profile={profile} />
      <div className="admin-shell__main">
        <AdminTopBar profile={profile} status={status} />
        <main className="admin-content" id="main-content">
          {children}
        </main>
      </div>
    </div>
  );
}
