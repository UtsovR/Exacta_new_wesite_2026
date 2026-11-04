import Link from "next/link";

export default function NotFound() {
  return (
    <main className="site-shell not-found-page" id="main-content">
      <section className="foundation-panel" aria-labelledby="not-found-title">
        <p className="eyebrow">404</p>
        <h1 id="not-found-title">Page not found</h1>
        <p>
          The requested page is not available. Use the homepage to return to
          Exacta Web Solution&apos;s public website.
        </p>
        <Link href="/" prefetch={false}>Return home</Link>
      </section>
    </main>
  );
}
