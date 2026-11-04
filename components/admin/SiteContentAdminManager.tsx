import Link from "next/link";
import { ActionLink, Button, TableShell } from "@/components/ui";
import { upsertSiteContent } from "@/features/admin/cms-actions";
import type { AdminSiteContent } from "@/features/admin";

function selectedHref(id: string) {
  return `/admin/content?selected=${id}`;
}

export function SiteContentAdminManager({
  entries,
  selectedEntry
}: {
  entries: AdminSiteContent[];
  selectedEntry: AdminSiteContent | null;
}) {
  return (
    <div className="admin-cms-layout" data-admin-content-manager>
      <section className="admin-panel" aria-labelledby="content-list-title">
        <div className="admin-panel__header">
          <h2 id="content-list-title">Website content</h2>
          <p>Manage editable copy blocks and SEO metadata for selected public sections.</p>
        </div>
        {entries.length > 0 ? (
          <TableShell caption="Website content entries">
            <thead>
              <tr>
                <th scope="col">Key</th>
                <th scope="col">Page</th>
                <th scope="col">Section</th>
                <th scope="col">Updated</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry) => (
                <tr key={entry.id}>
                  <td>
                    <strong>{entry.content_key}</strong>
                    <span>{entry.heading ?? "Heading pending"}</span>
                  </td>
                  <td>{entry.page}</td>
                  <td>{entry.section}</td>
                  <td>{entry.updatedLabel}</td>
                  <td>
                    <Link href={selectedHref(entry.id)}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        ) : (
          <div className="admin-empty-state" data-admin-content-empty>
            <h3>No content records loaded</h3>
            <p>Editable content entries will appear here after Supabase data is available.</p>
          </div>
        )}
      </section>

      <section className="admin-panel" aria-labelledby="content-form-title">
        <div className="admin-panel__header">
          <h2 id="content-form-title">
            {selectedEntry ? "Edit content" : "Create content"}
          </h2>
          <p>Keep layout and animation changes in code; use this for approved copy and metadata.</p>
        </div>
        <form action={upsertSiteContent} className="admin-cms-form" data-admin-content-form>
          {selectedEntry ? (
            <input name="entryId" type="hidden" value={selectedEntry.id} />
          ) : null}
          <label>
            Content key
            <input
              className="ui-field-control"
              defaultValue={selectedEntry?.content_key ?? ""}
              maxLength={180}
              name="contentKey"
              placeholder="home.hero"
              required
            />
          </label>
          <label>
            Page
            <input
              className="ui-field-control"
              defaultValue={selectedEntry?.page ?? ""}
              maxLength={120}
              name="page"
              required
            />
          </label>
          <label>
            Section
            <input
              className="ui-field-control"
              defaultValue={selectedEntry?.section ?? ""}
              maxLength={120}
              name="section"
              required
            />
          </label>
          <label>
            Heading
            <input
              className="ui-field-control"
              defaultValue={selectedEntry?.heading ?? ""}
              maxLength={240}
              name="heading"
            />
          </label>
          <label className="admin-cms-form__full">
            Content
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedEntry?.contentText ?? ""}
              maxLength={8000}
              name="content"
            />
          </label>
          <label>
            Media reference
            <input
              className="ui-field-control"
              defaultValue={selectedEntry?.media_reference ?? ""}
              maxLength={600}
              name="mediaReference"
            />
          </label>
          <label>
            SEO title
            <input
              className="ui-field-control"
              defaultValue={selectedEntry?.seoTitleText ?? ""}
              maxLength={240}
              name="seoTitle"
            />
          </label>
          <label className="admin-cms-form__full">
            SEO description
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedEntry?.seoDescriptionText ?? ""}
              maxLength={400}
              name="seoDescription"
            />
          </label>
          <div className="admin-filter-form__actions">
            <Button type="submit" variant="secondary">
              {selectedEntry ? "Save content" : "Create content"}
            </Button>
            {selectedEntry ? (
              <ActionLink href="/admin/content" variant="ghost">
                New content
              </ActionLink>
            ) : null}
          </div>
        </form>
      </section>
    </div>
  );
}
