export default function AdminContentLoading() {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-content-loading>
        <p className="eyebrow">Admin Content</p>
        <h1>Loading content</h1>
        <p>Editable copy and SEO metadata tools are being prepared.</p>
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
