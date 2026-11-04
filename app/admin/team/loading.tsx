export default function AdminTeamLoading() {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-team-loading>
        <p className="eyebrow">Admin Team</p>
        <h1>Loading team</h1>
        <p>Team records and profile controls are being prepared.</p>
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
