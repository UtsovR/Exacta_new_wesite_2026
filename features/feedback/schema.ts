import { z } from "zod";
import { normalizeTextInput, truncateText } from "@/lib/security";
import { services } from "@/features/public-content/services";

// Avoid Zod's browser-side eval probe under the production CSP.
z.config({ jitless: true });

const emailSchema = z.string().email("Enter a valid email address.");

const serviceOptions = services.map((service) => ({
  label: service.title,
  value: service.slug
}));

export const feedbackServiceOptions = serviceOptions;

const validServiceSlugs = new Set(serviceOptions.map((service) => service.value));

const optionalText = (maxLength: number) =>
  z
    .string()
    .transform((value) => truncateText(normalizeTextInput(value), maxLength))
    .transform((value) => (value.length > 0 ? value : undefined))
    .optional();

const requiredText = (fieldName: string, minLength: number, maxLength: number) =>
  z
    .string()
    .transform((value) => truncateText(normalizeTextInput(value), maxLength))
    .pipe(
      z
        .string()
        .min(minLength, `${fieldName} is required.`)
        .max(maxLength, `${fieldName} is too long.`)
    );

export const feedbackFormSchema = z
  .object({
    businessName: optionalText(120),
    clientName: requiredText("Client name", 2, 120),
    consentToPublish: z.boolean().refine((value) => value, {
      message: "Consent to publish is required before submitting feedback."
    }),
    email: optionalText(160).refine(
      (value) => value === undefined || emailSchema.safeParse(value).success,
      "Enter a valid email address."
    ),
    honeypot: optionalText(120),
    message: requiredText("Feedback message", 15, 1600),
    phone: optionalText(32).refine(
      (value) => value === undefined || /^[+()\-\s0-9]{8,32}$/.test(value),
      "Enter a valid phone number."
    ),
    rating: z.coerce
      .number()
      .int("Select a whole-star rating.")
      .min(1, "Select a rating.")
      .max(5, "Rating must be between 1 and 5."),
    serviceSlug: requiredText("Service used", 1, 120).refine(
      (value) => validServiceSlugs.has(value),
      "Select a valid service."
    ),
    sourcePage: optionalText(220),
    turnstileToken: optionalText(4096)
  })
  .superRefine((data, context) => {
    if (!data.email && !data.phone) {
      context.addIssue({
        code: "custom",
        message: "Email or phone number is required.",
        path: ["email"]
      });
    }
  });

export type FeedbackFormData = z.infer<typeof feedbackFormSchema>;
export type FeedbackFieldName = keyof FeedbackFormData;

export function createFeedbackFormInput(formData: FormData) {
  return {
    businessName: String(formData.get("businessName") ?? ""),
    clientName: String(formData.get("clientName") ?? ""),
    consentToPublish:
      formData.get("consentToPublish") === "on" ||
      formData.get("consentToPublish") === "true",
    email: String(formData.get("email") ?? ""),
    honeypot: String(formData.get("website") ?? ""),
    message: String(formData.get("message") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    rating: String(formData.get("rating") ?? ""),
    serviceSlug: String(formData.get("serviceSlug") ?? ""),
    sourcePage: String(formData.get("sourcePage") ?? ""),
    turnstileToken: String(formData.get("turnstileToken") ?? "")
  };
}

export function getFeedbackServiceLabel(slug: string) {
  return serviceOptions.find((service) => service.value === slug)?.label ?? slug;
}
