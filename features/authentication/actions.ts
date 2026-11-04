"use server";

import { redirect } from "next/navigation";
import { createCookieServerSupabaseClient } from "@/lib/supabase";
import { ADMIN_DASHBOARD_PATH, ADMIN_LOGIN_PATH } from "./constants";
import { isAdminRole } from "./roles";

export type AdminLoginState = {
  error: string | null;
};

function getSafeAdminDestination(value: FormDataEntryValue | null) {
  if (typeof value !== "string" || !value.startsWith("/admin/")) {
    return ADMIN_DASHBOARD_PATH;
  }

  if (value.startsWith("//") || value === ADMIN_LOGIN_PATH) {
    return ADMIN_DASHBOARD_PATH;
  }

  return value;
}

export async function loginAdmin(
  _previousState: AdminLoginState,
  formData: FormData
): Promise<AdminLoginState> {
  const email = formData.get("email");
  const password = formData.get("password");

  if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
    return { error: "Email and password are required." };
  }

  const supabase = await createCookieServerSupabaseClient();
  const { data: authData, error: authError } = await supabase.auth.signInWithPassword({
    email: email.trim(),
    password
  });

  if (authError || !authData.user) {
    return { error: "The email or password is incorrect." };
  }

  const { data: userData, error: userError } = await supabase.auth.getUser();

  if (userError || !userData.user || userData.user.id !== authData.user.id) {
    await supabase.auth.signOut();
    return { error: "This account is not authorised for admin access." };
  }

  const { data: profile, error: profileError } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profileError || !profile || !profile.is_active || !isAdminRole(profile.role)) {
    await supabase.auth.signOut();
    return { error: "This account is not authorised for admin access." };
  }

  redirect(getSafeAdminDestination(formData.get("next")));
}

export async function logoutAdmin() {
  const supabase = await createCookieServerSupabaseClient();
  await supabase.auth.signOut();

  redirect(ADMIN_LOGIN_PATH);
}
