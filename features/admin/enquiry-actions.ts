"use server";

import { revalidatePath } from "next/cache";
import { getPublicEnv } from "@/lib/env";
import { createAuditLog } from "@/lib/audit";
import { normalizeTextInput, truncateText } from "@/lib/security";
import type { EnquiryStatus } from "@/lib/supabase";
import { createServerSupabaseClient } from "@/lib/supabase";
import {
  getCurrentAdminAccessToken,
  getCurrentAdminProfile
} from "@/features/authentication/server";
import { canManageLeads } from "@/features/authentication";
import { enquiryStatusOptions } from "./enquiries";

const validStatusValues = new Set<EnquiryStatus>(
  enquiryStatusOptions.map((option) => option.value)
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
        "This enquiry action is ready, but Supabase project credentials are not configured.",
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

  if (!canManageLeads(profile.role)) {
    return {
      message: "This admin role cannot manage enquiries.",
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
  const value = String(formData.get(name) ?? "").trim();
  return value.length > 0 ? value : null;
}

export async function updateEnquiryStatus(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const enquiryId = getRequiredFormValue(formData, "enquiryId");
  const nextStatus = getRequiredFormValue(formData, "status") as
    | EnquiryStatus
    | null;

  if (!enquiryId || !nextStatus || !validStatusValues.has(nextStatus)) {
    return;
  }

  const { error } = await context.supabase
    .from("enquiries")
    .update({ status: nextStatus })
    .eq("id", enquiryId);

  if (error) {
    return;
  }

  await createAuditLog(context.supabase, {
    action: "enquiry_status_updated",
    admin_id: context.profile.id,
    entity_id: enquiryId,
    entity_type: "enquiry",
    metadata: {
      status: nextStatus
    }
  });

  revalidatePath("/admin/enquiries");

  return;
}

export async function addEnquiryNote(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const enquiryId = getRequiredFormValue(formData, "enquiryId");
  const note = truncateText(
    normalizeTextInput(String(formData.get("note") ?? "")),
    1000
  );

  if (!enquiryId || note.length < 2) {
    return;
  }

  const { error } = await context.supabase.from("enquiry_notes").insert({
    author_id: context.profile.id,
    enquiry_id: enquiryId,
    note
  });

  if (error) {
    return;
  }

  await createAuditLog(context.supabase, {
    action: "enquiry_note_created",
    admin_id: context.profile.id,
    entity_id: enquiryId,
    entity_type: "enquiry",
    metadata: {}
  });

  revalidatePath("/admin/enquiries");

  return;
}

export async function assignEnquiryToCurrentAdmin(formData: FormData) {
  const context = await getActionContext();

  if (!context.ok) {
    return;
  }

  const enquiryId = getRequiredFormValue(formData, "enquiryId");

  if (!enquiryId) {
    return;
  }

  const { error } = await context.supabase
    .from("enquiries")
    .update({ assigned_to: context.profile.id })
    .eq("id", enquiryId);

  if (error) {
    return;
  }

  await createAuditLog(context.supabase, {
    action: "enquiry_assigned",
    admin_id: context.profile.id,
    entity_id: enquiryId,
    entity_type: "enquiry",
    metadata: {
      assigned_to: context.profile.id
    }
  });

  revalidatePath("/admin/enquiries");

  return;
}
