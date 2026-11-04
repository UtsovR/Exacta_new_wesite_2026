import "server-only";

import { getPublicEnv } from "@/lib/env";
import { createServerSupabaseClient } from "@/lib/supabase";

export type ApprovedFeedback = {
  businessName?: string;
  clientName: string;
  feedback: string;
  id: string;
  publishedAt?: string;
  rating: number;
  serviceLabel: string;
};

export type ApprovedFeedbackSummary = {
  averageRating: number | null;
  source: "live" | "pending-credentials" | "unavailable";
  testimonials: ApprovedFeedback[];
  totalApproved: number;
};

const emptySummary: ApprovedFeedbackSummary = {
  averageRating: null,
  source: "pending-credentials",
  testimonials: [],
  totalApproved: 0
};

export async function getApprovedFeedbackSummary(): Promise<ApprovedFeedbackSummary> {
  const env = getPublicEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return emptySummary;
  }

  try {
    const supabase = createServerSupabaseClient();
    const { data: feedbackRows, error: feedbackError } = await supabase
      .from("feedback")
      .select(
        "id, client_name, business_name, service_id, rating, feedback_text, created_at"
      )
      .eq("approval_status", "approved")
      .eq("consent_to_publish", true)
      .order("created_at", { ascending: false })
      .limit(12);

    if (feedbackError || !feedbackRows?.length) {
      return {
        ...emptySummary,
        source: feedbackError ? "unavailable" : "live"
      };
    }

    const serviceIds = Array.from(
      new Set(
        feedbackRows
          .map((row) => row.service_id)
          .filter((serviceId): serviceId is string => Boolean(serviceId))
      )
    );
    const serviceLabels = new Map<string, string>();

    if (serviceIds.length > 0) {
      const { data: serviceRows } = await supabase
        .from("services")
        .select("id, name")
        .in("id", serviceIds);

      for (const service of serviceRows ?? []) {
        serviceLabels.set(service.id, service.name);
      }
    }

    const testimonials = feedbackRows.map((row) => ({
      businessName: row.business_name ?? undefined,
      clientName: row.client_name,
      feedback: row.feedback_text,
      id: row.id,
      publishedAt: row.created_at,
      rating: row.rating,
      serviceLabel: row.service_id
        ? serviceLabels.get(row.service_id) ?? "Exacta service"
        : "Exacta service"
    }));
    const totalApproved = testimonials.length;
    const averageRating =
      Math.round(
        (testimonials.reduce((total, item) => total + item.rating, 0) /
          totalApproved) *
          10
      ) / 10;

    return {
      averageRating,
      source: "live",
      testimonials,
      totalApproved
    };
  } catch {
    return {
      ...emptySummary,
      source: "unavailable"
    };
  }
}
