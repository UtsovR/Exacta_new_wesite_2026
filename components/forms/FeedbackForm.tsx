"use client";

import Script from "next/script";
import type { FormEvent } from "react";
import { useActionState, useEffect, useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button, Toast } from "@/components/ui";
import { submitFeedback } from "@/features/feedback/actions";
import { initialFeedbackActionState } from "@/features/feedback/state";
import {
  createFeedbackFormInput,
  feedbackFormSchema,
  feedbackServiceOptions,
  type FeedbackFieldName
} from "@/features/feedback/schema";
import { trackAnalyticsEvent } from "@/lib/analytics";
import { Checkbox } from "./Checkbox";
import { FormField } from "./FormField";
import { Input } from "./Input";
import { Select } from "./Select";
import { StarRatingInput } from "./StarRatingInput";
import { Textarea } from "./Textarea";
import { ValidationMessage } from "./ValidationMessage";

declare global {
  interface Window {
    onExactaFeedbackTurnstileSuccess?: (token: string) => void;
  }
}

type FieldErrors = Partial<Record<FeedbackFieldName, string[]>>;

const feedbackFieldFocusOrder: FeedbackFieldName[] = [
  "clientName",
  "serviceSlug",
  "rating",
  "message",
  "consentToPublish",
  "businessName",
  "email",
  "phone",
  "turnstileToken"
];

export type FeedbackFormProps = {
  turnstileSiteKey?: string;
};

function SubmitButton() {
  const { pending } = useFormStatus();

  return (
    <Button
      className="internal-form__full"
      data-feedback-submit
      disabled={pending}
      type="submit"
    >
      {pending ? "Submitting Feedback..." : "Submit Feedback"}
    </Button>
  );
}

export function FeedbackForm({ turnstileSiteKey }: FeedbackFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction] = useActionState(
    submitFeedback,
    initialFeedbackActionState
  );
  const [clientErrors, setClientErrors] = useState<FieldErrors>({});
  const [clientFormError, setClientFormError] = useState("");
  const [rating, setRating] = useState(0);
  const [sourcePage, setSourcePage] = useState("/feedback");
  const [turnstileToken, setTurnstileToken] = useState("");

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      const url = new URL(window.location.href);
      setSourcePage(`${url.pathname}${url.search}`);
    }, 0);

    return () => window.clearTimeout(timeoutId);
  }, []);

  useEffect(() => {
    if (state.status === "success") {
      trackAnalyticsEvent("feedback_submit_success", {
        form_type: "feedback",
        page_path: window.location.pathname,
        status: "success"
      });

      const timeoutId = window.setTimeout(() => {
        formRef.current?.reset();
        setClientErrors({});
        setClientFormError("");
        setRating(0);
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

    window.onExactaFeedbackTurnstileSuccess = (token: string) => {
      setTurnstileToken(token);
    };

    return () => {
      delete window.onExactaFeedbackTurnstileSuccess;
    };
  }, [turnstileSiteKey]);

  function getError(field: FeedbackFieldName) {
    return clientErrors[field]?.[0] ?? state.fieldErrors?.[field]?.[0];
  }

  function fieldProps(
    field: FeedbackFieldName,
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

  function focusFirstInvalidField(
    form: HTMLFormElement,
    firstInvalidName?: string
  ) {
    if (!firstInvalidName) {
      return;
    }

    if (firstInvalidName === "rating") {
      form.querySelector<HTMLElement>("[data-feedback-rating-button]")?.focus();
      return;
    }

    form.querySelector<HTMLElement>(`[name="${firstInvalidName}"]`)?.focus();
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    const formData = new FormData(event.currentTarget);
    const parsed = feedbackFormSchema.safeParse(createFeedbackFormInput(formData));

    if (!parsed.success) {
      event.preventDefault();
      const errors = parsed.error.flatten().fieldErrors;
      setClientErrors(errors);
      setClientFormError("");
      focusFirstInvalidField(
        event.currentTarget,
        feedbackFieldFocusOrder.find((field) => errors[field]?.length) ??
          Object.keys(errors)[0]
      );
      return;
    }

    const signature = [
      parsed.data.email?.toLowerCase() ?? "",
      parsed.data.phone ?? "",
      parsed.data.serviceSlug,
      parsed.data.rating,
      parsed.data.message
    ].join("|");
    const now = Date.now();
    const previousSubmission = window.sessionStorage.getItem(
      "exacta:last-feedback-submission"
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
        "This feedback was submitted very recently. Please wait before trying again."
      );
      return;
    }

    window.sessionStorage.setItem(
      "exacta:last-feedback-submission",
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
      aria-label="Client feedback form"
      className="internal-form internal-form--grid feedback-form"
      data-feedback-form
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
            data-feedback-status={visibleStatus.status}
            title={
              visibleStatus.status === "success"
                ? "Feedback received"
                : "Feedback not submitted"
            }
            tone={visibleStatus.status === "success" ? "success" : "danger"}
          >
            <p>{visibleStatus.message}</p>
          </Toast>
        </div>
      ) : null}

      <div className="feedback-form__honeypot" aria-hidden="true">
        <label htmlFor="website">Website</label>
        <input
          autoComplete="off"
          id="website"
          name="website"
          tabIndex={-1}
          type="text"
        />
      </div>

      <input name="sourcePage" type="hidden" value={sourcePage} />
      <input name="turnstileToken" type="hidden" value={turnstileToken} />

      <FormField
        error={getError("clientName")}
        id="clientName"
        label="Client name"
        required
      >
        <Input
          autoComplete="name"
          id="clientName"
          name="clientName"
          placeholder="Your name"
          required
          {...fieldProps("clientName", "clientName")}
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
      <FormField
        error={getError("email")}
        hint="Provide either email or phone so the feedback can be verified internally."
        id="email"
        label="Email address"
      >
        <Input
          autoComplete="email"
          id="email"
          name="email"
          placeholder="you@example.com"
          type="email"
          {...fieldProps("email", "email", "email-hint")}
        />
      </FormField>
      <FormField error={getError("phone")} id="phone" label="Phone number">
        <Input
          autoComplete="tel"
          id="phone"
          name="phone"
          placeholder="+91 98765 43210"
          {...fieldProps("phone", "phone")}
        />
      </FormField>
      <FormField
        error={getError("serviceSlug")}
        id="serviceSlug"
        label="Service used"
        required
      >
        <Select
          id="serviceSlug"
          name="serviceSlug"
          options={feedbackServiceOptions}
          placeholder="Select a service"
          required
          {...fieldProps("serviceSlug", "serviceSlug")}
        />
      </FormField>

      <div className="ui-form-field">
        <label className="ui-form-field__label" id="rating-label">
          <span>Rating</span>
          <span aria-hidden="true"> *</span>
        </label>
        <StarRatingInput
          describedBy={getError("rating") ? "rating-error" : undefined}
          error={Boolean(getError("rating"))}
          id="rating"
          labelledBy="rating-label"
          name="rating"
          onChange={setRating}
          required
          value={rating}
        />
        {getError("rating") ? (
          <ValidationMessage id="rating-error">
            {getError("rating")}
          </ValidationMessage>
        ) : null}
      </div>

      <FormField
        className="internal-form__full"
        error={getError("message")}
        id="message"
        label="Feedback message"
        required
      >
        <Textarea
          id="message"
          name="message"
          placeholder="Share what Exacta worked on and how the experience felt."
          required
          {...fieldProps("message", "message")}
        />
      </FormField>

      {turnstileSiteKey ? (
        <div className="internal-form__full feedback-form__turnstile">
          <div
            className="cf-turnstile"
            data-callback="onExactaFeedbackTurnstileSuccess"
            data-sitekey={turnstileSiteKey}
          />
          {getError("turnstileToken") ? (
            <ValidationMessage id="turnstileToken-error">
              {getError("turnstileToken")}
            </ValidationMessage>
          ) : null}
        </div>
      ) : (
        <p className="internal-form__full feedback-form__security-note">
          Cloudflare Turnstile will activate after site credentials are configured.
        </p>
      )}

      <div className="internal-form__full">
        <Checkbox
          id="consentToPublish"
          label="I allow Exacta Web Solution to review this feedback and publish it as an approved testimonial."
          name="consentToPublish"
          required
          {...fieldProps("consentToPublish", "consentToPublish")}
        />
        {getError("consentToPublish") ? (
          <ValidationMessage id="consentToPublish-error">
            {getError("consentToPublish")}
          </ValidationMessage>
        ) : null}
      </div>

      <SubmitButton />
    </form>
  );
}
