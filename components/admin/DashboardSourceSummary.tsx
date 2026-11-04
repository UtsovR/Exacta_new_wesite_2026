import type { SourceSummaryItem } from "@/features/admin";

export function DashboardSourceSummary({
  sources
}: {
  sources: SourceSummaryItem[];
}) {
  return (
    <section className="admin-panel" aria-labelledby="source-summary-title">
      <div className="admin-panel__header">
        <h2 id="source-summary-title">Enquiry source summary</h2>
        <p>Top captured source pages or UTM sources from enquiry submissions.</p>
      </div>
      {sources.length > 0 ? (
        <ol className="admin-source-list">
          {sources.map((source) => (
            <li key={source.label}>
              <span>{source.label}</span>
              <strong>{source.count}</strong>
            </li>
          ))}
        </ol>
      ) : (
        <div className="admin-empty-state" data-admin-source-empty>
          <p>Source summary will appear after live enquiry data is available.</p>
        </div>
      )}
    </section>
  );
}
