"use client";

import { Button } from "@/components/ui";

export default function AdminFeedbackError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-feedback-error>
        <p className="eyebrow">Admin Feedback</p>
        <h1>Feedback manager error</h1>
        <p>
          The feedback manager could not render. Retry after checking the active
          admin session and Supabase configuration.
        </p>
        <Button onClick={reset} type="button" variant="secondary">
          Retry
        </Button>
      </section>
    </main>
  );
}
