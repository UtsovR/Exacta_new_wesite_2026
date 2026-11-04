export default function AdminPortfolioLoading() {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-portfolio-loading>
        <p className="eyebrow">Admin Portfolio</p>
        <h1>Loading portfolio</h1>
        <p>Case-study records and media metadata tools are being prepared.</p>
        <div className="admin-loading-grid" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
      </section>
    </main>
  );
}
