export default function AdminFeedbackLoading() {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-feedback-loading>
        <p className="eyebrow">Admin Feedback</p>
        <h1>Loading feedback</h1>
        <p>Ratings, filters and moderation tools are being prepared.</p>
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
