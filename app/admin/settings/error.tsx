"use client";

import { Button } from "@/components/ui";

export default function AdminSettingsError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-settings-error>
        <p className="eyebrow">Admin Settings</p>
        <h1>Settings manager error</h1>
        <p>Company settings could not render. Retry after checking the active admin session and Supabase configuration.</p>
        <Button onClick={reset} type="button" variant="secondary">
          Retry
        </Button>
      </section>
    </main>
  );
}
