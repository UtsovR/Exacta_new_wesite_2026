import "server-only";

import { getPublicEnv } from "@/lib/env";
import type {
  EnquiryStatus,
  FeedbackApprovalStatus,
  Tables
} from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase";
import {
  getCurrentAdminAccessToken,
  getCurrentAdminProfile
} from "@/features/authentication/server";

export type DashboardMetricId =
  | "total-enquiries"
  | "new-enquiries"
  | "contacted-enquiries"
  | "converted-enquiries"
  | "closed-enquiries"
  | "feedback-count"
  | "average-rating";

export type DashboardStatus =
  | "ready"
  | "configuration-required"
  | "unauthenticated"
  | "error";

export type DashboardMetric = {
  detail: string;
  id: DashboardMetricId;
  label: string;
  value: string;
};

export type RecentSubmission = {
  createdAt: string;
  id: string;
  meta: string;
  status: string;
  statusTone: "neutral" | "info" | "success" | "warning" | "danger";
  title: string;
  type: "enquiry" | "feedback";
};

export type SourceSummaryItem = {
  count: number;
  label: string;
};

export type DashboardOverview = {
  message?: string;
  metrics: DashboardMetric[];
  profile: Tables<"profiles"> | null;
  recentSubmissions: RecentSubmission[];
  sourceSummary: SourceSummaryItem[];
  status: DashboardStatus;
};

const enquiryStatusLabels: Record<EnquiryStatus, string> = {
  closed: "Closed",
  contacted: "Contacted",
  converted: "Converted",
  follow_up_required: "Follow-up",
  new: "New",
  not_interested: "Not interested",
  proposal_sent: "Proposal sent",
  spam: "Spam"
};

const feedbackStatusLabels: Record<FeedbackApprovalStatus, string> = {
  approved: "Approved",
  hidden: "Hidden",
  pending: "Pending",
  rejected: "Rejected"
};

const trackedEnquiryStatuses = {
  closed: "closed",
  contacted: "contacted",
  converted: "converted",
  new: "new"
} as const satisfies Record<string, EnquiryStatus>;

function createEmptyMetrics(): DashboardMetric[] {
  return [
    {
      detail: "All submitted project enquiries.",
      id: "total-enquiries",
      label: "Total enquiries",
      value: "0"
    },
    {
      detail: "Awaiting first response.",
      id: "new-enquiries",
      label: "New enquiries",
      value: "0"
    },
    {
      detail: "Client has been contacted.",
      id: "contacted-enquiries",
      label: "Contacted",
      value: "0"
    },
    {
      detail: "Converted into confirmed work.",
      id: "converted-enquiries",
      label: "Converted",
      value: "0"
    },
    {
      detail: "Closed or completed lead records.",
      id: "closed-enquiries",
      label: "Closed",
      value: "0"
    },
    {
      detail: "Feedback submissions awaiting review or approval.",
      id: "feedback-count",
      label: "Feedback count",
      value: "0"
    },
    {
      detail: "Approved Exacta client rating.",
      id: "average-rating",
      label: "Average rating",
      value: "Pending"
    }
  ];
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function getEnquiryTone(status: EnquiryStatus): RecentSubmission["statusTone"] {
  if (status === "converted") {
    return "success";
  }

  if (status === "closed" || status === "not_interested") {
    return "neutral";
  }

  if (status === "spam") {
    return "danger";
  }

  if (status === "new" || status === "follow_up_required") {
    return "warning";
  }

  return "info";
}

function getFeedbackTone(
  status: FeedbackApprovalStatus
): RecentSubmission["statusTone"] {
  if (status === "approved") {
    return "success";
  }

  if (status === "rejected" || status === "hidden") {
    return "neutral";
  }

  return "warning";
}

function buildSourceSummary(
  sourceRows: Pick<Tables<"enquiries">, "source_page" | "utm_source">[]
) {
  const counts = new Map<string, number>();

  for (const row of sourceRows) {
    const label =
      row.utm_source?.trim() ||
      row.source_page?.trim() ||
      "Direct or unknown source";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([label, count]) => ({ count, label }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label))
    .slice(0, 5);
}

export async function getDashboardOverview(): Promise<DashboardOverview> {
  const accessToken = await getCurrentAdminAccessToken();

  if (!accessToken) {
    return {
      message: "No admin session is available.",
      metrics: createEmptyMetrics(),
      profile: null,
      recentSubmissions: [],
      sourceSummary: [],
      status: "unauthenticated"
    };
  }

  const env = getPublicEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      message:
        "Dashboard data is ready to connect, but Supabase project credentials are not configured.",
      metrics: createEmptyMetrics(),
      profile: null,
      recentSubmissions: [],
      sourceSummary: [],
      status: "configuration-required"
    };
  }

  try {
    const profile = await getCurrentAdminProfile();

    if (!profile?.is_active) {
      return {
        message: "The active session could not be verified as an active admin.",
        metrics: createEmptyMetrics(),
        profile: null,
        recentSubmissions: [],
        sourceSummary: [],
        status: "unauthenticated"
      };
    }

    const supabase = createServerSupabaseClient(accessToken);
    const [
      totalEnquiries,
      newEnquiries,
      contactedEnquiries,
      convertedEnquiries,
      closedEnquiries,
      feedbackCount,
      ratingRows,
      recentEnquiries,
      recentFeedback,
      sourceRows
    ] = await Promise.all([
      supabase.from("enquiries").select("id", { count: "exact", head: true }),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", trackedEnquiryStatuses.new),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", trackedEnquiryStatuses.contacted),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", trackedEnquiryStatuses.converted),
      supabase
        .from("enquiries")
        .select("id", { count: "exact", head: true })
        .eq("status", trackedEnquiryStatuses.closed),
      supabase.from("feedback").select("id", { count: "exact", head: true }),
      supabase
        .from("feedback")
        .select("rating")
        .eq("approval_status", "approved")
        .eq("consent_to_publish", true),
      supabase
        .from("enquiries")
        .select("id, enquiry_number, full_name, business_name, status, source_page, utm_source, created_at")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("feedback")
        .select("id, client_name, business_name, rating, approval_status, created_at")
        .order("created_at", { ascending: false })
        .limit(6),
      supabase
        .from("enquiries")
        .select("source_page, utm_source")
        .order("created_at", { ascending: false })
        .limit(500)
    ]);

    for (const result of [
      totalEnquiries,
      newEnquiries,
      contactedEnquiries,
      convertedEnquiries,
      closedEnquiries,
      feedbackCount,
      ratingRows,
      recentEnquiries,
      recentFeedback,
      sourceRows
    ]) {
      if (result.error) {
        throw result.error;
      }
    }

    const approvedRatings = ratingRows.data ?? [];
    const averageRating =
      approvedRatings.length > 0
        ? Math.round(
            (approvedRatings.reduce((total, row) => total + row.rating, 0) /
              approvedRatings.length) *
              10
          ) / 10
        : null;
    const recentSubmissions: RecentSubmission[] = [
      ...(recentEnquiries.data ?? []).map((row) => ({
        createdAt: row.created_at,
        id: row.id,
        meta:
          row.utm_source ||
          row.source_page ||
          row.business_name ||
          row.enquiry_number,
        status: enquiryStatusLabels[row.status],
        statusTone: getEnquiryTone(row.status),
        title: row.full_name,
        type: "enquiry" as const
      })),
      ...(recentFeedback.data ?? []).map((row) => ({
        createdAt: row.created_at,
        id: row.id,
        meta: `${row.rating}/5${row.business_name ? ` | ${row.business_name}` : ""}`,
        status: feedbackStatusLabels[row.approval_status],
        statusTone: getFeedbackTone(row.approval_status),
        title: row.client_name,
        type: "feedback" as const
      }))
    ]
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      )
      .slice(0, 8);

    return {
      metrics: [
        {
          detail: "All submitted project enquiries.",
          id: "total-enquiries",
          label: "Total enquiries",
          value: String(totalEnquiries.count ?? 0)
        },
        {
          detail: "Awaiting first response.",
          id: "new-enquiries",
          label: "New enquiries",
          value: String(newEnquiries.count ?? 0)
        },
        {
          detail: "Client has been contacted.",
          id: "contacted-enquiries",
          label: "Contacted",
          value: String(contactedEnquiries.count ?? 0)
        },
        {
          detail: "Converted into confirmed work.",
          id: "converted-enquiries",
          label: "Converted",
          value: String(convertedEnquiries.count ?? 0)
        },
        {
          detail: "Closed or completed lead records.",
          id: "closed-enquiries",
          label: "Closed",
          value: String(closedEnquiries.count ?? 0)
        },
        {
          detail: "Feedback submissions awaiting review or approval.",
          id: "feedback-count",
          label: "Feedback count",
          value: String(feedbackCount.count ?? 0)
        },
        {
          detail: "Approved Exacta client rating.",
          id: "average-rating",
          label: "Average rating",
          value: averageRating ? `${averageRating.toFixed(1)} / 5` : "Pending"
        }
      ],
      profile,
      recentSubmissions: recentSubmissions.map((submission) => ({
        ...submission,
        createdAt: formatDate(submission.createdAt)
      })),
      sourceSummary: buildSourceSummary(sourceRows.data ?? []),
      status: "ready"
    };
  } catch {
    return {
      message:
        "Dashboard data could not be loaded. Check Supabase access, RLS policies and the active admin session.",
      metrics: createEmptyMetrics(),
      profile: null,
      recentSubmissions: [],
      sourceSummary: [],
      status: "error"
    };
  }
}
