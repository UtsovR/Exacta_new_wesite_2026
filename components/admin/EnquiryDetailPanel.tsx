import { Button, StatusBadge } from "@/components/ui";
import {
  addEnquiryNote,
  assignEnquiryToCurrentAdmin,
  updateEnquiryStatus
} from "@/features/admin/enquiry-actions";
import {
  getEnquiryStatusOption,
  type AdminEnquiryListItem,
  type AdminEnquiryNote,
  type EnquiryStatusOption
} from "@/features/admin";

const quickStatusActions = [
  { label: "Mark contacted", value: "contacted" },
  { label: "Mark converted", value: "converted" },
  { label: "Mark closed", value: "closed" },
  { label: "Mark spam", value: "spam" }
] as const;

function DetailRow({ label, value }: { label: string; value?: string | null }) {
  return (
    <div>
      <dt>{label}</dt>
      <dd>{value || "Not provided"}</dd>
    </div>
  );
}

export function EnquiryDetailPanel({
  enquiry,
  notes,
  statusOptions
}: {
  enquiry: AdminEnquiryListItem | null;
  notes: AdminEnquiryNote[];
  statusOptions: readonly EnquiryStatusOption[];
}) {
  if (!enquiry) {
    return (
      <aside className="admin-panel admin-enquiry-detail is-empty" data-admin-enquiry-detail-empty>
        <div className="admin-panel__header">
          <h2>Enquiry detail</h2>
          <p>Select an enquiry to view complete contact, source and project details.</p>
        </div>
      </aside>
    );
  }

  const status = getEnquiryStatusOption(enquiry.status);

  return (
    <aside className="admin-panel admin-enquiry-detail" data-admin-enquiry-detail>
      <div className="admin-panel__header">
        <p className="eyebrow">{enquiry.enquiry_number}</p>
        <h2>{enquiry.full_name}</h2>
        <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
      </div>

      <dl className="admin-detail-list">
        <DetailRow label="Business" value={enquiry.business_name} />
        <DetailRow label="Phone" value={enquiry.phone} />
        <DetailRow label="Email" value={enquiry.email} />
        <DetailRow label="City" value={enquiry.city} />
        <DetailRow label="Service" value={enquiry.serviceLabel} />
        <DetailRow label="Budget" value={enquiry.budget_range} />
        <DetailRow
          label="Preferred contact"
          value={enquiry.preferred_contact_method}
        />
        <DetailRow label="Expected start" value={enquiry.expected_start_date} />
        <DetailRow label="Source page" value={enquiry.source_page} />
        <DetailRow label="UTM source" value={enquiry.utm_source} />
        <DetailRow label="UTM medium" value={enquiry.utm_medium} />
        <DetailRow label="UTM campaign" value={enquiry.utm_campaign} />
        <DetailRow label="Assigned to" value={enquiry.assigned_to} />
        <DetailRow label="Submitted" value={enquiry.created_at} />
        <DetailRow label="Last updated" value={enquiry.updated_at} />
      </dl>

      <section className="admin-detail-section">
        <h3>Project description</h3>
        <p>{enquiry.project_description}</p>
      </section>

      <section className="admin-detail-section">
        <h3>Status actions</h3>
        <div className="admin-action-grid">
          {quickStatusActions.map((action) => (
            <form action={updateEnquiryStatus} key={action.value}>
              <input name="enquiryId" type="hidden" value={enquiry.id} />
              <input name="status" type="hidden" value={action.value} />
              <Button data-enquiry-status-action size="sm" type="submit" variant="secondary">
                {action.label}
              </Button>
            </form>
          ))}
        </div>
        <form action={updateEnquiryStatus} className="admin-inline-form">
          <input name="enquiryId" type="hidden" value={enquiry.id} />
          <label>
            Assign status
            <select className="ui-field-control ui-field-control--select" defaultValue={enquiry.status} name="status">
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
        <form action={assignEnquiryToCurrentAdmin}>
          <input name="enquiryId" type="hidden" value={enquiry.id} />
          <Button type="submit" variant="ghost">
            Assign to me
          </Button>
        </form>
      </section>

      <section className="admin-detail-section">
        <h3>Internal notes</h3>
        {notes.length > 0 ? (
          <ul className="admin-note-list">
            {notes.map((note) => (
              <li key={note.id}>
                <p>{note.note}</p>
                <span>
                  {note.authorName ?? "Admin user"} | {note.created_at}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p>No internal notes yet.</p>
        )}
        <form action={addEnquiryNote} className="admin-note-form">
          <input name="enquiryId" type="hidden" value={enquiry.id} />
          <label>
            Add note
            <textarea
              className="ui-field-control ui-field-control--textarea"
              maxLength={1000}
              minLength={2}
              name="note"
              placeholder="Add follow-up context, call notes or owner feedback."
              required
            />
          </label>
          <Button type="submit" variant="secondary">
            Save note
          </Button>
        </form>
      </section>
    </aside>
  );
}
