import Link from "next/link";
import type { ReactNode } from "react";
import {
  BarChart3,
  BriefcaseBusiness,
  FileText,
  Inbox,
  LayoutDashboard,
  MessageSquareText,
  Settings,
  ShieldCheck,
  Users
} from "lucide-react";
import type { AdminRole } from "@/lib/supabase";
import {
  ADMIN_ROLE_LABELS,
  canManageAdministrators,
  canManageContent,
  canManageLeads
} from "@/features/authentication";
import type { AuthenticatedAdmin } from "@/features/authentication/server";
import { cn } from "@/lib/utils";
import { ExactaLogo } from "@/components/public/ExactaLogo";

type AdminNavigationItem = {
  available?: boolean;
  href: string;
  icon: ReactNode;
  label: string;
  roles?: AdminRole[];
};

const navigationItems: AdminNavigationItem[] = [
  {
    href: "/admin/dashboard",
    icon: <LayoutDashboard />,
    label: "Dashboard"
  },
  {
    href: "/admin/enquiries",
    icon: <Inbox />,
    label: "Enquiries",
    roles: ["super_admin", "lead_manager"]
  },
  {
    href: "/admin/feedback",
    icon: <MessageSquareText />,
    label: "Feedback",
    roles: ["super_admin", "content_admin"]
  },
  {
    href: "/admin/portfolio",
    icon: <BriefcaseBusiness />,
    label: "Portfolio",
    roles: ["super_admin", "content_admin"]
  },
  {
    href: "/admin/team",
    icon: <Users />,
    label: "Team",
    roles: ["super_admin", "content_admin"]
  },
  {
    href: "/admin/content",
    icon: <FileText />,
    label: "Website Content",
    roles: ["super_admin", "content_admin"]
  },
  {
    href: "/admin/settings",
    icon: <Settings />,
    label: "Settings",
    roles: ["super_admin"]
  },
  {
    available: false,
    href: "/admin/users",
    icon: <ShieldCheck />,
    label: "Admin Users",
    roles: ["super_admin"]
  }
];

function canSeeItem(role: AdminRole | null | undefined, item: AdminNavigationItem) {
  if (!item.roles) {
    return true;
  }

  if (item.roles.includes("lead_manager") && canManageLeads(role)) {
    return true;
  }

  if (item.roles.includes("content_admin") && canManageContent(role)) {
    return true;
  }

  if (item.roles.includes("super_admin") && canManageAdministrators(role)) {
    return true;
  }

  return false;
}

export function AdminSidebar({
  activePath,
  profile
}: {
  activePath: string;
  profile: AuthenticatedAdmin | null;
}) {
  const role = profile?.role;

  return (
    <aside className="admin-sidebar" aria-label="Admin navigation">
      <div className="admin-sidebar__brand">
        <ExactaLogo priority />
        <small>Admin Console</small>
      </div>
      <nav className="admin-sidebar__nav">
        {navigationItems.map((item) => {
          const isVisible = canSeeItem(role, item);
          const isActive = activePath === item.href;

          if (!isVisible || item.available === false) {
            return (
              <span
                aria-disabled="true"
                className="admin-sidebar__link is-disabled"
                key={item.href}
                title={isVisible ? "Feature not available yet" : "Role permission required"}
              >
                <span aria-hidden="true">{item.icon}</span>
                <span>{item.label}</span>
              </span>
            );
          }

          return (
            <Link
              aria-current={isActive ? "page" : undefined}
              className={cn("admin-sidebar__link", isActive && "is-active")}
              href={item.href}
              key={item.href}
            >
              <span aria-hidden="true">{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="admin-sidebar__role" data-admin-role-visibility>
        <BarChart3 aria-hidden="true" />
        <span>
          {role
            ? `${ADMIN_ROLE_LABELS[role]} access`
            : "Role verification pending"}
        </span>
      </div>
    </aside>
  );
}
