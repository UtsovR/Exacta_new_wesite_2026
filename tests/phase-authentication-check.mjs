import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file) => readFile(path.join(root, file), "utf8");

const [packageJson, browserClient, serverClient, proxyClient, proxy, actions, loginPage, loginForm, styles] =
  await Promise.all([
    read("package.json"),
    read("lib/supabase/client.ts"),
    read("lib/supabase/server.ts"),
    read("lib/supabase/proxy.ts"),
    read("proxy.ts"),
    read("features/authentication/actions.ts"),
    read("app/admin/login/page.tsx"),
    read("components/admin/AdminLoginForm.tsx"),
    read("styles/admin.css")
  ]);

assert.match(packageJson, /"@supabase\/ssr": "0\.12\.3"/);
assert.match(browserClient, /createBrowserClient<Database>/);
assert.match(serverClient, /createServerClient<Database>/);
assert.match(serverClient, /cookieStore\.getAll\(\)/);
assert.match(proxyClient, /cookiesToSet\.forEach/);
assert.match(proxy, /await supabase\.auth\.getUser\(\)/);
assert.match(proxy, /\.from\("profiles"\)/);
assert.match(proxy, /profile\?\.is_active/);
assert.match(proxy, /isAdminRole\(profile\.role\)/);
assert.match(proxy, /await supabase\.auth\.signOut\(\)/);
assert.match(proxy, /pathname === ADMIN_LOGIN_PATH/);
assert.match(actions, /signInWithPassword/);
assert.match(actions, /await supabase\.auth\.getUser\(\)/);
assert.match(actions, /userData\.user\.id !== authData\.user\.id/);
assert.match(actions, /!profile\.is_active/);
assert.match(actions, /!isAdminRole\(profile\.role\)/);
assert.match(actions, /await supabase\.auth\.signOut\(\)/);
assert.doesNotMatch(actions, /SUPABASE_SERVICE_ROLE_KEY|createServiceRoleSupabaseClient/);
assert.match(loginPage, /redirect\(ADMIN_DASHBOARD_PATH\)/);
assert.match(loginForm, /name="email"/);
assert.match(loginForm, /name="password"/);
assert.match(loginForm, /Show password/);
assert.match(loginForm, /Signing in…/);
assert.match(loginForm, /aria-live="polite"/);
assert.match(styles, /\.admin-login-page/);
assert.match(styles, /@media \(min-width: 72rem\)/);
assert.match(styles, /prefers-reduced-motion/);

console.log("Authentication implementation checks passed.");
