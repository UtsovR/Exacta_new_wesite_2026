import { NextResponse, type NextRequest } from "next/server";
import {
  ADMIN_DASHBOARD_PATH,
  ADMIN_LOGIN_PATH
} from "@/features/authentication/constants";
import { isAdminRole } from "@/features/authentication/roles";
import {
  copySupabaseCookies,
  createProxySupabaseClient,
  hasProxySupabaseConfig
} from "@/lib/supabase/proxy";

function redirectWithCookies(request: NextRequest, path: string, response: NextResponse) {
  return copySupabaseCookies(
    response,
    NextResponse.redirect(new URL(path, request.url))
  );
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isLogin = pathname === ADMIN_LOGIN_PATH;

  if (!hasProxySupabaseConfig()) {
    if (isLogin) return NextResponse.next();

    const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);
    if (pathname !== "/admin") loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  const { getResponse, supabase } = createProxySupabaseClient(request);
  const { data: userData, error: userError } = await supabase.auth.getUser();
  let authorised = false;

  if (!userError && userData.user) {
    const { data: profile, error: profileError } = await supabase
      .from("profiles")
      .select("role,is_active")
      .eq("id", userData.user.id)
      .maybeSingle();

    authorised = Boolean(
      !profileError && profile?.is_active && isAdminRole(profile.role)
    );

    if (!authorised) {
      await supabase.auth.signOut();
    }
  }

  const response = getResponse();

  if (isLogin) {
    return authorised
      ? redirectWithCookies(request, ADMIN_DASHBOARD_PATH, response)
      : response;
  }

  if (!authorised) {
    const loginUrl = new URL(ADMIN_LOGIN_PATH, request.url);

    if (pathname !== "/admin") {
      loginUrl.searchParams.set("next", pathname);
    }

    return copySupabaseCookies(response, NextResponse.redirect(loginUrl));
  }

  if (pathname === "/admin") {
    return redirectWithCookies(request, ADMIN_DASHBOARD_PATH, response);
  }

  return response;
}

export const config = {
  matcher: ["/admin/:path*"]
};
