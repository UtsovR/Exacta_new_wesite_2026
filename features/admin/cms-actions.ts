"use server";

import { revalidatePath } from "next/cache";
import { getPublicEnv } from "@/lib/env";
import { createAuditLog } from "@/lib/audit";
import {
  isSafeRemoteMediaUrl,
  validatePublicMediaInput
} from "@/lib/cloudinary/validation";
import { normalizeTextInput, truncateText } from "@/lib/security";
import type { Json, MediaAssetType, TableInsert, TableUpdate } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase";
import {
  getCurrentAdminAccessToken,
  getCurrentAdminProfile
} from "@/features/authentication/server";
import {
  canManageAdministrators,
  canManageContent
} from "@/features/authentication";

type CmsActionContext =
  | {
      ok: true;
      profile: NonNullable<Awaited<ReturnType<typeof getCurrentAdminProfile>>>;
      supabase: ReturnType<typeof createServerSupabaseClient>;
    }
  | {
      message: string;
      ok: false;
    };

const validAssetTypes = new Set<MediaAssetType>([
  "document",
  "embed",
  "image",
  "video"
]);

async function getActionContext({
  settingsOnly = false
}: {
  settingsOnly?: boolean;
} = {}): Promise<CmsActionContext> {
  const accessToken = await getCurrentAdminAccessToken();

  if (!accessToken) {
    return {
      message: "Admin authentication is required.",
      ok: false
    };
  }

  const env = getPublicEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      message:
        "This CMS action is ready, but Supabase project credentials are not configured.",
      ok: false
    };
  }

  const profile = await getCurrentAdminProfile();

  if (!profile?.is_active) {
    return {
      message: "The active session could not be verified as an active admin.",
      ok: false
    };
  }

  const allowed = settingsOnly
    ? canManageAdministrators(profile.role)
    : canManageContent(profile.role);

  if (!allowed) {
    return {
      message: settingsOnly
        ? "Only super admins can update company settings."
        : "This admin role cannot manage website content.",
      ok: false
    };
  }

  return {
    ok: true,
    profile,
    supabase: createServerSupabaseClient(accessToken)
  };
}

function getText(formData: FormData, name: string, maxLength = 2000) {
  const value = truncateText(
    normalizeTextInput(String(formData.get(name) ?? "")),
    maxLength
  );

  return value.length > 0 ? value : null;
}

function getRequiredText(formData: FormData, name: string, maxLength = 2000) {
  return getText(formData, name, maxLength);
}

function getCheckbox(formData: FormData, name: string) {
  return formData.get(name) === "on" || formData.get(name) === "true";
}

function getNumber(formData: FormData, name: string, fallback = 0) {
  const value = Number.parseInt(String(formData.get(name) ?? ""), 10);
  return Number.isFinite(value) ? Math.max(0, value) : fallback;
}

function linesToArray(value: string | null) {
  return (value ?? "")
    .split(/\r?\n/)
    .map((item) => normalizeTextInput(item))
    .filter(Boolean);
}

function normalizeSlug(value: string | null, fallback: string | null) {
  const source = value || fallback || "";
  const slug = source
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return slug || null;
}

function revalidateCmsPaths() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/directors-desk");
  revalidatePath("/team");
  revalidatePath("/work");
  revalidatePath("/case-studies");
  revalidatePath("/services");
  revalidatePath("/contact");
  revalidatePath("/get-in-touch");
}

async function auditCmsAction(
  context: Extract<CmsActionContext, { ok: true }>,
  input: {
    action: string;
    entityId?: string | null;
    entityType: string;
    metadata?: Json;
  }
) {
  await createAuditLog(context.supabase, {
    action: input.action,
    admin_id: context.profile.id,
    entity_id: input.entityId ?? null,
    entity_type: input.entityType,
    metadata: input.metadata ?? {}
  });
}

export async function upsertPortfolioProject(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const projectId = getText(formData, "projectId", 80);
  const title = getRequiredText(formData, "title", 200);
  const slug = normalizeSlug(getText(formData, "slug", 200), title);

  if (!title || !slug) {
    return;
  }

  const payload = {
    challenge: getText(formData, "challenge", 4000),
    client_name: getText(formData, "clientName", 200),
    completed_at: getText(formData, "completedAt", 20),
    cover_asset_url: getText(formData, "coverAssetUrl", 600),
    deliverables: linesToArray(getText(formData, "deliverables", 4000)) as Json,
    industry: getText(formData, "industry", 200),
    is_featured: getCheckbox(formData, "isFeatured"),
    is_published: getCheckbox(formData, "isPublished"),
    results: getText(formData, "results", 4000),
    service_id: getText(formData, "serviceId", 80),
    slug,
    solution: getText(formData, "solution", 4000),
    summary: getText(formData, "summary", 1200),
    title,
    website_url: getText(formData, "websiteUrl", 600)
  } satisfies TableUpdate<"portfolio_projects">;

  if (
    !isSafeRemoteMediaUrl(payload.cover_asset_url) ||
    !isSafeRemoteMediaUrl(payload.website_url)
  ) {
    return;
  }

  const response = projectId
    ? await context.supabase
        .from("portfolio_projects")
        .update(payload)
        .eq("id", projectId)
        .select("id")
        .maybeSingle()
    : await context.supabase
        .from("portfolio_projects")
        .insert(payload as TableInsert<"portfolio_projects">)
        .select("id")
        .maybeSingle();

  if (response.error) {
    return;
  }

  const entityId = response.data?.id ?? projectId;

  await auditCmsAction(context, {
    action: projectId ? "portfolio_project_updated" : "portfolio_project_created",
    entityId,
    entityType: "portfolio_project",
    metadata: {
      is_featured: payload.is_featured,
      is_published: payload.is_published,
      slug
    }
  });

  revalidatePath("/admin/portfolio");
  revalidateCmsPaths();
}

export async function updatePortfolioProjectFlags(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const projectId = getText(formData, "projectId", 80);

  if (!projectId) {
    return;
  }

  const payload = {
    is_featured: getCheckbox(formData, "isFeatured"),
    is_published: getCheckbox(formData, "isPublished")
  } satisfies TableUpdate<"portfolio_projects">;

  const { error } = await context.supabase
    .from("portfolio_projects")
    .update(payload)
    .eq("id", projectId);

  if (error) {
    return;
  }

  await auditCmsAction(context, {
    action: "portfolio_project_flags_updated",
    entityId: projectId,
    entityType: "portfolio_project",
    metadata: payload
  });

  revalidatePath("/admin/portfolio");
  revalidateCmsPaths();
}

export async function upsertPortfolioAsset(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const assetId = getText(formData, "assetId", 80);
  const projectId = getRequiredText(formData, "projectId", 80);
  const assetType = getText(formData, "assetType", 30) as MediaAssetType | null;
  const assetUrl = getText(formData, "assetUrl", 800);
  const cloudinaryPublicId = getText(formData, "cloudinaryPublicId", 300);
  const altText = getText(formData, "altText", 240);

  if (!projectId || !assetType || !validAssetTypes.has(assetType)) {
    return;
  }

  if (!assetUrl && !cloudinaryPublicId) {
    return;
  }

  if (!isSafeRemoteMediaUrl(assetUrl)) {
    return;
  }

  if ((assetType === "image" || assetType === "video") && !altText) {
    return;
  }

  if (formData.has("fileSize") || formData.has("mimeType")) {
    const validation = validatePublicMediaInput({
      altText,
      assetType,
      fileSize: getNumber(formData, "fileSize"),
      height: getNumber(formData, "height"),
      mimeType: getText(formData, "mimeType", 120),
      width: getNumber(formData, "width")
    });

    if (!validation.ok) {
      return;
    }
  }

  const payload = {
    alt_text: altText,
    asset_type: assetType,
    asset_url: assetUrl,
    caption: getText(formData, "caption", 400),
    cloudinary_public_id: cloudinaryPublicId,
    display_order: getNumber(formData, "displayOrder"),
    project_id: projectId
  } satisfies TableUpdate<"portfolio_assets">;

  const response = assetId
    ? await context.supabase
        .from("portfolio_assets")
        .update(payload)
        .eq("id", assetId)
        .select("id")
        .maybeSingle()
    : await context.supabase
        .from("portfolio_assets")
        .insert(payload as TableInsert<"portfolio_assets">)
        .select("id")
        .maybeSingle();

  if (response.error) {
    return;
  }

  await auditCmsAction(context, {
    action: assetId ? "portfolio_asset_updated" : "portfolio_asset_created",
    entityId: response.data?.id ?? assetId,
    entityType: "portfolio_asset",
    metadata: {
      asset_type: assetType,
      project_id: projectId
    }
  });

  revalidatePath("/admin/portfolio");
  revalidateCmsPaths();
}

export async function upsertTeamMember(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const memberId = getText(formData, "memberId", 80);
  const fullName = getRequiredText(formData, "fullName", 160);
  const designation = getRequiredText(formData, "designation", 160);

  if (!fullName || !designation) {
    return;
  }

  const payload = {
    biography: getText(formData, "biography", 3000),
    designation,
    display_order: getNumber(formData, "displayOrder"),
    expertise: linesToArray(getText(formData, "expertise", 2000)),
    full_name: fullName,
    is_active: getCheckbox(formData, "isActive"),
    linkedin_url: getText(formData, "linkedinUrl", 600),
    photo_asset_id: getText(formData, "photoAssetId", 300),
    photo_url: getText(formData, "photoUrl", 600),
    portfolio_url: getText(formData, "portfolioUrl", 600)
  } satisfies TableUpdate<"team_members">;

  if (
    !isSafeRemoteMediaUrl(payload.linkedin_url) ||
    !isSafeRemoteMediaUrl(payload.photo_url) ||
    !isSafeRemoteMediaUrl(payload.portfolio_url)
  ) {
    return;
  }

  const response = memberId
    ? await context.supabase
        .from("team_members")
        .update(payload)
        .eq("id", memberId)
        .select("id")
        .maybeSingle()
    : await context.supabase
        .from("team_members")
        .insert(payload as TableInsert<"team_members">)
        .select("id")
        .maybeSingle();

  if (response.error) {
    return;
  }

  await auditCmsAction(context, {
    action: memberId ? "team_member_updated" : "team_member_created",
    entityId: response.data?.id ?? memberId,
    entityType: "team_member",
    metadata: {
      is_active: payload.is_active
    }
  });

  revalidatePath("/admin/team");
  revalidateCmsPaths();
}

export async function updateTeamMemberActiveState(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const memberId = getText(formData, "memberId", 80);

  if (!memberId) {
    return;
  }

  const isActive = getCheckbox(formData, "isActive");
  const { error } = await context.supabase
    .from("team_members")
    .update({ is_active: isActive })
    .eq("id", memberId);

  if (error) {
    return;
  }

  await auditCmsAction(context, {
    action: "team_member_active_updated",
    entityId: memberId,
    entityType: "team_member",
    metadata: {
      is_active: isActive
    }
  });

  revalidatePath("/admin/team");
  revalidateCmsPaths();
}

export async function upsertSiteContent(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const entryId = getText(formData, "entryId", 80);
  const contentKey = getRequiredText(formData, "contentKey", 180);
  const page = getRequiredText(formData, "page", 120);
  const section = getRequiredText(formData, "section", 120);

  if (!contentKey || !page || !section) {
    return;
  }

  const content = getText(formData, "content", 8000);
  const seoTitle = getText(formData, "seoTitle", 240);
  const seoDescription = getText(formData, "seoDescription", 400);
  const payload = {
    body_content: content,
    content,
    content_key: contentKey,
    heading: getText(formData, "heading", 240),
    media_reference: getText(formData, "mediaReference", 600),
    page,
    section,
    seo_description: seoDescription,
    seo_metadata: {
      description: seoDescription,
      title: seoTitle
    },
    seo_title: seoTitle,
    updated_by: context.profile.id
  } satisfies TableUpdate<"site_content">;

  if (!isSafeRemoteMediaUrl(payload.media_reference)) {
    return;
  }

  const response = entryId
    ? await context.supabase
        .from("site_content")
        .update(payload)
        .eq("id", entryId)
        .select("id")
        .maybeSingle()
    : await context.supabase
        .from("site_content")
        .insert(payload as TableInsert<"site_content">)
        .select("id")
        .maybeSingle();

  if (response.error) {
    return;
  }

  await auditCmsAction(context, {
    action: entryId ? "site_content_updated" : "site_content_created",
    entityId: response.data?.id ?? entryId,
    entityType: "site_content",
    metadata: {
      content_key: contentKey,
      page,
      section
    }
  });

  revalidatePath("/admin/content");
  revalidateCmsPaths();
}

export async function upsertSiteSettings(formData: FormData) {
  const context = await getActionContext({ settingsOnly: true });

  if (!context.ok) {
    return;
  }

  const companyName = getRequiredText(formData, "companyName", 180);

  if (!companyName) {
    return;
  }

  const payload = {
    address: getText(formData, "address", 1000),
    alternative_phone: getText(formData, "alternativePhone", 80),
    business_hours: getText(formData, "businessHours", 400),
    company_name: companyName,
    email: getText(formData, "email", 160),
    facebook_url: getText(formData, "facebookUrl", 600),
    favicon_url: getText(formData, "faviconUrl", 600),
    instagram_url: getText(formData, "instagramUrl", 600),
    linkedin_url: getText(formData, "linkedinUrl", 600),
    logo_dark_url: getText(formData, "logoDarkUrl", 600),
    logo_light_url: getText(formData, "logoLightUrl", 600),
    logo_url: getText(formData, "logoUrl", 600),
    map_url: getText(formData, "mapUrl", 800),
    phone: getText(formData, "phone", 80),
    settings_key: "primary",
    updated_by: context.profile.id,
    x_url: getText(formData, "xUrl", 600)
  } satisfies TableInsert<"site_settings">;

  if (
    !isSafeRemoteMediaUrl(payload.facebook_url) ||
    !isSafeRemoteMediaUrl(payload.favicon_url) ||
    !isSafeRemoteMediaUrl(payload.instagram_url) ||
    !isSafeRemoteMediaUrl(payload.linkedin_url) ||
    !isSafeRemoteMediaUrl(payload.logo_dark_url) ||
    !isSafeRemoteMediaUrl(payload.logo_light_url) ||
    !isSafeRemoteMediaUrl(payload.logo_url) ||
    !isSafeRemoteMediaUrl(payload.map_url) ||
    !isSafeRemoteMediaUrl(payload.x_url)
  ) {
    return;
  }

  const { data: existing } = await context.supabase
    .from("site_settings")
    .select("id")
    .eq("settings_key", "primary")
    .maybeSingle();

  const response = existing?.id
    ? await context.supabase
        .from("site_settings")
        .update(payload)
        .eq("id", existing.id)
        .select("id")
        .maybeSingle()
    : await context.supabase
        .from("site_settings")
        .insert(payload)
        .select("id")
        .maybeSingle();

  if (response.error) {
    return;
  }

  await auditCmsAction(context, {
    action: "site_settings_updated",
    entityId: response.data?.id ?? existing?.id,
    entityType: "site_settings",
    metadata: {
      settings_key: "primary"
    }
  });

  revalidatePath("/admin/settings");
  revalidateCmsPaths();
}
