import { Button } from "@/components/ui";
import { upsertSiteSettings } from "@/features/admin/cms-actions";
import type { Tables } from "@/lib/supabase";

export function SiteSettingsAdminManager({
  settings
}: {
  settings: Tables<"site_settings"> | null;
}) {
  return (
    <section className="admin-panel" aria-labelledby="settings-form-title" data-admin-settings-manager>
      <div className="admin-panel__header">
        <h2 id="settings-form-title">Company settings</h2>
        <p>Manage official company details, logos and social links. This area is super-admin only.</p>
      </div>
      <form action={upsertSiteSettings} className="admin-cms-form" data-admin-settings-form>
        <label>
          Company name
          <input
            className="ui-field-control"
            defaultValue={settings?.company_name ?? "Exacta Web Solution"}
            maxLength={180}
            name="companyName"
            required
          />
        </label>
        <label>
          Logo URL
          <input
            className="ui-field-control"
            defaultValue={settings?.logo_url ?? ""}
            maxLength={600}
            name="logoUrl"
            type="url"
          />
        </label>
        <label>
          Dark logo URL
          <input
            className="ui-field-control"
            defaultValue={settings?.logo_dark_url ?? ""}
            maxLength={600}
            name="logoDarkUrl"
            type="url"
          />
        </label>
        <label>
          Light logo URL
          <input
            className="ui-field-control"
            defaultValue={settings?.logo_light_url ?? ""}
            maxLength={600}
            name="logoLightUrl"
            type="url"
          />
        </label>
        <label>
          Favicon URL
          <input
            className="ui-field-control"
            defaultValue={settings?.favicon_url ?? ""}
            maxLength={600}
            name="faviconUrl"
            type="url"
          />
        </label>
        <label>
          Phone
          <input
            className="ui-field-control"
            defaultValue={settings?.phone ?? ""}
            maxLength={80}
            name="phone"
          />
        </label>
        <label>
          Alternative phone
          <input
            className="ui-field-control"
            defaultValue={settings?.alternative_phone ?? ""}
            maxLength={80}
            name="alternativePhone"
          />
        </label>
        <label>
          Email
          <input
            className="ui-field-control"
            defaultValue={settings?.email ?? ""}
            maxLength={160}
            name="email"
            type="email"
          />
        </label>
        <label className="admin-cms-form__full">
          Address
          <textarea
            className="ui-field-control ui-field-control--textarea"
            defaultValue={settings?.address ?? ""}
            maxLength={1000}
            name="address"
          />
        </label>
        <label>
          Business hours
          <input
            className="ui-field-control"
            defaultValue={settings?.business_hours ?? ""}
            maxLength={400}
            name="businessHours"
          />
        </label>
        <label>
          Map URL
          <input
            className="ui-field-control"
            defaultValue={settings?.map_url ?? ""}
            maxLength={800}
            name="mapUrl"
            type="url"
          />
        </label>
        <label>
          Instagram URL
          <input
            className="ui-field-control"
            defaultValue={settings?.instagram_url ?? ""}
            maxLength={600}
            name="instagramUrl"
            type="url"
          />
        </label>
        <label>
          Facebook URL
          <input
            className="ui-field-control"
            defaultValue={settings?.facebook_url ?? ""}
            maxLength={600}
            name="facebookUrl"
            type="url"
          />
        </label>
        <label>
          LinkedIn URL
          <input
            className="ui-field-control"
            defaultValue={settings?.linkedin_url ?? ""}
            maxLength={600}
            name="linkedinUrl"
            type="url"
          />
        </label>
        <label>
          X URL
          <input
            className="ui-field-control"
            defaultValue={settings?.x_url ?? ""}
            maxLength={600}
            name="xUrl"
            type="url"
          />
        </label>
        <div className="admin-filter-form__actions">
          <Button type="submit" variant="secondary">
            Save settings
          </Button>
        </div>
      </form>
    </section>
  );
}
