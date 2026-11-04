"use server";

import { revalidatePath } from "next/cache";
import { getPublicEnv } from "@/lib/env";
import { createAuditLog } from "@/lib/audit";
import { normalizeTextInput } from "@/lib/security";
import type { FeedbackApprovalStatus } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase";
import {
  getCurrentAdminAccessToken,
  getCurrentAdminProfile
} from "@/features/authentication/server";
import { canManageContent } from "@/features/authentication";
import { feedbackStatusOptions } from "./feedback";

const validFeedbackStatuses = new Set<FeedbackApprovalStatus>(
  feedbackStatusOptions.map((option) => option.value)
);

async function getActionContext() {
  const accessToken = await getCurrentAdminAccessToken();

  if (!accessToken) {
    return {
      message: "Admin authentication is required.",
      ok: false as const
    };
  }

  const env = getPublicEnv();

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return {
      message:
        "This feedback action is ready, but Supabase project credentials are not configured.",
      ok: false as const
    };
  }

  const profile = await getCurrentAdminProfile();

  if (!profile?.is_active) {
    return {
      message: "The active session could not be verified as an active admin.",
      ok: false as const
    };
  }

  if (!canManageContent(profile.role)) {
    return {
      message: "This admin role cannot moderate feedback.",
      ok: false as const
    };
  }

  return {
    ok: true as const,
    profile,
    supabase: createServerSupabaseClient(accessToken)
  };
}

function getRequiredFormValue(formData: FormData, name: string) {
  const value = normalizeTextInput(String(formData.get(name) ?? ""));
  return value.length > 0 ? value : null;
}

export async function updateFeedbackStatus(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const feedbackId = getRequiredFormValue(formData, "feedbackId");
  const approvalStatus = getRequiredFormValue(formData, "approvalStatus") as
    | FeedbackApprovalStatus
    | null;

  if (!feedbackId || !approvalStatus || !validFeedbackStatuses.has(approvalStatus)) {
    return;
  }

  const { error } = await context.supabase
    .from("feedback")
    .update({ approval_status: approvalStatus })
    .eq("id", feedbackId);

  if (error) {
    return;
  }

  await createAuditLog(context.supabase, {
    action: "feedback_status_updated",
    admin_id: context.profile.id,
    entity_id: feedbackId,
    entity_type: "feedback",
    metadata: {
      approval_status: approvalStatus
    }
  });

  revalidatePath("/admin/feedback");
  revalidatePath("/feedback");
}

export async function updateFeedbackFeaturedState(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const feedbackId = getRequiredFormValue(formData, "feedbackId");
  const isFeatured = getRequiredFormValue(formData, "isFeatured");

  if (!feedbackId || (isFeatured !== "true" && isFeatured !== "false")) {
    return;
  }

  const nextIsFeatured = isFeatured === "true";
  const { error } = await context.supabase
    .from("feedback")
    .update({ is_featured: nextIsFeatured })
    .eq("id", feedbackId);

  if (error) {
    return;
  }

  await createAuditLog(context.supabase, {
    action: "feedback_featured_updated",
    admin_id: context.profile.id,
    entity_id: feedbackId,
    entity_type: "feedback",
    metadata: {
      is_featured: nextIsFeatured
    }
  });

  revalidatePath("/admin/feedback");
  revalidatePath("/feedback");
}
