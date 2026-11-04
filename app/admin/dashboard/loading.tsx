export default function AdminDashboardLoading() {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-loading>
        <p className="eyebrow">Admin Dashboard</p>
        <h1>Loading overview</h1>
        <p>Dashboard metrics and recent submissions are being prepared.</p>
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
