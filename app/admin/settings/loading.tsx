export default function AdminSettingsLoading() {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-settings-loading>
        <p className="eyebrow">Admin Settings</p>
        <h1>Loading settings</h1>
        <p>Company settings and contact fields are being prepared.</p>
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
