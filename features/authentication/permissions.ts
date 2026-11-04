import type { AdminRole, Tables } from "@/lib/supabase";
import { hasAdminRole } from "./roles";

export type AdminProfile = Tables<"profiles">;

export function isActiveAdmin(profile: Pick<AdminProfile, "is_active"> | null) {
  return Boolean(profile?.is_active);
}

export function canManageAdministrators(role: AdminRole | null | undefined) {
  return hasAdminRole(role, ["super_admin"]);
}

export function canManageContent(role: AdminRole | null | undefined) {
  return hasAdminRole(role, ["super_admin", "content_admin"]);
}

export function canManageLeads(role: AdminRole | null | undefined) {
  return hasAdminRole(role, ["super_admin", "lead_manager"]);
}

export function canReadAuditLogs(role: AdminRole | null | undefined) {
  return hasAdminRole(role, ["super_admin"]);
}
