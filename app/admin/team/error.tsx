"use client";

import { Button } from "@/components/ui";

export default function AdminTeamError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-team-error>
        <p className="eyebrow">Admin Team</p>
        <h1>Team manager error</h1>
        <p>Team content could not render. Retry after checking the active admin session and Supabase configuration.</p>
        <Button onClick={reset} type="button" variant="secondary">
          Retry
        </Button>
      </section>
    </main>
  );
}
