"use client";

import Script from "next/script";
import type { FormEvent } from "react";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button, Toast } from "@/components/ui";
import { submitEnquiry } from "@/features/enquiries/actions";
import { initialEnquiryActionState } from "@/features/enquiries/state";
import {
  budgetRangeOptions,
  communicationMethodOptions,
  createEnquiryFormInput,
  enquiryFormSchema,
  enquiryServiceOptions,
  type EnquiryFieldName
} from "@/features/enquiries/schema";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { Checkbox } from "./Checkbox";
import { FormField } from "./FormField";
import { Input } from "./Input";
import { Select } from "./Select";
import { Textarea } from "./Textarea";
import { ValidationMessage } from "./ValidationMessage";

declare global {
  interface Window {
    onExactaTurnstileSuccess?: (token: string) => void;
  }
}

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
  "expectedStartDate",
  "turnstileToken"
];

type SourceFields = {
  sourcePage: string;
  utmCampaign: string;
  utmMedium: string;
  utmSource: string;
};

export type EnquiryFormProps = {
  turnstileSiteKey?: string;
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      className="internal-form__full"
      data-enquiry-submit
      disabled={pending}
      type="submit"
    >
      {pending ? "Submitting Enquiry..." : "Submit Enquiry"}
    </Button>
  );
}

export function EnquiryForm({ turnstileSiteKey }: EnquiryFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState(
    submitEnquiry,
    initialEnquiryActionState
  );
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  const [sourceFields, setSourceFields] = useState<SourceFields>({
    sourcePage: "/get-in-touch",
    utmCampaign: "",
    utmMedium: "",
    utmSource: ""
  });
  const [clientFormError, setClientFormError] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const url = new URL(window.location.href);
      setSourceFields({
        sourcePage: `${url.pathname}${url.search}`,
        utmCampaign: url.searchParams.get("utm_campaign") ?? "",
        utmMedium: url.searchParams.get("utm_medium") ?? "",
        utmSource: url.searchParams.get("utm_source") ?? ""
      });
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (state.status === "success") {
      trackAnalyticsEvent("enquiry_submit_success", {
        form_type: "enquiry",
        page_path: window.location.pathname,
        status: "success"
      });

      const timeoutId = window.setTimeout(() => {
        formRef.current?.reset();
        setClientErrors({});
        setClientFormError("");
        setTurnstileToken("");
      }, 0);

      return () => window.clearTimeout(timeoutId);
    }

    return undefined;
  }, [state.status]);

  useEffect(() => {
    if (!turnstileSiteKey) {
      return;
    }

    window.onExactaTurnstileSuccess = (token: string) => {
      setTurnstileToken(token);
    };

    return () => {
      delete window.onExactaTurnstileSuccess;
    };
  }, [turnstileSiteKey]);

  function getError(field: EnquiryFieldName) {
    return clientErrors[field]?.[0] ?? state.fieldErrors?.[field]?.[0];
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
    const formData = new FormData(event.currentTarget);
    const parsed = enquiryFormSchema.safeParse(createEnquiryFormInput(formData));

    if (!parsed.success) {
      event.preventDefault();
      const errors = parsed.error.flatten().fieldErrors;
      setClientErrors(errors);
      setClientFormError("");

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

    const signature = [
      parsed.data.email.toLowerCase(),
      parsed.data.phone,
      parsed.data.serviceSlug,
      parsed.data.projectDescription
    ].join("|");
    const now = Date.now();
    const previousSubmission = window.sessionStorage.getItem(
      "exacta:last-enquiry-submission"
    );
    const previous = previousSubmission
      ? (JSON.parse(previousSubmission) as {
          signature?: string;
          submittedAt?: number;
        })
      : null;

    if (
      previous?.signature === signature &&
      previous.submittedAt &&
      now - previous.submittedAt < 2 * 60 * 1000
    ) {
      event.preventDefault();
      setClientErrors({});
      setClientFormError(
        "This enquiry was submitted very recently. Please wait before trying again."
      );
      return;
    }

    window.sessionStorage.setItem(
      "exacta:last-enquiry-submission",
      JSON.stringify({
        signature,
        submittedAt: now
      })
    );
    setClientErrors({});
    setClientFormError("");
  }

  const visibleStatus = clientFormError
    ? {
        message: clientFormError,
        status: "error" as const
      }
    : state;

  return (
    <form
      action={formAction}
      aria-label="Get in Touch enquiry form"
      className="internal-form internal-form--grid enquiry-form"
      data-enquiry-form
      noValidate
      onSubmit={handleSubmit}
      ref={formRef}
    >
      {turnstileSiteKey ? (
        <Script
          src="https://challenges.cloudflare.com/turnstile/v0/api.js"
          strategy="afterInteractive"
        />
      ) : null}

      {visibleStatus.status !== "idle" ? (
        <div className="internal-form__full">
          <Toast
            data-enquiry-status={visibleStatus.status}
            title={
              visibleStatus.status === "success"
                ? "Enquiry received"
                : "Enquiry not submitted"
            }
            tone={visibleStatus.status === "success" ? "success" : "danger"}
          >
            <p>{visibleStatus.message}</p>
            {"enquiryNumber" in visibleStatus && visibleStatus.enquiryNumber ? (
              <p>Reference: {visibleStatus.enquiryNumber}</p>
            ) : null}
          </Toast>
        </div>
      ) : null}

      <div className="enquiry-form__honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          autoComplete="off"
          id="website"
          name="website"
          tabIndex={-1}
          type="text"
        />
      </div>

      <input name="sourcePage" type="hidden" value={sourceFields.sourcePage} />
      <input name="utmSource" type="hidden" value={sourceFields.utmSource} />
      <input name="utmMedium" type="hidden" value={sourceFields.utmMedium} />
      <input name="utmCampaign" type="hidden" value={sourceFields.utmCampaign} />
      <input name="turnstileToken" type="hidden" value={turnstileToken} />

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

      {turnstileSiteKey ? (
        <div className="internal-form__full enquiry-form__turnstile">
          <div
            className="cf-turnstile"
            data-callback="onExactaTurnstileSuccess"
            data-sitekey={turnstileSiteKey}
          />
          {getError("turnstileToken") ? (
            <ValidationMessage id="turnstileToken-error">
              {getError("turnstileToken")}
            </ValidationMessage>
          ) : null}
        </div>
      ) : (
        <p className="internal-form__full enquiry-form__security-note">
          Cloudflare Turnstile will activate after site credentials are configured.
        </p>
      )}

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

      <SubmitButton />
    </form>
  );
}
