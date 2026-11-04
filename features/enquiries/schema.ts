import { z } from "zod";
import { normalizeTextInput, truncateText } from "@/lib/security";
import { services } from "@/features/public-content/services";

// Avoid Zod's browser-side eval probe under the production CSP.
z.config({ jitless: true });

const serviceOptions = services.map((service) => ({
  label: service.title,
  value: service.slug
}));

export const enquiryServiceOptions = serviceOptions;

export const budgetRangeOptions = [
  { label: "To be discussed", value: "to-be-discussed" },
  { label: "Under Rs. 25,000", value: "under-25000" },
  { label: "Rs. 25,000 - Rs. 50,000", value: "25000-50000" },
  { label: "Rs. 50,000 - Rs. 1,00,000", value: "50000-100000" },
  { label: "Above Rs. 1,00,000", value: "above-100000" },
  { label: "Custom scope", value: "custom-scope" }
] as const;

export const communicationMethodOptions = [
  { label: "Phone", value: "phone" },
  { label: "Email", value: "email" },
  { label: "WhatsApp", value: "whatsapp" }
] as const;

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

const validServiceSlugs = new Set(serviceOptions.map((service) => service.value));
const validBudgetRanges: ReadonlySet<string> = new Set(
  budgetRangeOptions.map((option) => option.value)
);
const validCommunicationMethods: ReadonlySet<string> = new Set(
  communicationMethodOptions.map((option) => option.value)
);

export const enquiryFormSchema = z.object({
  budgetRange: optionalText(80).refine(
    (value) => value === undefined || validBudgetRanges.has(value),
    "Select a valid budget range."
  ),
  businessName: optionalText(120),
  city: optionalText(80),
  consent: z.boolean().refine((value) => value, {
    message: "Consent is required before submitting the enquiry."
  }),
  email: requiredText("Email address", 1, 160).pipe(
    z.string().email("Enter a valid email address.")
  ),
  expectedStartDate: optionalText(20).refine(
    (value) => value === undefined || /^\d{4}-\d{2}-\d{2}$/.test(value),
    "Enter a valid expected start date."
  ),
  fullName: requiredText("Full name", 2, 120),
  honeypot: optionalText(120),
  phone: requiredText("Phone number", 8, 32).refine(
    (value) => /^[+()\-\s0-9]{8,32}$/.test(value),
    "Enter a valid phone number."
  ),
  preferredCommunicationMethod: optionalText(40).refine(
    (value) => value === undefined || validCommunicationMethods.has(value),
    "Select a valid communication method."
  ),
  projectDescription: requiredText("Project description", 20, 1600),
  serviceSlug: requiredText("Required service", 1, 120).refine(
    (value) => validServiceSlugs.has(value),
    "Select a valid service."
  ),
  sourcePage: optionalText(220),
  turnstileToken: optionalText(4096),
  utmCampaign: optionalText(120),
  utmMedium: optionalText(120),
  utmSource: optionalText(120)
});

export type EnquiryFormData = z.infer<typeof enquiryFormSchema>;
export type EnquiryFieldName = keyof EnquiryFormData;

export function createEnquiryFormInput(formData: FormData) {
  return {
    budgetRange: String(formData.get("budgetRange") ?? ""),
    businessName: String(formData.get("businessName") ?? ""),
    city: String(formData.get("city") ?? ""),
    consent: formData.get("consent") === "on" || formData.get("consent") === "true",
    email: String(formData.get("email") ?? ""),
    expectedStartDate: String(formData.get("expectedStartDate") ?? ""),
    fullName: String(formData.get("fullName") ?? ""),
    honeypot: String(formData.get("website") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    preferredCommunicationMethod: String(
      formData.get("preferredCommunicationMethod") ?? ""
    ),
    projectDescription: String(formData.get("projectDescription") ?? ""),
    serviceSlug: String(formData.get("serviceSlug") ?? ""),
    sourcePage: String(formData.get("sourcePage") ?? ""),
    turnstileToken: String(formData.get("turnstileToken") ?? ""),
    utmCampaign: String(formData.get("utmCampaign") ?? ""),
    utmMedium: String(formData.get("utmMedium") ?? ""),
    utmSource: String(formData.get("utmSource") ?? "")
  };
}

export function getServiceLabel(slug: string) {
  return serviceOptions.find((service) => service.value === slug)?.label ?? slug;
}
