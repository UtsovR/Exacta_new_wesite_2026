export default function AdminEnquiriesLoading() {
  return (
    <main className="admin-state-page" id="main-content">
      <section className="admin-state-panel" data-admin-enquiries-loading>
        <p className="eyebrow">Admin Enquiries</p>
        <h1>Loading enquiries</h1>
        <p>Lead records, filters and detail tools are being prepared.</p>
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
