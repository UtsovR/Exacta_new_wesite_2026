import "server-only";

import { getPublicEnv } from "@/lib/env";
import type { Json, Tables } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase";
import {
  getCurrentAdminAccessToken,
  getCurrentAdminProfile
} from "@/features/authentication/server";
import {
  canManageAdministrators,
  canManageContent
} from "@/features/authentication";
import { services as publicServices } from "@/features/public-content/services";
import type { DashboardStatus } from "./dashboard";
import type { AdminSelectOption } from "./enquiries";

export type AdminCmsStatus = DashboardStatus | "unauthorized";

type AdminCmsAccess = "content" | "settings";

type AdminCmsBaseResult = {
  message?: string;
  profile: Tables<"profiles"> | null;
  status: AdminCmsStatus;
};

export type AdminPortfolioAsset = Tables<"portfolio_assets">;

export type AdminPortfolioProject = Tables<"portfolio_projects"> & {
  assets: AdminPortfolioAsset[];
  createdLabel: string;
  deliverablesText: string;
  serviceLabel: string;
  updatedLabel: string;
};

export type AdminPortfolioResult = AdminCmsBaseResult & {
  projects: AdminPortfolioProject[];
  selectedProject: AdminPortfolioProject | null;
  serviceOptions: AdminSelectOption[];
};

export type AdminTeamMember = Tables<"team_members"> & {
  createdLabel: string;
  expertiseText: string;
  updatedLabel: string;
};

export type AdminTeamResult = AdminCmsBaseResult & {
  members: AdminTeamMember[];
  selectedMember: AdminTeamMember | null;
};

export type AdminSiteContent = Tables<"site_content"> & {
  contentText: string;
  createdLabel: string;
  seoDescriptionText: string;
  seoTitleText: string;
  updatedLabel: string;
};

export type AdminSiteContentResult = AdminCmsBaseResult & {
  entries: AdminSiteContent[];
  selectedEntry: AdminSiteContent | null;
};

export type AdminSiteSettingsResult = AdminCmsBaseResult & {
  settings: Tables<"site_settings"> | null;
};

type AdminCmsContext =
  | {
      accessToken: string;
      profile: Tables<"profiles">;
      status: "ready";
    }
  | {
      message: string;
      profile: Tables<"profiles"> | null;
      status: Exclude<AdminCmsStatus, "ready">;
    };

export function parseAdminSelectedId(
  searchParams: Record<string, string | string[] | undefined>
) {
  const value = searchParams.selected;
  const selected = Array.isArray(value) ? value[0] : value;
  return selected?.trim() || undefined;
}

function getFallbackServiceOptions() {
  return publicServices.map((service) => ({
    label: service.title,
    value: service.slug
  }));
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function jsonArrayToText(value: Json) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === "string").join("\n")
    : "";
}

function getSeoString(value: Json, key: "description" | "title") {
  return value &&
    typeof value === "object" &&
    !Array.isArray(value) &&
    typeof value[key] === "string"
    ? value[key]
    : "";
}

async function getAdminCmsContext(
  access: AdminCmsAccess
): Promise<AdminCmsContext> {
  const accessToken = await getCurrentAdminAccessToken();

  if (!accessToken) {
    return {
      message: "No admin session is available.",
      profile: null,
      status: "unauthenticated"
    };
  }

  const env = getPublicEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      message:
        "This CMS module is ready to connect, but Supabase project credentials are not configured.",
      profile: null,
      status: "configuration-required"
    };
  }

  try {
    const profile = await getCurrentAdminProfile();

    if (!profile?.is_active) {
      return {
        message: "The active session could not be verified as an active admin.",
        profile: null,
        status: "unauthenticated"
      };
    }

    const allowed =
      access === "settings"
        ? canManageAdministrators(profile.role)
        : canManageContent(profile.role);

    if (!allowed) {
      return {
        message:
          access === "settings"
            ? "Only super admins can update company settings."
            : "This admin role cannot manage website content.",
        profile,
        status: "unauthorized"
      };
    }

    return {
      accessToken,
      profile,
      status: "ready"
    };
  } catch {
    return {
      message:
        "The active admin profile could not be loaded. Check Supabase Auth, profiles and RLS policies.",
      profile: null,
      status: "error"
    };
  }
}

function getBlockedPortfolioResult(
  context: Extract<AdminCmsContext, { message: string }>
): AdminPortfolioResult {
  return {
    message: context.message,
    profile: context.profile,
    projects: [],
    selectedProject: null,
    serviceOptions: getFallbackServiceOptions(),
    status: context.status
  };
}

function getBlockedTeamResult(
  context: Extract<AdminCmsContext, { message: string }>
): AdminTeamResult {
  return {
    members: [],
    message: context.message,
    profile: context.profile,
    selectedMember: null,
    status: context.status
  };
}

function getBlockedContentResult(
  context: Extract<AdminCmsContext, { message: string }>
): AdminSiteContentResult {
  return {
    entries: [],
    message: context.message,
    profile: context.profile,
    selectedEntry: null,
    status: context.status
  };
}

function getBlockedSettingsResult(
  context: Extract<AdminCmsContext, { message: string }>
): AdminSiteSettingsResult {
  return {
    message: context.message,
    profile: context.profile,
    settings: null,
    status: context.status
  };
}

async function getServiceMaps(
  supabase: ReturnType<typeof createServerSupabaseClient>
) {
  const { data, error } = await supabase
    .from("services")
    .select("id, name, slug")
    .order("display_order", { ascending: true });

  if (error) {
    throw error;
  }

  const serviceOptions = (data ?? []).map((service) => ({
    label: service.name,
    value: service.id
  }));
  const serviceLabelById = new Map<string, string>();

  for (const service of data ?? []) {
    serviceLabelById.set(service.id, service.name);
  }

  return {
    serviceLabelById,
    serviceOptions:
      serviceOptions.length > 0 ? serviceOptions : getFallbackServiceOptions()
  };
}

function mapPortfolioProjects(
  rows: Tables<"portfolio_projects">[],
  assetsByProjectId: Map<string, AdminPortfolioAsset[]>,
  serviceLabelById: Map<string, string>
): AdminPortfolioProject[] {
  return rows.map((row) => ({
    ...row,
    assets: assetsByProjectId.get(row.id) ?? [],
    createdLabel: formatDateTime(row.created_at),
    deliverablesText: jsonArrayToText(row.deliverables),
    serviceLabel: row.service_id
      ? serviceLabelById.get(row.service_id) ?? "Unmapped service"
      : "Service not selected",
    updatedLabel: formatDateTime(row.updated_at)
  }));
}

function mapTeamMembers(rows: Tables<"team_members">[]): AdminTeamMember[] {
  return rows.map((row) => ({
    ...row,
    createdLabel: formatDateTime(row.created_at),
    expertiseText: row.expertise.join("\n"),
    updatedLabel: formatDateTime(row.updated_at)
  }));
}

function mapSiteContent(rows: Tables<"site_content">[]): AdminSiteContent[] {
  return rows.map((row) => ({
    ...row,
    contentText: row.content ?? row.body_content ?? "",
    createdLabel: formatDateTime(row.created_at),
    seoDescriptionText:
      row.seo_description ?? getSeoString(row.seo_metadata, "description"),
    seoTitleText: row.seo_title ?? getSeoString(row.seo_metadata, "title"),
    updatedLabel: formatDateTime(row.updated_at)
  }));
}

export async function getAdminPortfolio(
  selectedId?: string
): Promise<AdminPortfolioResult> {
  const context = await getAdminCmsContext("content");

  if (context.status !== "ready") {
    return getBlockedPortfolioResult(context);
  }

  try {
    const supabase = createServerSupabaseClient(context.accessToken);
    const { serviceLabelById, serviceOptions } = await getServiceMaps(supabase);
    const { data: rows, error } = await supabase
      .from("portfolio_projects")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);

    if (error) {
      throw error;
    }

    const projectIds = (rows ?? []).map((project) => project.id);
    const assetsByProjectId = new Map<string, AdminPortfolioAsset[]>();

    if (projectIds.length > 0) {
      const { data: assets, error: assetError } = await supabase
        .from("portfolio_assets")
        .select("*")
        .in("project_id", projectIds)
        .order("display_order", { ascending: true });

      if (assetError) {
        throw assetError;
      }

      for (const asset of assets ?? []) {
        const existing = assetsByProjectId.get(asset.project_id) ?? [];
        existing.push(asset);
        assetsByProjectId.set(asset.project_id, existing);
      }
    }

    const projects = mapPortfolioProjects(
      rows ?? [],
      assetsByProjectId,
      serviceLabelById
    );

    return {
      profile: context.profile,
      projects,
      selectedProject:
        projects.find((project) => project.id === selectedId) ?? null,
      serviceOptions,
      status: "ready"
    };
  } catch {
    return {
      message:
        "Portfolio content could not be loaded. Check Supabase access, RLS policies and the active admin session.",
      profile: context.profile,
      projects: [],
      selectedProject: null,
      serviceOptions: getFallbackServiceOptions(),
      status: "error"
    };
  }
}

export async function getAdminTeam(
  selectedId?: string
): Promise<AdminTeamResult> {
  const context = await getAdminCmsContext("content");

  if (context.status !== "ready") {
    return getBlockedTeamResult(context);
  }

  try {
    const supabase = createServerSupabaseClient(context.accessToken);
    const { data: rows, error } = await supabase
      .from("team_members")
      .select("*")
      .order("display_order", { ascending: true });

    if (error) {
      throw error;
    }

    const members = mapTeamMembers(rows ?? []);

    return {
      members,
      profile: context.profile,
      selectedMember:
        members.find((member) => member.id === selectedId) ?? null,
      status: "ready"
    };
  } catch {
    return {
      members: [],
      message:
        "Team content could not be loaded. Check Supabase access, RLS policies and the active admin session.",
      profile: context.profile,
      selectedMember: null,
      status: "error"
    };
  }
}

export async function getAdminSiteContent(
  selectedId?: string
): Promise<AdminSiteContentResult> {
  const context = await getAdminCmsContext("content");

  if (context.status !== "ready") {
    return getBlockedContentResult(context);
  }

  try {
    const supabase = createServerSupabaseClient(context.accessToken);
    const { data: rows, error } = await supabase
      .from("site_content")
      .select("*")
      .order("page", { ascending: true })
      .order("section", { ascending: true });

    if (error) {
      throw error;
    }

    const entries = mapSiteContent(rows ?? []);

    return {
      entries,
      profile: context.profile,
      selectedEntry:
        entries.find((entry) => entry.id === selectedId) ?? null,
      status: "ready"
    };
  } catch {
    return {
      entries: [],
      message:
        "Site content could not be loaded. Check Supabase access, RLS policies and the active admin session.",
      profile: context.profile,
      selectedEntry: null,
      status: "error"
    };
  }
}

export async function getAdminSiteSettings(): Promise<AdminSiteSettingsResult> {
  const context = await getAdminCmsContext("settings");

  if (context.status !== "ready") {
    return getBlockedSettingsResult(context);
  }

  try {
    const supabase = createServerSupabaseClient(context.accessToken);
    const { data, error } = await supabase
      .from("site_settings")
      .select("*")
      .eq("settings_key", "primary")
      .maybeSingle();

    if (error) {
      throw error;
    }

    return {
      profile: context.profile,
      settings: data ?? null,
      status: "ready"
    };
  } catch {
    return {
      message:
        "Company settings could not be loaded. Check Supabase access, RLS policies and the active admin session.",
      profile: context.profile,
      settings: null,
      status: "error"
    };
  }
}
