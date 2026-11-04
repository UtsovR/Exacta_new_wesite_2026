import { StatusBadge, TableShell } from "@/components/ui";
import type { RecentSubmission } from "@/features/admin";

export function DashboardRecentSubmissions({
  submissions
}: {
  submissions: RecentSubmission[];
}) {
  if (submissions.length === 0) {
    return (
      <div className="admin-empty-state" data-admin-recent-empty>
        <h2>Recent submissions</h2>
        <p>Recent enquiry and feedback submissions will appear here.</p>
      </div>
    );
  }

  return (
    <section className="admin-panel" aria-labelledby="recent-submissions-title">
      <div className="admin-panel__header">
        <h2 id="recent-submissions-title">Recent submissions</h2>
        <p>Latest enquiries and feedback sorted by submission time.</p>
      </div>
      <TableShell caption="Recent admin submissions">
        <thead>
          <tr>
            <th scope="col">Type</th>
            <th scope="col">Name</th>
            <th scope="col">Status</th>
            <th scope="col">Source or detail</th>
            <th scope="col">Submitted</th>
          </tr>
        </thead>
        <tbody>
          {submissions.map((submission) => (
            <tr key={`${submission.type}-${submission.id}`}>
              <td>{submission.type === "enquiry" ? "Enquiry" : "Feedback"}</td>
              <td>{submission.title}</td>
              <td>
                <StatusBadge tone={submission.statusTone}>
                  {submission.status}
                </StatusBadge>
              </td>
              <td>{submission.meta}</td>
              <td>{submission.createdAt}</td>
            </tr>
          ))}
        </tbody>
      </TableShell>
    </section>
  );
}
