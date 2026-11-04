"use client";

export default function ErrorPage({
  error,
  reset
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="site-shell">
      <section className="foundation-panel" aria-labelledby="error-title">
        <p className="eyebrow">Error</p>
        <h1 id="error-title">Something went wrong</h1>
        <p>{error.message || "The application could not complete this request."}</p>
        <button type="button" onClick={reset}>
          Try again
        </button>
      </section>
    </main>
  );
}
