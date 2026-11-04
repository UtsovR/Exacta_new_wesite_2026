"use client";

import { Button } from "@/components/ui";

export default function AdminEnquiriesError({
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-enquiries-error>
        <p className="eyebrow">Admin Enquiries</p>
        <h1>Enquiry manager error</h1>
        <p>
          The enquiry manager could not render. Retry after checking the active
          admin session and Supabase configuration.
        </p>
        <Button onClick={reset} type="button" variant="secondary">
          Retry
        </Button>
      </section>
    </main>
  );
}
