import type { AdminRole } from "@/lib/supabase";

export const ADMIN_ROLES = [
  "super_admin",
  "content_admin",
  "lead_manager"
] as const satisfies readonly AdminRole[];

export const ADMIN_ROLE_LABELS: Record<AdminRole, string> = {
  super_admin: "Super Admin",
  content_admin: "Content Admin",
  lead_manager: "Lead Manager"
};

export function isAdminRole(value: string | null | undefined): value is AdminRole {
  return ADMIN_ROLES.some((role) => role === value);
}

export function hasAdminRole(
  currentRole: AdminRole | null | undefined,
  allowedRoles: readonly AdminRole[]
): boolean {
  return Boolean(currentRole && allowedRoles.includes(currentRole));
}
