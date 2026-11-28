import { z } from "zod";
import { normalizeTextInput, truncateText } from "@/lib/security";
import { serviceOptions } from "@/features/public-content/service-options";

// Avoid Zod's browser-side eval probe under the production CSP.
z.config({ jitless: true });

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

function normalizeEnquiryText(value: string, maxLength: number) {
  // A length limit can split an emoji between its two UTF-16 code units.
  return truncateText(normalizeTextInput(value), maxLength).replace(/[\uD800-\uDBFF]$/u, "");
}

const optionalText = (maxLength: number) =>
  z
    .string()
    .transform((value) => normalizeEnquiryText(value, maxLength))
    .transform((value) => (value.length > 0 ? value : undefined))
    .optional();

const requiredText = (fieldName: string, minLength: number, maxLength: number) =>
  z
    .string()
    .transform((value) => normalizeEnquiryText(value, maxLength))
    .pipe(
      z
        .string()
        .min(minLength, `${fieldName} is required.`)
        .max(maxLength, `${fieldName} is too long.`)
    );

const validServiceSlugs = new Set<string>(serviceOptions.map((service) => service.value));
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
  )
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
    phone: String(formData.get("phone") ?? ""),
    preferredCommunicationMethod: String(
      formData.get("preferredCommunicationMethod") ?? ""
    ),
    projectDescription: String(formData.get("projectDescription") ?? ""),
    serviceSlug: String(formData.get("serviceSlug") ?? "")
  };
}

export function getServiceLabel(slug: string) {
  return serviceOptions.find((service) => service.value === slug)?.label ?? slug;
}
