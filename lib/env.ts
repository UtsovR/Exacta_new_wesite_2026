import { z } from "zod";

// Keep shared schemas compatible with the production CSP in client-shared chunks.
z.config({ jitless: true });

const emptyStringToUndefined = (value: unknown) =>
  value === "" ? undefined : value;

const optionalString = z.preprocess(
  emptyStringToUndefined,
  z.string().min(1).optional()
);

const optionalUrl = z.preprocess(
  emptyStringToUndefined,
  z.string().url().optional()
);

const optionalEmail = z.preprocess(
  emptyStringToUndefined,
  z.string().email().optional()
);

const optionalBooleanString = z.preprocess(
  emptyStringToUndefined,
  z.enum(["true", "false"]).optional()
);

export const publicEnvSchema = z
  .object({
    NEXT_PUBLIC_SITE_URL: optionalUrl,
    NEXT_PUBLIC_SUPABASE_URL: optionalUrl,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: optionalString,
    NEXT_PUBLIC_GA_MEASUREMENT_ID: optionalString,
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION: optionalString,
    NEXT_PUBLIC_META_PIXEL_ID: optionalString,
    NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID: optionalString,
    NEXT_PUBLIC_GOOGLE_ADS_ENQUIRY_CONVERSION_LABEL: optionalString,
    NEXT_PUBLIC_GOOGLE_ADS_FEEDBACK_CONVERSION_LABEL: optionalString,
    NEXT_PUBLIC_ANALYTICS_DEBUG: optionalBooleanString,
    NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT: optionalBooleanString
  })
  .strict();

export const serverEnvSchema = publicEnvSchema
  .extend({
    SUPABASE_SERVICE_ROLE_KEY: optionalString,
    CLOUDINARY_CLOUD_NAME: optionalString,
    CLOUDINARY_API_KEY: optionalString,
    CLOUDINARY_API_SECRET: optionalString,
    ENQUIRY_NOTIFICATION_EMAIL: optionalEmail,
    ENQUIRY_SEND_CUSTOMER_CONFIRMATION: optionalBooleanString,
    RESEND_FROM_EMAIL: optionalEmail,
    RESEND_API_KEY: optionalString,
    TURNSTILE_SITE_KEY: optionalString,
    TURNSTILE_SECRET_KEY: optionalString,
    SENTRY_DSN: optionalUrl
  })
  .strict();

export type PublicEnv = z.infer<typeof publicEnvSchema>;
export type ServerEnv = z.infer<typeof serverEnvSchema>;

export function getPublicEnv(source: NodeJS.ProcessEnv = process.env): PublicEnv {
  return publicEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: source.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: source.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_GA_MEASUREMENT_ID: source.NEXT_PUBLIC_GA_MEASUREMENT_ID,
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION:
      source.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    NEXT_PUBLIC_META_PIXEL_ID: source.NEXT_PUBLIC_META_PIXEL_ID,
    NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID:
      source.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID,
    NEXT_PUBLIC_GOOGLE_ADS_ENQUIRY_CONVERSION_LABEL:
      source.NEXT_PUBLIC_GOOGLE_ADS_ENQUIRY_CONVERSION_LABEL,
    NEXT_PUBLIC_GOOGLE_ADS_FEEDBACK_CONVERSION_LABEL:
      source.NEXT_PUBLIC_GOOGLE_ADS_FEEDBACK_CONVERSION_LABEL,
    NEXT_PUBLIC_ANALYTICS_DEBUG: source.NEXT_PUBLIC_ANALYTICS_DEBUG,
    NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT:
      source.NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT
  });
}

export function getServerEnv(source: NodeJS.ProcessEnv = process.env): ServerEnv {
  return serverEnvSchema.parse({
    NEXT_PUBLIC_SITE_URL: source.NEXT_PUBLIC_SITE_URL,
    NEXT_PUBLIC_SUPABASE_URL: source.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: source.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_GA_MEASUREMENT_ID: source.NEXT_PUBLIC_GA_MEASUREMENT_ID,
    NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION:
      source.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION,
    NEXT_PUBLIC_META_PIXEL_ID: source.NEXT_PUBLIC_META_PIXEL_ID,
    NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID:
      source.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID,
    NEXT_PUBLIC_GOOGLE_ADS_ENQUIRY_CONVERSION_LABEL:
      source.NEXT_PUBLIC_GOOGLE_ADS_ENQUIRY_CONVERSION_LABEL,
    NEXT_PUBLIC_GOOGLE_ADS_FEEDBACK_CONVERSION_LABEL:
      source.NEXT_PUBLIC_GOOGLE_ADS_FEEDBACK_CONVERSION_LABEL,
    NEXT_PUBLIC_ANALYTICS_DEBUG: source.NEXT_PUBLIC_ANALYTICS_DEBUG,
    NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT:
      source.NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT,
    SUPABASE_SERVICE_ROLE_KEY: source.SUPABASE_SERVICE_ROLE_KEY,
    CLOUDINARY_CLOUD_NAME: source.CLOUDINARY_CLOUD_NAME,
    CLOUDINARY_API_KEY: source.CLOUDINARY_API_KEY,
    CLOUDINARY_API_SECRET: source.CLOUDINARY_API_SECRET,
    ENQUIRY_NOTIFICATION_EMAIL: source.ENQUIRY_NOTIFICATION_EMAIL,
    ENQUIRY_SEND_CUSTOMER_CONFIRMATION:
      source.ENQUIRY_SEND_CUSTOMER_CONFIRMATION,
    RESEND_FROM_EMAIL: source.RESEND_FROM_EMAIL,
    RESEND_API_KEY: source.RESEND_API_KEY,
    TURNSTILE_SITE_KEY: source.TURNSTILE_SITE_KEY,
    TURNSTILE_SECRET_KEY: source.TURNSTILE_SECRET_KEY,
    SENTRY_DSN: source.SENTRY_DSN
  });
}

export function formatEnvIssues(error: z.ZodError): string {
  return error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("; ");
}
