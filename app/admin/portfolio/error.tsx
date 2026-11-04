"use client";

import { Button } from "@/components/ui";

export default function AdminPortfolioError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-portfolio-error>
        <p className="eyebrow">Admin Portfolio</p>
        <h1>Portfolio manager error</h1>
        <p>Portfolio content could not render. Retry after checking the active admin session and Supabase configuration.</p>
        <Button onClick={reset} type="button" variant="secondary">
          Retry
        </Button>
      </section>
    </main>
  );
}
