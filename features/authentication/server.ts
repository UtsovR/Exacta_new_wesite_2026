import "server-only";

import type { AdminRole, Tables } from "@/lib/supabase";
import { createCookieServerSupabaseClient } from "@/lib/supabase";
import { hasAdminRole } from "./roles";

export type AuthenticatedAdmin = Tables<"profiles">;

export class AuthenticationRequiredError extends Error {
  constructor() {
    super("Authentication is required.");
    this.name = "AuthenticationRequiredError";
  }
}

export class AuthorizationRequiredError extends Error {
  constructor() {
    super("The active admin does not have permission for this action.");
    this.name = "AuthorizationRequiredError";
  }
}

export async function getCurrentAdminAccessToken(): Promise<string | null> {
  const supabase = await createCookieServerSupabaseClient();
  const { data, error } = await supabase.auth.getSession();
  return error ? null : (data.session?.access_token ?? null);
}

export async function getCurrentAdminProfile(): Promise<AuthenticatedAdmin | null> {
  const supabase = await createCookieServerSupabaseClient();
  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user) {
    return null;
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profileError) {
    throw profileError;
  }

  return profile;
}

export function assertActiveAdmin(
  profile: AuthenticatedAdmin | null
): AuthenticatedAdmin {
  if (!profile?.is_active) {
    throw new AuthenticationRequiredError();
  }

  return profile;
}

export async function requireActiveAdmin(): Promise<AuthenticatedAdmin> {
  return assertActiveAdmin(await getCurrentAdminProfile());
}

export function assertAdminRole(
  profile: AuthenticatedAdmin | null,
  allowedRoles: readonly AdminRole[]
): AuthenticatedAdmin {
  const activeProfile = assertActiveAdmin(profile);

  if (!hasAdminRole(activeProfile.role, allowedRoles)) {
    throw new AuthorizationRequiredError();
  }

  return activeProfile;
}

export async function requireAdminRole(
  allowedRoles: readonly AdminRole[]
): Promise<AuthenticatedAdmin> {
  return assertAdminRole(await getCurrentAdminProfile(), allowedRoles);
}
