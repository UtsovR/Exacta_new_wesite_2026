import Link from "next/link";
import { ActionLink, Button, StatusBadge, TableShell } from "@/components/ui";
import {
  updatePortfolioProjectFlags,
  upsertPortfolioAsset,
  upsertPortfolioProject
} from "@/features/admin/cms-actions";
import type {
  AdminPortfolioProject,
  AdminSelectOption
} from "@/features/admin";

function selectedHref(id: string) {
  return `/admin/portfolio?selected=${id}`;
}

function CheckboxField({
  defaultChecked,
  label,
  name
}: {
  defaultChecked?: boolean;
  label: string;
  name: string;
}) {
  return (
    <label className="admin-checkbox-field">
      <input defaultChecked={defaultChecked} name={name} type="checkbox" />
      <span>{label}</span>
    </label>
  );
}

export function PortfolioAdminManager({
  projects,
  selectedProject,
  serviceOptions
}: {
  projects: AdminPortfolioProject[];
  selectedProject: AdminPortfolioProject | null;
  serviceOptions: AdminSelectOption[];
}) {
  return (
    <div className="admin-cms-layout" data-admin-portfolio-manager>
      <section className="admin-panel" aria-labelledby="portfolio-list-title">
        <div className="admin-panel__header">
          <h2 id="portfolio-list-title">Portfolio projects</h2>
          <p>Create case-study records, manage publication state and attach media metadata.</p>
        </div>
        {projects.length > 0 ? (
          <TableShell caption="Portfolio projects">
            <thead>
              <tr>
                <th scope="col">Project</th>
                <th scope="col">Service</th>
                <th scope="col">State</th>
                <th scope="col">Updated</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {projects.map((project) => (
                <tr key={project.id}>
                  <td>
                    <strong>{project.title}</strong>
                    <span>{project.slug}</span>
                  </td>
                  <td>{project.serviceLabel}</td>
                  <td>
                    <StatusBadge tone={project.is_published ? "success" : "neutral"}>
                      {project.is_published ? "Published" : "Draft"}
                    </StatusBadge>
                    {project.is_featured ? <span>Featured</span> : null}
                  </td>
                  <td>{project.updatedLabel}</td>
                  <td>
                    <Link href={selectedHref(project.id)}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        ) : (
          <div className="admin-empty-state" data-admin-portfolio-empty>
            <h3>No portfolio records loaded</h3>
            <p>Portfolio projects will appear here after Supabase data is available.</p>
          </div>
        )}
      </section>

      <section className="admin-panel" aria-labelledby="portfolio-form-title">
        <div className="admin-panel__header">
          <h2 id="portfolio-form-title">
            {selectedProject ? "Edit project" : "Create project"}
          </h2>
          <p>Use approved client information only. Media uploads are handled in a later phase.</p>
        </div>
        <form action={upsertPortfolioProject} className="admin-cms-form" data-admin-portfolio-form>
          {selectedProject ? (
            <input name="projectId" type="hidden" value={selectedProject.id} />
          ) : null}
          <label>
            Project title
            <input
              className="ui-field-control"
              defaultValue={selectedProject?.title ?? ""}
              maxLength={200}
              name="title"
              required
            />
          </label>
          <label>
            Slug
            <input
              className="ui-field-control"
              defaultValue={selectedProject?.slug ?? ""}
              maxLength={200}
              name="slug"
              placeholder="auto-generated from title if empty"
            />
          </label>
          <label>
            Client name
            <input
              className="ui-field-control"
              defaultValue={selectedProject?.client_name ?? ""}
              maxLength={200}
              name="clientName"
            />
          </label>
          <label>
            Industry
            <input
              className="ui-field-control"
              defaultValue={selectedProject?.industry ?? ""}
              maxLength={200}
              name="industry"
            />
          </label>
          <label>
            Service category
            <select className="ui-field-control ui-field-control--select" defaultValue={selectedProject?.service_id ?? ""} name="serviceId">
              <option value="">No service selected</option>
              {serviceOptions.map((service) => (
                <option key={service.value} value={service.value}>
                  {service.label}
                </option>
              ))}
            </select>
          </label>
          <label>
            Completed date
            <input
              className="ui-field-control"
              defaultValue={selectedProject?.completed_at ?? ""}
              name="completedAt"
              type="date"
            />
          </label>
          <label className="admin-cms-form__full">
            Summary
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedProject?.summary ?? ""}
              maxLength={1200}
              name="summary"
            />
          </label>
          <label className="admin-cms-form__full">
            Challenge
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedProject?.challenge ?? ""}
              maxLength={4000}
              name="challenge"
            />
          </label>
          <label className="admin-cms-form__full">
            Solution
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedProject?.solution ?? ""}
              maxLength={4000}
              name="solution"
            />
          </label>
          <label className="admin-cms-form__full">
            Deliverables, one per line
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedProject?.deliverablesText ?? ""}
              maxLength={4000}
              name="deliverables"
            />
          </label>
          <label className="admin-cms-form__full">
            Results
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedProject?.results ?? ""}
              maxLength={4000}
              name="results"
            />
          </label>
          <label>
            Cover asset URL
            <input
              className="ui-field-control"
              defaultValue={selectedProject?.cover_asset_url ?? ""}
              maxLength={600}
              name="coverAssetUrl"
              type="url"
            />
          </label>
          <label>
            Website URL
            <input
              className="ui-field-control"
              defaultValue={selectedProject?.website_url ?? ""}
              maxLength={600}
              name="websiteUrl"
              type="url"
            />
          </label>
          <div className="admin-cms-form__full admin-checkbox-row">
            <CheckboxField
              defaultChecked={selectedProject?.is_published}
              label="Published"
              name="isPublished"
            />
            <CheckboxField
              defaultChecked={selectedProject?.is_featured}
              label="Featured"
              name="isFeatured"
            />
          </div>
          <div className="admin-filter-form__actions">
            <Button type="submit" variant="secondary">
              {selectedProject ? "Save project" : "Create project"}
            </Button>
            {selectedProject ? (
              <ActionLink href="/admin/portfolio" variant="ghost">
                New project
              </ActionLink>
            ) : null}
          </div>
        </form>
      </section>

      <section className="admin-panel" aria-labelledby="portfolio-flags-title">
        <div className="admin-panel__header">
          <h2 id="portfolio-flags-title">Publish controls</h2>
          <p>Quickly update publish and featured state without changing content.</p>
        </div>
        {selectedProject ? (
          <form action={updatePortfolioProjectFlags} className="admin-inline-form" data-admin-portfolio-flags>
            <input name="projectId" type="hidden" value={selectedProject.id} />
            <div className="admin-checkbox-row">
              <CheckboxField
                defaultChecked={selectedProject.is_published}
                label="Published"
                name="isPublished"
              />
              <CheckboxField
                defaultChecked={selectedProject.is_featured}
                label="Featured"
                name="isFeatured"
              />
            </div>
            <Button type="submit" variant="secondary">
              Update publish state
            </Button>
          </form>
        ) : (
          <p>Select a project to update publish controls.</p>
        )}
      </section>

      <section className="admin-panel" aria-labelledby="portfolio-assets-title">
        <div className="admin-panel__header">
          <h2 id="portfolio-assets-title">Media metadata</h2>
          <p>Store Cloudinary public IDs or approved URLs. Upload controls arrive in the media phase.</p>
        </div>
        {selectedProject ? (
          <>
            {selectedProject.assets.length > 0 ? (
              <ul className="admin-cms-list">
                {selectedProject.assets.map((asset) => (
                  <li key={asset.id}>
                    <strong>{asset.caption ?? asset.alt_text ?? asset.asset_type}</strong>
                    <span>{asset.cloudinary_public_id ?? asset.asset_url}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p>No media metadata is saved for this project yet.</p>
            )}
            <form action={upsertPortfolioAsset} className="admin-cms-form" data-admin-portfolio-asset-form>
              <input name="projectId" type="hidden" value={selectedProject.id} />
              <label>
                Asset type
                <select className="ui-field-control ui-field-control--select" defaultValue="image" name="assetType">
                  <option value="image">Image</option>
                  <option value="video">Video</option>
                  <option value="document">Document</option>
                  <option value="embed">Embed</option>
                </select>
              </label>
              <label>
                Cloudinary public ID
                <input
                  className="ui-field-control"
                  data-cloudinary-public-id-field
                  maxLength={300}
                  name="cloudinaryPublicId"
                />
              </label>
              <label>
                Asset URL
                <input className="ui-field-control" maxLength={800} name="assetUrl" type="url" />
              </label>
              <label>
                MIME type
                <input
                  className="ui-field-control"
                  maxLength={120}
                  name="mimeType"
                  placeholder="image/webp"
                />
              </label>
              <label>
                File size in bytes
                <input className="ui-field-control" min={1} name="fileSize" type="number" />
              </label>
              <label>
                Width
                <input className="ui-field-control" min={1} name="width" type="number" />
              </label>
              <label>
                Height
                <input className="ui-field-control" min={1} name="height" type="number" />
              </label>
              <label>
                Display order
                <input className="ui-field-control" min={0} name="displayOrder" type="number" />
              </label>
              <label>
                Alt text
                <input
                  className="ui-field-control"
                  data-admin-media-alt-required
                  maxLength={240}
                  name="altText"
                  required
                />
              </label>
              <label>
                Caption
                <input className="ui-field-control" maxLength={400} name="caption" />
              </label>
              <div className="admin-filter-form__actions">
                <Button type="submit" variant="secondary">
                  Save media metadata
                </Button>
              </div>
            </form>
          </>
        ) : (
          <p>Select a project before adding media metadata.</p>
        )}
      </section>
    </div>
  );
}
