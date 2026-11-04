"use server";

import { randomBytes } from "node:crypto";
import { headers } from "next/headers";
import { getServerEnv } from "@/lib/env";
import { sendResendEmail } from "@/lib/email/resend";
import { checkMemoryRateLimit } from "@/lib/security";
import { createServiceRoleSupabaseClient } from "@/lib/supabase/service-role";
import type { TableInsert } from "@/lib/supabase";
import {
  renderCustomerConfirmationEmail,
  renderInternalEnquiryEmail
} from "@/emails/enquiry";
import {
  createEnquiryFormInput,
  enquiryFormSchema,
  getServiceLabel
} from "./schema";
import { checkDuplicateSubmission, createDuplicateKey } from "./duplicate";
import { getServiceSlugAliases } from "./service-map";
import type { EnquiryActionState } from "./state";
import { verifyTurnstileToken } from "./turnstile";

function getClientIp(headerStore: Headers) {
  const forwardedFor = headerStore.get("x-forwarded-for");

  if (forwardedFor) {
    return forwardedFor.split(",")[0]?.trim();
  }

  return headerStore.get("x-real-ip") ?? "unknown";
}

function generateEnquiryNumber() {
  const date = new Date();
  const datePart = date.toISOString().slice(0, 10).replaceAll("-", "");
  const randomPart = randomBytes(3).toString("hex").toUpperCase();

  return `ENQ-${datePart}-${randomPart}`;
}

function formErrors(fieldErrors: EnquiryActionState["fieldErrors"]): EnquiryActionState {
  return {
    fieldErrors,
    message: "Please correct the highlighted fields and submit again.",
    status: "error"
  };
}

function configurationError(message: string): EnquiryActionState {
  return {
    message,
    status: "error"
  };
}

export async function submitEnquiry(
  _previousState: EnquiryActionState,
  formData: FormData
): Promise<EnquiryActionState> {
  const headerStore = await headers();
  const clientIp = getClientIp(headerStore);
  const rateLimit = checkMemoryRateLimit(`enquiry:${clientIp}`, {
    limit: 5,
    windowMs: 60 * 60 * 1000
  });

  if (!rateLimit.allowed) {
    return {
      message: "Too many enquiry attempts. Please try again later.",
      status: "error"
    };
  }

  const parsed = enquiryFormSchema.safeParse(createEnquiryFormInput(formData));

  if (!parsed.success) {
    return formErrors(parsed.error.flatten().fieldErrors);
  }

  const data = parsed.data;

  if (data.honeypot) {
    return {
      message: "Thank you. Your enquiry has been received.",
      status: "success"
    };
  }

  if (checkDuplicateSubmission(createDuplicateKey(data))) {
    return {
      message:
        "This enquiry was submitted very recently. Please wait before trying again.",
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

  if (!env.NEXT_PUBLIC_SUPABASE_URL || !env.SUPABASE_SERVICE_ROLE_KEY) {
    return configurationError(
      "The enquiry form is ready, but live saving is pending Supabase credentials."
    );
  }

  const supabase = createServiceRoleSupabaseClient();
  const serviceLabel = getServiceLabel(data.serviceSlug);
  const serviceAliases = getServiceSlugAliases(data.serviceSlug);
  const { data: matchingServices, error: serviceError } = await supabase
    .from("services")
    .select("id, slug")
    .in("slug", serviceAliases)
    .limit(1);

  if (serviceError) {
    return {
      message: "The selected service could not be checked. Please try again.",
      status: "error"
    };
  }

  const enquiryNumber = generateEnquiryNumber();
  const serviceId = matchingServices?.[0]?.id ?? null;
  const projectDescription = [
    `Requested service: ${serviceLabel} (${data.serviceSlug})`,
    "",
    data.projectDescription
  ].join("\n");
  const insertPayload: TableInsert<"enquiries"> = {
    budget_range: data.budgetRange ?? null,
    business_name: data.businessName ?? null,
    city: data.city ?? null,
    email: data.email,
    enquiry_number: enquiryNumber,
    expected_start_date: data.expectedStartDate ?? null,
    full_name: data.fullName,
    phone: data.phone,
    preferred_contact_method: data.preferredCommunicationMethod ?? null,
    project_description: projectDescription,
    service_id: serviceId,
    source_page: data.sourcePage ?? null,
    status: "new",
    utm_campaign: data.utmCampaign ?? null,
    utm_medium: data.utmMedium ?? null,
    utm_source: data.utmSource ?? null
  };
  const { error: insertError } = await supabase.from("enquiries").insert(insertPayload);

  if (insertError) {
    return {
      message: "The enquiry could not be saved. Please try again.",
      status: "error"
    };
  }

  const internalEmail = renderInternalEnquiryEmail({
    data,
    enquiryNumber,
    serviceLabel
  });

  try {
    await sendResendEmail({
      apiKey: env.RESEND_API_KEY,
      email: {
        ...internalEmail,
        from: env.RESEND_FROM_EMAIL,
        to: env.ENQUIRY_NOTIFICATION_EMAIL
      }
    });

    if (env.ENQUIRY_SEND_CUSTOMER_CONFIRMATION === "true") {
      const customerEmail = renderCustomerConfirmationEmail({
        data,
        enquiryNumber,
        serviceLabel
      });

      await sendResendEmail({
        apiKey: env.RESEND_API_KEY,
        email: {
          ...customerEmail,
          from: env.RESEND_FROM_EMAIL,
          to: data.email
        }
      });
    }
  } catch {
    return {
      enquiryNumber,
      message:
        "Your enquiry was saved, but email delivery needs attention. Exacta can still review it in the admin system.",
      status: "success"
    };
  }

  return {
    enquiryNumber,
    message: "Thank you. Your enquiry has been received.",
    status: "success"
  };
}
