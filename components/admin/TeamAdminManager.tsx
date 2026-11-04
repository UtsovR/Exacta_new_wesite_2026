import Link from "next/link";
import { ActionLink, Button, StatusBadge, TableShell } from "@/components/ui";
import {
  updateTeamMemberActiveState,
  upsertTeamMember
} from "@/features/admin/cms-actions";
import type { AdminTeamMember } from "@/features/admin";

function selectedHref(id: string) {
  return `/admin/team?selected=${id}`;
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

export function TeamAdminManager({
  members,
  selectedMember
}: {
  members: AdminTeamMember[];
  selectedMember: AdminTeamMember | null;
}) {
  return (
    <div className="admin-cms-layout" data-admin-team-manager>
      <section className="admin-panel" aria-labelledby="team-list-title">
        <div className="admin-panel__header">
          <h2 id="team-list-title">Team members</h2>
          <p>Manage biographies, profile links and public active state.</p>
        </div>
        {members.length > 0 ? (
          <TableShell caption="Team members">
            <thead>
              <tr>
                <th scope="col">Name</th>
                <th scope="col">Designation</th>
                <th scope="col">State</th>
                <th scope="col">Order</th>
                <th scope="col">Action</th>
              </tr>
            </thead>
            <tbody>
              {members.map((member) => (
                <tr key={member.id}>
                  <td>
                    <strong>{member.full_name}</strong>
                    <span>{member.expertise.join(", ") || "Expertise pending"}</span>
                  </td>
                  <td>{member.designation}</td>
                  <td>
                    <StatusBadge tone={member.is_active ? "success" : "neutral"}>
                      {member.is_active ? "Active" : "Inactive"}
                    </StatusBadge>
                  </td>
                  <td>{member.display_order}</td>
                  <td>
                    <Link href={selectedHref(member.id)}>Edit</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </TableShell>
        ) : (
          <div className="admin-empty-state" data-admin-team-empty>
            <h3>No team records loaded</h3>
            <p>Team members will appear here after Supabase data is available.</p>
          </div>
        )}
      </section>

      <section className="admin-panel" aria-labelledby="team-form-title">
        <div className="admin-panel__header">
          <h2 id="team-form-title">
            {selectedMember ? "Edit team member" : "Add team member"}
          </h2>
          <p>Use approved biographies and approved profile URLs only.</p>
        </div>
        <form action={upsertTeamMember} className="admin-cms-form" data-admin-team-form>
          {selectedMember ? (
            <input name="memberId" type="hidden" value={selectedMember.id} />
          ) : null}
          <label>
            Full name
            <input
              className="ui-field-control"
              defaultValue={selectedMember?.full_name ?? ""}
              maxLength={160}
              name="fullName"
              required
            />
          </label>
          <label>
            Designation
            <input
              className="ui-field-control"
              defaultValue={selectedMember?.designation ?? ""}
              maxLength={160}
              name="designation"
              required
            />
          </label>
          <label>
            Cloudinary photo public ID
            <input
              className="ui-field-control"
              defaultValue={selectedMember?.photo_asset_id ?? ""}
              maxLength={300}
              name="photoAssetId"
            />
          </label>
          <label>
            Photo URL
            <input
              className="ui-field-control"
              defaultValue={selectedMember?.photo_url ?? ""}
              maxLength={600}
              name="photoUrl"
              type="url"
            />
          </label>
          <label>
            LinkedIn URL
            <input
              className="ui-field-control"
              defaultValue={selectedMember?.linkedin_url ?? ""}
              maxLength={600}
              name="linkedinUrl"
              type="url"
            />
          </label>
          <label>
            Portfolio URL
            <input
              className="ui-field-control"
              defaultValue={selectedMember?.portfolio_url ?? ""}
              maxLength={600}
              name="portfolioUrl"
              type="url"
            />
          </label>
          <label>
            Display order
            <input
              className="ui-field-control"
              defaultValue={selectedMember?.display_order ?? 0}
              min={0}
              name="displayOrder"
              type="number"
            />
          </label>
          <label className="admin-cms-form__full">
            Biography
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedMember?.biography ?? ""}
              maxLength={3000}
              name="biography"
            />
          </label>
          <label className="admin-cms-form__full">
            Expertise, one per line
            <textarea
              className="ui-field-control ui-field-control--textarea"
              defaultValue={selectedMember?.expertiseText ?? ""}
              maxLength={2000}
              name="expertise"
            />
          </label>
          <div className="admin-cms-form__full admin-checkbox-row">
            <CheckboxField
              defaultChecked={selectedMember?.is_active ?? true}
              label="Active on public site"
              name="isActive"
            />
          </div>
          <div className="admin-filter-form__actions">
            <Button type="submit" variant="secondary">
              {selectedMember ? "Save member" : "Add member"}
            </Button>
            {selectedMember ? (
              <ActionLink href="/admin/team" variant="ghost">
                New member
              </ActionLink>
            ) : null}
          </div>
        </form>
      </section>

      <section className="admin-panel" aria-labelledby="team-active-title">
        <div className="admin-panel__header">
          <h2 id="team-active-title">Active state</h2>
          <p>Deactivate a profile without deleting the team record.</p>
        </div>
        {selectedMember ? (
          <form action={updateTeamMemberActiveState} className="admin-inline-form" data-admin-team-active-form>
            <input name="memberId" type="hidden" value={selectedMember.id} />
            <CheckboxField
              defaultChecked={selectedMember.is_active}
              label="Active"
              name="isActive"
            />
            <Button type="submit" variant="secondary">
              Update active state
            </Button>
          </form>
        ) : (
          <p>Select a team member to update active state.</p>
        )}
      </section>
    </div>
  );
}
