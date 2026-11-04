import "server-only";

import { getPublicEnv } from "@/lib/env";
import type { FeedbackApprovalStatus, Tables } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase";
import {
  getCurrentAdminAccessToken,
  getCurrentAdminProfile
} from "@/features/authentication/server";
import { canManageContent } from "@/features/authentication";
import { services as publicServices } from "@/features/public-content/services";
import type { DashboardStatus } from "./dashboard";
import type { AdminSelectOption } from "./enquiries";

export type AdminFeedbackManagerStatus = DashboardStatus | "unauthorized";

export type FeedbackStatusOption = AdminSelectOption & {
  tone: "neutral" | "info" | "success" | "warning" | "danger";
};

export type AdminFeedbackFilters = {
  dateFrom?: string;
  dateTo?: string;
  rating?: string;
  search?: string;
  selected?: string;
  service?: string;
  status?: FeedbackApprovalStatus;
};

export type AdminFeedbackListItem = Pick<
  Tables<"feedback">,
  | "approval_status"
  | "business_name"
  | "client_name"
  | "consent_to_publish"
  | "created_at"
  | "email"
  | "feedback_text"
  | "id"
  | "is_featured"
  | "phone"
  | "rating"
  | "service_id"
  | "updated_at"
> & {
  contactLabel: string;
  serviceLabel: string;
};

export type AdminFeedbackResult = {
  feedback: AdminFeedbackListItem[];
  filters: AdminFeedbackFilters;
  message?: string;
  profile: Tables<"profiles"> | null;
  selectedFeedback: AdminFeedbackListItem | null;
  serviceOptions: AdminSelectOption[];
  status: AdminFeedbackManagerStatus;
  statusOptions: FeedbackStatusOption[];
};

export const feedbackStatusOptions = [
  { label: "Pending", tone: "warning", value: "pending" },
  { label: "Approved", tone: "success", value: "approved" },
  { label: "Rejected", tone: "neutral", value: "rejected" },
  { label: "Hidden", tone: "neutral", value: "hidden" }
] as const satisfies readonly FeedbackStatusOption[];

const validStatusValues = new Set<FeedbackApprovalStatus>(
  feedbackStatusOptions.map((option) => option.value)
);

const validRatingValues = new Set(["1", "2", "3", "4", "5"]);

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

export function parseAdminFeedbackFilters(
  searchParams: Record<string, string | string[] | undefined>
): AdminFeedbackFilters {
  const status = normalizeParam(searchParams.status);
  const rating = normalizeParam(searchParams.rating);
  const dateFrom = normalizeParam(searchParams.dateFrom);
  const dateTo = normalizeParam(searchParams.dateTo);

  return {
    dateFrom: isDateInput(dateFrom) ? dateFrom : undefined,
    dateTo: isDateInput(dateTo) ? dateTo : undefined,
    rating: rating && validRatingValues.has(rating) ? rating : undefined,
    search: normalizeParam(searchParams.search),
    selected: normalizeParam(searchParams.selected),
    service: normalizeParam(searchParams.service),
    status:
      status && validStatusValues.has(status as FeedbackApprovalStatus)
        ? (status as FeedbackApprovalStatus)
        : undefined
  };
}

export function buildAdminFeedbackQueryString(filters: AdminFeedbackFilters) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(filters)) {
    if (value) {
      params.set(key, value);
    }
  }

  return params.toString();
}

export function getFeedbackStatusOption(status: FeedbackApprovalStatus) {
  return (
    feedbackStatusOptions.find((option) => option.value === status) ??
    feedbackStatusOptions[0]
  );
}

function getEmptyResult(
  filters: AdminFeedbackFilters,
  status: AdminFeedbackManagerStatus,
  message?: string,
  profile: Tables<"profiles"> | null = null
): AdminFeedbackResult {
  return {
    feedback: [],
    filters,
    message,
    profile,
    selectedFeedback: null,
    serviceOptions: fallbackServiceOptions,
    status,
    statusOptions: [...feedbackStatusOptions]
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

type FeedbackFilterQuery<TQuery> = {
  eq(column: string, value: number | string): TQuery;
  gte(column: string, value: string): TQuery;
  lte(column: string, value: string): TQuery;
  or(filters: string): TQuery;
};

function applyFeedbackFilters<TQuery extends FeedbackFilterQuery<TQuery>>(
  query: TQuery,
  filters: AdminFeedbackFilters,
  serviceIdBySlug: Map<string, string>
) {
  let filteredQuery = query;

  if (filters.search) {
    const pattern = `%${sanitizeSearchPattern(filters.search)}%`;
    filteredQuery = filteredQuery.or(
      [
        `client_name.ilike.${pattern}`,
        `business_name.ilike.${pattern}`,
        `phone.ilike.${pattern}`,
        `email.ilike.${pattern}`
      ].join(",")
    );
  }

  if (filters.status) {
    filteredQuery = filteredQuery.eq("approval_status", filters.status);
  }

  if (filters.rating) {
    filteredQuery = filteredQuery.eq("rating", Number(filters.rating));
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

function mapFeedbackRows(
  rows: Tables<"feedback">[],
  serviceLabelById: Map<string, string>
): AdminFeedbackListItem[] {
  return rows.map((row) => ({
    ...row,
    contactLabel: row.email ?? row.phone ?? "No contact saved",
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

export async function getAdminFeedback(
  filters: AdminFeedbackFilters
): Promise<AdminFeedbackResult> {
  const accessToken = await getCurrentAdminAccessToken();

  if (!accessToken) {
    return getEmptyResult(filters, "unauthenticated", "No admin session is available.");
  }

  const env = getPublicEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return getEmptyResult(
      filters,
      "configuration-required",
      "Feedback moderation is ready to connect, but Supabase project credentials are not configured."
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

    if (!canManageContent(profile.role)) {
      return getEmptyResult(
        filters,
        "unauthorized",
        "This admin role cannot moderate feedback.",
        profile
      );
    }

    const supabase = createServerSupabaseClient(accessToken);
    const { serviceIdBySlug, serviceLabelById, serviceOptions } =
      await getServiceMaps(supabase);
    const baseQuery = supabase
      .from("feedback")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(50);
    const { data: feedbackRows, error: feedbackError } = await applyFeedbackFilters(
      baseQuery,
      filters,
      serviceIdBySlug
    );

    if (feedbackError) {
      throw feedbackError;
    }

    let selectedFeedback: AdminFeedbackListItem | null = null;

    if (filters.selected) {
      const { data: selectedRow, error: selectedError } = await supabase
        .from("feedback")
        .select("*")
        .eq("id", filters.selected)
        .maybeSingle();

      if (selectedError) {
        throw selectedError;
      }

      if (selectedRow) {
        selectedFeedback =
          mapFeedbackRows([selectedRow], serviceLabelById)[0] ?? null;
      }
    }

    return {
      feedback: mapFeedbackRows(feedbackRows ?? [], serviceLabelById),
      filters,
      profile,
      selectedFeedback,
      serviceOptions,
      status: "ready",
      statusOptions: [...feedbackStatusOptions]
    };
  } catch {
    return getEmptyResult(
      filters,
      "error",
      "Feedback could not be loaded. Check Supabase access, RLS policies and the active admin session."
    );
  }
}
