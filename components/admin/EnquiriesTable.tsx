import Link from "next/link";
import { StatusBadge, TableShell } from "@/components/ui";
import {
  buildAdminEnquiryQueryString,
  getEnquiryStatusOption,
  type AdminEnquiryFilters,
  type AdminEnquiryListItem
} from "@/features/admin";

function getSelectedHref(filters: AdminEnquiryFilters, selected: string) {
  const query = buildAdminEnquiryQueryString({
    ...filters,
    selected
  });

  return query ? `/admin/enquiries?${query}` : "/admin/enquiries";
}

export function EnquiriesTable({
  enquiries,
  filters
}: {
  enquiries: AdminEnquiryListItem[];
  filters: AdminEnquiryFilters;
}) {
  if (enquiries.length === 0) {
    return (
      <div className="admin-empty-state" data-admin-enquiries-empty>
        <h2>Enquiries</h2>
        <p>Matching enquiries will appear here after Supabase data is available.</p>
      </div>
    );
  }

  return (
    <section className="admin-panel" aria-labelledby="enquiries-list-title">
      <div className="admin-panel__header">
        <h2 id="enquiries-list-title">Enquiries</h2>
        <p>Review submitted project enquiries and open a record for details.</p>
      </div>
      <TableShell caption="Submitted enquiries">
        <thead>
          <tr>
            <th scope="col">Reference</th>
            <th scope="col">Client</th>
            <th scope="col">Contact</th>
            <th scope="col">Service</th>
            <th scope="col">Status</th>
            <th scope="col">Submitted</th>
            <th scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {enquiries.map((enquiry) => {
            const status = getEnquiryStatusOption(enquiry.status);

            return (
              <tr key={enquiry.id}>
                <td>{enquiry.enquiry_number}</td>
                <td>
                  <strong>{enquiry.full_name}</strong>
                  <span>{enquiry.business_name ?? "No business name"}</span>
                </td>
                <td>
                  <span>{enquiry.phone}</span>
                  <span>{enquiry.email}</span>
                </td>
                <td>{enquiry.serviceLabel}</td>
                <td>
                  <StatusBadge tone={status.tone}>{status.label}</StatusBadge>
                </td>
                <td>{enquiry.created_at}</td>
                <td>
                  <Link href={getSelectedHref(filters, enquiry.id)}>Open</Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </TableShell>
    </section>
  );
}
