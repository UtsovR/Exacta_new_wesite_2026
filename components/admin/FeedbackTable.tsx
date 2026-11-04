import Link from "next/link";
import { StarRating, StatusBadge, TableShell } from "@/components/ui";
import {
  buildAdminFeedbackQueryString,
  getFeedbackStatusOption,
  type AdminFeedbackFilters,
  type AdminFeedbackListItem
} from "@/features/admin";

function getSelectedHref(filters: AdminFeedbackFilters, selected: string) {
  const query = buildAdminFeedbackQueryString({
    ...filters,
    selected
  });

  return query ? `/admin/feedback?${query}` : "/admin/feedback";
}

export function FeedbackTable({
  feedback,
  filters
}: {
  feedback: AdminFeedbackListItem[];
  filters: AdminFeedbackFilters;
}) {
  if (feedback.length === 0) {
    return (
      <div className="admin-empty-state" data-admin-feedback-empty>
        <h2>Feedback</h2>
        <p>Matching feedback submissions will appear here after Supabase data is available.</p>
      </div>
    );
  }

  return (
    <section className="admin-panel" aria-labelledby="feedback-list-title">
      <div className="admin-panel__header">
        <h2 id="feedback-list-title">Feedback</h2>
        <p>Review submitted ratings and open a record for moderation.</p>
      </div>
      <TableShell caption="Submitted feedback">
        <thead>
          <tr>
            <th scope="col">Client</th>
            <th scope="col">Contact</th>
            <th scope="col">Service</th>
            <th scope="col">Rating</th>
            <th scope="col">Status</th>
            <th scope="col">Submitted</th>
            <th scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {feedback.map((item) => {
            const status = getFeedbackStatusOption(item.approval_status);

            return (
              <tr key={item.id}>
                <td>
                  <strong>{item.client_name}</strong>
                  <span>{item.business_name ?? "No business name"}</span>
                </td>
                <td>{item.contactLabel}</td>
                <td>{item.serviceLabel}</td>
                <td>
                  <StarRating rating={item.rating} />
                  <span>{item.rating} / 5</span>
                </td>
                <td>
                  <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                  {item.is_featured ? <span>Featured</span> : null}
                </td>
                <td>{item.created_at}</td>
                <td>
                  <Link href={getSelectedHref(filters, item.id)}>Open</Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableShell>
    </section>
  );
}
