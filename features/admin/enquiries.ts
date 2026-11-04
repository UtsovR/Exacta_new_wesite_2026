import "server-only";

import { getPublicEnv } from "@/lib/env";
import type { EnquiryStatus, Tables } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase";
import {
  getCurrentAdminAccessToken,
  getCurrentAdminProfile
} from "@/features/authentication/server";
import { canManageLeads } from "@/features/authentication";
import { services as publicServices } from "@/features/public-content/services";
import type { DashboardStatus } from "./dashboard";

export type AdminEnquiryManagerStatus = DashboardStatus | "unauthorized";

export type AdminSelectOption = {
  label: string;
  value: string;
};

export type EnquiryStatusOption = AdminSelectOption & {
  tone: "neutral" | "info" | "success" | "warning" | "danger";
};

export type AdminEnquiryFilters = {
  dateFrom?: string;
  dateTo?: string;
  search?: string;
  selected?: string;
  service?: string;
  status?: EnquiryStatus;
};

export type AdminEnquiryListItem = Pick<
  Tables<"enquiries">,
  | "assigned_to"
  | "budget_range"
  | "business_name"
  | "city"
  | "created_at"
  | "email"
  | "enquiry_number"
  | "expected_start_date"
  | "full_name"
  | "id"
  | "phone"
  | "preferred_contact_method"
  | "project_description"
  | "service_id"
  | "source_page"
  | "status"
  | "updated_at"
  | "utm_campaign"
  | "utm_medium"
  | "utm_source"
> & {
  serviceLabel: string;
};

export type AdminEnquiryNote = Tables<"enquiry_notes"> & {
  authorName?: string;
};

export type AdminEnquiriesResult = {
  enquiries: AdminEnquiryListItem[];
  filters: AdminEnquiryFilters;
  message?: string;
  notes: AdminEnquiryNote[];
  profile: Tables<"profiles"> | null;
  selectedEnquiry: AdminEnquiryListItem | null;
  serviceOptions: AdminSelectOption[];
  status: AdminEnquiryManagerStatus;
  statusOptions: EnquiryStatusOption[];
};

export const enquiryStatusOptions = [
  { label: "New", tone: "warning", value: "new" },
  { label: "Contacted", tone: "info", value: "contacted" },
  { label: "Follow-up required", tone: "warning", value: "follow_up_required" },
  { label: "Proposal sent", tone: "info", value: "proposal_sent" },
  { label: "Converted", tone: "success", value: "converted" },
  { label: "Not interested", tone: "neutral", value: "not_interested" },
  { label: "Closed", tone: "neutral", value: "closed" },
  { label: "Spam", tone: "danger", value: "spam" }
] as const satisfies readonly EnquiryStatusOption[];

const validStatusValues = new Set<EnquiryStatus>(
  enquiryStatusOptions.map((option) => option.value)
);

const fallbackServiceOptions = publicServices.map((service) => ({
  label: service.title,
  value: service.slug
}));

function normalizeParam(value: string | string[] | undefined) {
  const firstValue = Array.isArray(value) ? value[0] : value;

  if (!firstValue) {
    return undefined;
  }

  const normalized = firstValue.trim();
  return normalized.length > 0 ? normalized : undefined;
}

function isDateInput(value: string | undefined) {
  return Boolean(value && /^\d{4}-\d{2}-\d{2}$/.test(value));
}

export function parseAdminEnquiryFilters(
  searchParams: Record<string, string | string[] | undefined>
): AdminEnquiryFilters {
  const status = normalizeParam(searchParams.status);
  const dateFrom = normalizeParam(searchParams.dateFrom);
  const dateTo = normalizeParam(searchParams.dateTo);

  return {
    dateFrom: isDateInput(dateFrom) ? dateFrom : undefined,
    dateTo: isDateInput(dateTo) ? dateTo : undefined,
    search: normalizeParam(searchParams.search),
    selected: normalizeParam(searchParams.selected),
    service: normalizeParam(searchParams.service),
    status:
      status && validStatusValues.has(status as EnquiryStatus)
        ? (status as EnquiryStatus)
        : undefined
  };
}

export function buildAdminEnquiryQueryString(filters: AdminEnquiryFilters) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      params.set(key, value);
    }
  }

  return params.toString();
}

export function getEnquiryStatusOption(status: EnquiryStatus) {
  return (
    enquiryStatusOptions.find((option) => option.value === status) ??
    enquiryStatusOptions[0]
  );
}

function getEmptyResult(
  filters: AdminEnquiryFilters,
  status: AdminEnquiryManagerStatus,
  message?: string,
  profile: Tables<"profiles"> | null = null
): AdminEnquiriesResult {
  return {
    enquiries: [],
    filters,
    message,
    notes: [],
    profile,
    selectedEnquiry: null,
    serviceOptions: fallbackServiceOptions,
    status,
    statusOptions: [...enquiryStatusOptions]
  };
}

function formatDateTime(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function sanitizeSearchPattern(search: string) {
  return search.replaceAll("%", "").replaceAll(",", " ").trim();
}

type EnquiryFilterQuery<TQuery> = {
  eq(column: string, value: string): TQuery;
  gte(column: string, value: string): TQuery;
  lte(column: string, value: string): TQuery;
  or(filters: string): TQuery;
};

function applyEnquiryFilters<TQuery extends EnquiryFilterQuery<TQuery>>(
  query: TQuery,
  filters: AdminEnquiryFilters,
  serviceIdBySlug: Map<string, string>
) {
  let filteredQuery = query;

  if (filters.search) {
    const pattern = `%${sanitizeSearchPattern(filters.search)}%`;
    filteredQuery = filteredQuery.or(
      [
        `full_name.ilike.${pattern}`,
        `business_name.ilike.${pattern}`,
        `phone.ilike.${pattern}`,
        `email.ilike.${pattern}`
      ].join(",")
    );
  }

  if (filters.status) {
    filteredQuery = filteredQuery.eq("status", filters.status);
  }

  if (filters.service) {
    const serviceId = serviceIdBySlug.get(filters.service);

    if (serviceId) {
      filteredQuery = filteredQuery.eq("service_id", serviceId);
    }
  }

  if (filters.dateFrom) {
    filteredQuery = filteredQuery.gte("created_at", `${filters.dateFrom}T00:00:00.000Z`);
  }

  if (filters.dateTo) {
    filteredQuery = filteredQuery.lte("created_at", `${filters.dateTo}T23:59:59.999Z`);
  }

  return filteredQuery;
}

function mapEnquiryRows(
  rows: Tables<"enquiries">[],
  serviceLabelById: Map<string, string>
): AdminEnquiryListItem[] {
  return rows.map((row) => ({
    ...row,
    created_at: formatDateTime(row.created_at),
    serviceLabel: row.service_id
      ? serviceLabelById.get(row.service_id) ?? "Unmapped service"
      : "Service not selected",
    updated_at: formatDateTime(row.updated_at)
  }));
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
    value: service.slug
  }));
  const serviceIdBySlug = new Map<string, string>();
  const serviceLabelById = new Map<string, string>();

  for (const service of data ?? []) {
    serviceIdBySlug.set(service.slug, service.id);
    serviceLabelById.set(service.id, service.name);
  }

  return {
    serviceIdBySlug,
    serviceLabelById,
    serviceOptions:
      serviceOptions.length > 0 ? serviceOptions : fallbackServiceOptions
  };
}

export async function getAdminEnquiries(
  filters: AdminEnquiryFilters
): Promise<AdminEnquiriesResult> {
  const accessToken = await getCurrentAdminAccessToken();

  if (!accessToken) {
    return getEmptyResult(filters, "unauthenticated", "No admin session is available.");
  }

  const env = getPublicEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return getEmptyResult(
      filters,
      "configuration-required",
      "Enquiry management is ready to connect, but Supabase project credentials are not configured."
    );
  }

  try {
    const profile = await getCurrentAdminProfile();

    if (!profile?.is_active) {
      return getEmptyResult(
        filters,
        "unauthenticated",
        "The active session could not be verified as an active admin."
      );
    }

    if (!canManageLeads(profile.role)) {
      return getEmptyResult(
        filters,
        "unauthorized",
        "This admin role cannot access enquiry management.",
        profile
      );
    }

    const supabase = createServerSupabaseClient(accessToken);
    const { serviceIdBySlug, serviceLabelById, serviceOptions } =
      await getServiceMaps(supabase);
    const baseQuery = supabase
      .from("enquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    const { data: enquiryRows, error: enquiryError } = await applyEnquiryFilters(
      baseQuery,
      filters,
      serviceIdBySlug
    );

    if (enquiryError) {
      throw enquiryError;
    }

    let selectedEnquiry: AdminEnquiryListItem | null = null;
    let notes: AdminEnquiryNote[] = [];

    if (filters.selected) {
      const { data: selectedRow, error: selectedError } = await supabase
        .from("enquiries")
        .select("*")
        .eq("id", filters.selected)
        .maybeSingle();

      if (selectedError) {
        throw selectedError;
      }

      if (selectedRow) {
        selectedEnquiry = mapEnquiryRows([selectedRow], serviceLabelById)[0] ?? null;
        const { data: noteRows, error: notesError } = await supabase
          .from("enquiry_notes")
          .select("*")
          .eq("enquiry_id", selectedRow.id)
          .order("created_at", { ascending: false });

        if (notesError) {
          throw notesError;
        }

        const authorIds = Array.from(
          new Set(
            (noteRows ?? [])
              .map((note) => note.author_id)
              .filter((authorId): authorId is string => Boolean(authorId))
          )
        );
        const authorNames = new Map<string, string>();

        if (authorIds.length > 0) {
          const { data: profiles } = await supabase
            .from("profiles")
            .select("id, full_name")
            .in("id", authorIds);

          for (const author of profiles ?? []) {
            authorNames.set(author.id, author.full_name);
          }
        }

        notes = (noteRows ?? []).map((note) => ({
          ...note,
          authorName: note.author_id
            ? authorNames.get(note.author_id) ?? "Admin user"
            : "System",
          created_at: formatDateTime(note.created_at)
        }));
      }
    }

    return {
      enquiries: mapEnquiryRows(enquiryRows ?? [], serviceLabelById),
      filters,
      notes,
      profile,
      selectedEnquiry,
      serviceOptions,
      status: "ready",
      statusOptions: [...enquiryStatusOptions]
    };
  } catch {
    return getEmptyResult(
      filters,
      "error",
      "Enquiries could not be loaded. Check Supabase access, RLS policies and the active admin session."
    );
  }
}
