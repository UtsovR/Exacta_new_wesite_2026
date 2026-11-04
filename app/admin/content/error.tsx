"use client";

import { Button } from "@/components/ui";

export default function AdminContentError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-content-error>
        <p className="eyebrow">Admin Content</p>
        <h1>Content manager error</h1>
        <p>Website content could not render. Retry after checking the active admin session and Supabase configuration.</p>
        <Button onClick={reset} type="button" variant="secondary">
          Retry
        </Button>
      </section>
    </main>
  );
}
