"use server";

import { headers } from "next/headers";
import { getServerEnv } from "@/lib/env";
import { checkMemoryRateLimit } from "@/lib/security";
import { createServerSupabaseClient } from "@/lib/supabase";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/service-role";
import type { TableInsert } from "@/lib/supabase";
import {
  createFeedbackFormInput,
  feedbackFormSchema
} from "./schema";
import {
  checkDuplicateFeedbackSubmission,
  createFeedbackDuplicateKey
} from "./duplicate";
import type { FeedbackActionState } from "./state";
import { getServiceSlugAliases } from "@/features/enquiries/service-map";
import { verifyTurnstileToken } from "@/features/enquiries/turnstile";

function getClientIp(headerStore: Headers) {
  const forwardedFor = headerStore.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim();
  }

  return headerStore.get("x-real-ip") ?? "unknown";
}

function formErrors(
  fieldErrors: FeedbackActionState["fieldErrors"]
): FeedbackActionState {
  return {
    fieldErrors,
    message: "Please correct the highlighted fields and submit again.",
    status: "error"
  };
}

function configurationError(message: string): FeedbackActionState {
  return {
    message,
    status: "error"
  };
}

function databaseSetupError(): FeedbackActionState {
  return configurationError(
    "The feedback form is ready, but live saving is pending Supabase database setup."
  );
}

export async function submitFeedback(
  _previousState: FeedbackActionState,
  formData: FormData
): Promise<FeedbackActionState> {
  const headerStore = await headers();
  const clientIp = getClientIp(headerStore);
  const rateLimit = checkMemoryRateLimit(`feedback:${clientIp}`, {
    limit: 4,
    windowMs: 60 * 60 * 1000
  });

  if (!rateLimit.allowed) {
    return {
      message: "Too many feedback attempts. Please try again later.",
      status: "error"
    };
  }

  const parsed = feedbackFormSchema.safeParse(createFeedbackFormInput(formData));

  if (!parsed.success) {
    return formErrors(parsed.error.flatten().fieldErrors);
  }

  const data = parsed.data;

  if (data.honeypot) {
    return {
      message:
        "Thank you. Your feedback has been received and will be reviewed before publication.",
      status: "success"
    };
  }

  if (checkDuplicateFeedbackSubmission(createFeedbackDuplicateKey(data))) {
    return {
      message:
        "This feedback was submitted very recently. Please wait before trying again.",
      status: "error"
    };
  }

  const env = getServerEnv();
  const turnstile = await verifyTurnstileToken({
    remoteIp: clientIp,
    secretKey: env.TURNSTILE_SECRET_KEY,
    token: data.turnstileToken
  });

  if (!turnstile.ok) {
    return {
      fieldErrors: {
        turnstileToken: [turnstile.error]
      },
      message: turnstile.error,
      status: "error"
    };
  }

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.NEXT_PUBLIC_SUPABASE_ANON_KEY) {
    return configurationError(
      "The feedback form is ready, but live saving is pending Supabase credentials."
    );
  }

  const supabase = env.SUPABASE_SERVICE_ROLE_KEY
    ? createServiceRoleSupabaseClient()
    : createServerSupabaseClient();
  const serviceAliases = getServiceSlugAliases(data.serviceSlug);
  const { data: matchingServices, error: serviceError } = await supabase
    .from("services")
    .select("id, slug")
    .in("slug", serviceAliases)
    .limit(1);

  if (serviceError) {
    return serviceError.code === "PGRST205"
      ? databaseSetupError()
      : {
          message: "The selected service could not be checked. Please try again.",
          status: "error"
        };
  }

  const insertPayload: TableInsert<"feedback"> = {
    approval_status: "pending",
    business_name: data.businessName ?? null,
    client_name: data.clientName,
    consent_to_publish: data.consentToPublish,
    email: data.email ?? null,
    feedback_text: data.message,
    is_featured: false,
    phone: data.phone ?? null,
    rating: data.rating,
    service_id: matchingServices?.[0]?.id ?? null
  };
  const { error: insertError } = await supabase.from("feedback").insert(insertPayload);

  if (insertError) {
    return insertError.code === "PGRST205"
      ? databaseSetupError()
      : {
          message: "The feedback could not be saved. Please try again.",
          status: "error"
        };
  }

  return {
    message:
      "Thank you. Your feedback has been received and will be reviewed before publication.",
    status: "success"
  };
}
