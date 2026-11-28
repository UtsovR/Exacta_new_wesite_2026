"use client";

import type { FormEvent } from "react";
import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui";
import { WhatsAppIcon } from "@/components/ui/WhatsAppIcon";
import {
  budgetRangeOptions,
  communicationMethodOptions,
  createEnquiryFormInput,
  enquiryFormSchema,
  enquiryServiceOptions,
  type EnquiryFieldName
} from "@/features/enquiries/schema";
import { createEnquiryWhatsAppUrl } from "@/features/enquiries/whatsapp";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { Checkbox } from "./Checkbox";
import { FormField } from "./FormField";
import { Input } from "./Input";
import { Select } from "./Select";
import { Textarea } from "./Textarea";
import { ValidationMessage } from "./ValidationMessage";

type FieldErrors = Partial<Record<EnquiryFieldName, string[]>>;

const enquiryFieldFocusOrder: EnquiryFieldName[] = [
  "fullName",
  "phone",
  "email",
  "serviceSlug",
  "projectDescription",
  "consent",
  "businessName",
  "city",
  "budgetRange",
  "preferredCommunicationMethod",
  "expectedStartDate"
];

// Keep the submit button disabled until the client can intercept form submission.
const subscribeToHydration = () => () => {};

export function EnquiryForm() {
  const canSubmit = useSyncExternalStore(subscribeToHydration, () => true, () => false);
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});

  function getError(field: EnquiryFieldName) {
    return clientErrors[field]?.[0];
  }

  function fieldProps(
    field: EnquiryFieldName,
    id: string,
    describedBy?: string
  ) {
    const error = getError(field);
    const descriptions = [describedBy, error ? `${id}-error` : undefined]
      .filter(Boolean)
      .join(" ");

    return {
      "aria-describedby": descriptions || undefined,
      "aria-invalid": Boolean(error)
    };
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const parsed = enquiryFormSchema.safeParse(createEnquiryFormInput(formData));

    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      setClientErrors(errors);

      const firstInvalidName =
        enquiryFieldFocusOrder.find((field) => errors[field]?.length) ??
        Object.keys(errors)[0];
      if (firstInvalidName) {
        event.currentTarget
          .querySelector<HTMLElement>(`[name="${firstInvalidName}"]`)
          ?.focus();
      }

      return;
    }

    setClientErrors({});
    window.open(createEnquiryWhatsAppUrl(parsed.data), "_blank", "noopener,noreferrer");
    trackAnalyticsEvent("whatsapp_click", {
      form_type: "enquiry",
      page_path: window.location.pathname
    });
  }

  return (
    <form
      aria-label="Get in Touch enquiry form"
      className="internal-form internal-form--grid enquiry-form"
      data-enquiry-form
      noValidate
      onSubmit={handleSubmit}
    >
      <FormField
        error={getError("fullName")}
        id="fullName"
        label="Full name"
        required
      >
        <Input
          autoComplete="name"
          id="fullName"
          name="fullName"
          placeholder="Your name"
          required
          {...fieldProps("fullName", "fullName")}
        />
      </FormField>
      <FormField
        error={getError("businessName")}
        id="businessName"
        label="Business name"
      >
        <Input
          autoComplete="organization"
          id="businessName"
          name="businessName"
          placeholder="Business or organisation"
          {...fieldProps("businessName", "businessName")}
        />
      </FormField>
      <FormField error={getError("phone")} id="phone" label="Phone number" required>
        <Input
          autoComplete="tel"
          id="phone"
          name="phone"
          placeholder="+91 98765 43210"
          required
          {...fieldProps("phone", "phone")}
        />
      </FormField>
      <FormField error={getError("email")} id="email" label="Email address" required>
        <Input
          autoComplete="email"
          id="email"
          name="email"
          placeholder="you@example.com"
          required
          type="email"
          {...fieldProps("email", "email")}
        />
      </FormField>
      <FormField error={getError("city")} id="city" label="City">
        <Input
          autoComplete="address-level2"
          id="city"
          name="city"
          placeholder="City"
          {...fieldProps("city", "city")}
        />
      </FormField>
      <FormField
        error={getError("serviceSlug")}
        id="serviceSlug"
        label="Required service"
        required
      >
        <Select
          id="serviceSlug"
          name="serviceSlug"
          options={enquiryServiceOptions}
          placeholder="Select a service"
          required
          {...fieldProps("serviceSlug", "serviceSlug")}
        />
      </FormField>
      <FormField
        error={getError("budgetRange")}
        id="budgetRange"
        label="Estimated budget range"
      >
        <Select
          id="budgetRange"
          name="budgetRange"
          options={[...budgetRangeOptions]}
          placeholder="Select budget range"
          {...fieldProps("budgetRange", "budgetRange")}
        />
      </FormField>
      <FormField
        error={getError("preferredCommunicationMethod")}
        id="preferredCommunicationMethod"
        label="Preferred communication"
      >
        <Select
          id="preferredCommunicationMethod"
          name="preferredCommunicationMethod"
          options={[...communicationMethodOptions]}
          placeholder="Select method"
          {...fieldProps(
            "preferredCommunicationMethod",
            "preferredCommunicationMethod"
          )}
        />
      </FormField>
      <FormField
        error={getError("expectedStartDate")}
        id="expectedStartDate"
        label="Expected start date"
      >
        <Input
          id="expectedStartDate"
          name="expectedStartDate"
          type="date"
          {...fieldProps("expectedStartDate", "expectedStartDate")}
        />
      </FormField>
      <FormField
        className="internal-form__full"
        error={getError("projectDescription")}
        hint="Include your goals, current challenge, services needed and any launch timing."
        id="projectDescription"
        label="Project description"
        required
      >
        <Textarea
          id="projectDescription"
          name="projectDescription"
          placeholder="Tell us what you want to build or improve."
          required
          {...fieldProps(
            "projectDescription",
            "projectDescription",
            "projectDescription-hint"
          )}
        />
      </FormField>

      <div className="internal-form__full">
        <Checkbox
          id="consent"
          label="I consent to Exacta Web Solution contacting me about this enquiry."
          name="consent"
          required
          {...fieldProps("consent", "consent")}
        />
        {getError("consent") ? (
          <ValidationMessage id="consent-error">
            {getError("consent")}
          </ValidationMessage>
        ) : null}
      </div>

      <p className="internal-form__full enquiry-form__handoff-note" id="enquiry-handoff-note">
        Your enquiry will open in WhatsApp so you can review it and tap Send.
      </p>
      <Button
        aria-describedby="enquiry-handoff-note"
        className="internal-form__full"
        data-enquiry-submit
        disabled={!canSubmit}
        leadingIcon={<WhatsAppIcon />}
        type="submit"
      >
        Send Enquiry via WhatsApp
      </Button>
    </form>
  );
}
