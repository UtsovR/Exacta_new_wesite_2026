"use client";

import { Button } from "@/components/ui";

export default function AdminDashboardError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-error>
        <p className="eyebrow">Admin Dashboard</p>
        <h1>Dashboard error</h1>
        <p>
          The dashboard could not render. Retry after checking the active admin
          session and Supabase configuration.
        </p>
        <Button onClick={reset} type="button" variant="secondary">
          Retry
        </Button>
      </section>
    </main>
  );
}
