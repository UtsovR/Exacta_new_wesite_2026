import { redirect } from "next/navigation";
import { AdminLoginForm } from "@/components/admin";
import {
  ADMIN_DASHBOARD_PATH,
  ADMIN_LOGIN_PATH,
  isAdminRole
} from "@/features/authentication";
import { getCurrentAdminProfile } from "@/features/authentication/server";
import { ExactaLogo } from "@/components/public/ExactaLogo";

function getSafeNextPath(value: string | string[] | undefined) {
  const path = Array.isArray(value) ? value[0] : value;

  if (
    !path ||
    !path.startsWith("/admin/") ||
    path.startsWith("//") ||
    path === ADMIN_LOGIN_PATH
  ) {
    return ADMIN_DASHBOARD_PATH;
  }

  return path;
}

export default async function AdminLoginPage({
  searchParams
}: {
  searchParams: Promise<{ next?: string | string[] }>;
}) {
  const profile = await getCurrentAdminProfile().catch(() => null);

  if (profile?.is_active && isAdminRole(profile.role)) {
    redirect(ADMIN_DASHBOARD_PATH);
  }

  const nextPath = getSafeNextPath((await searchParams).next);

  return (
    <main className="admin-login-page">
      <section className="admin-login-brand" aria-label="Exacta Web Solution">
        <ExactaLogo className="admin-login-logo" priority />
        <div>
          <p className="eyebrow">Exacta Web Solution</p>
          <h1>Secure admin access</h1>
          <p>
            Manage enquiries, feedback, portfolio content and website settings
            through the protected Exacta workspace.
          </p>
        </div>
      </section>

      <section className="admin-login-panel" aria-labelledby="admin-login-title">
        <div className="admin-login-heading">
          <p className="eyebrow">Administrator portal</p>
          <h2 id="admin-login-title">Welcome back</h2>
          <p>Enter your authorised administrator credentials to continue.</p>
        </div>
        <AdminLoginForm nextPath={nextPath} />
        <p className="admin-login-help">
          Access is restricted to active Exacta administrator accounts.
        </p>
      </section>
    </main>
  );
}
