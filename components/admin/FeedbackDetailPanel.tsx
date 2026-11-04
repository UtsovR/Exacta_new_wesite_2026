import { Button, StarRating, StatusBadge } from "@/components/ui";
import {
  updateFeedbackFeaturedState,
  updateFeedbackStatus
} from "@/features/admin/feedback-actions";
import {
  getFeedbackStatusOption,
  type AdminFeedbackListItem,
  type FeedbackStatusOption
} from "@/features/admin";

const quickStatusActions = [
  { label: "Approve", value: "approved" },
  { label: "Reject", value: "rejected" },
  { label: "Hide", value: "hidden" },
  { label: "Mark pending", value: "pending" }
] as const;

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || "Not provided"}</dd>
    </div>
  );
}

export function FeedbackDetailPanel({
  feedback,
  statusOptions
}: {
  feedback: AdminFeedbackListItem | null;
  statusOptions: readonly FeedbackStatusOption[];
}) {
  if (!feedback) {
    return (
      <aside className="admin-panel admin-feedback-detail is-empty" data-admin-feedback-detail-empty>
        <div className="admin-panel__header">
          <h2>Feedback detail</h2>
          <p>Select a feedback record to view contact, rating, consent and moderation tools.</p>
        </div>
      </aside>
    );
  }

  const status = getFeedbackStatusOption(feedback.approval_status);

  return (
    <aside className="admin-panel admin-feedback-detail" data-admin-feedback-detail>
      <div className="admin-panel__header">
        <p className="eyebrow">{feedback.serviceLabel}</p>
        <h2>{feedback.client_name}</h2>
        <div className="admin-feedback-rating">
          <StarRating rating={feedback.rating} />
          <strong>{feedback.rating} / 5</strong>
        </div>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>

      <dl className="admin-detail-list">
        <DetailRow label="Business" value={feedback.business_name} />
        <DetailRow label="Email" value={feedback.email} />
        <DetailRow label="Phone" value={feedback.phone} />
        <DetailRow label="Consent to publish" value={feedback.consent_to_publish ? "Yes" : "No"} />
        <DetailRow label="Featured" value={feedback.is_featured ? "Yes" : "No"} />
        <DetailRow label="Submitted" value={feedback.created_at} />
        <DetailRow label="Last updated" value={feedback.updated_at} />
      </dl>

      <section className="admin-detail-section">
        <h3>Feedback message</h3>
        <p className="admin-feedback-message">{feedback.feedback_text}</p>
      </section>

      <section className="admin-detail-section">
        <h3>Moderation actions</h3>
        <div className="admin-action-grid">
          {quickStatusActions.map((action) => (
            <form action={updateFeedbackStatus} key={action.value}>
              <input name="feedbackId" type="hidden" value={feedback.id} />
              <input name="approvalStatus" type="hidden" value={action.value} />
              <Button data-feedback-moderation-action size="sm" type="submit" variant="secondary">
                {action.label}
              </Button>
            </form>
          ))}
        </div>
        <form action={updateFeedbackStatus} className="admin-inline-form">
          <input name="feedbackId" type="hidden" value={feedback.id} />
          <label>
            Approval status
            <select className="ui-field-control ui-field-control--select" defaultValue={feedback.approval_status} name="approvalStatus">
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
          <Button type="submit" variant="secondary">
            Update status
          </Button>
        </form>
        <form action={updateFeedbackFeaturedState}>
          <input name="feedbackId" type="hidden" value={feedback.id} />
          <input
            name="isFeatured"
            type="hidden"
            value={feedback.is_featured ? "false" : "true"}
          />
          <Button type="submit" variant="ghost">
            {feedback.is_featured ? "Remove featured" : "Feature testimonial"}
          </Button>
        </form>
      </section>
    </aside>
  );
}
