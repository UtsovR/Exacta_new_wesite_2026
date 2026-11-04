"use client";

import { getAnalyticsConfig } from "./config";

export type AnalyticsEventName =
  | "email_click"
  | "enquiry_submit_success"
  | "feedback_submit_success"
  | "form_start"
  | "get_in_touch_click"
  | "map_direction_click"
  | "page_view"
  | "phone_click"
  | "portfolio_interaction"
  | "service_page_view"
  | "video_engagement"
  | "whatsapp_click";

export type AnalyticsEventPayload = Partial<{
  category: string;
  destination: string;
  form_type: "enquiry" | "feedback";
  href: string;
  label: string;
  method: string;
  page_location: string;
  page_path: string;
  page_title: string;
  portfolio_category: string;
  project_slug: string;
  service_slug: string;
  status: "success";
  value: string | number | boolean;
  video_action: "play" | "pause" | "ended";
  video_label: string;
}>;

export type AnalyticsDebugEvent = {
  name: AnalyticsEventName;
  payload: AnalyticsEventPayload;
  timestamp: string;
};

declare global {
  interface Window {
    __exactaAnalyticsEvents?: AnalyticsDebugEvent[];
    dataLayer?: unknown[];
    fbq?: (...args: unknown[]) => void;
    gtag?: (...args: unknown[]) => void;
  }
}

const allowedPayloadKeys = new Set<keyof AnalyticsEventPayload>([
  "category",
  "destination",
  "form_type",
  "href",
  "label",
  "method",
  "page_location",
  "page_path",
  "page_title",
  "portfolio_category",
  "project_slug",
  "service_slug",
  "status",
  "value",
  "video_action",
  "video_label"
]);

export function sanitizeAnalyticsPayload(
  payload: Record<string, unknown> = {}
): AnalyticsEventPayload {
  return Object.fromEntries(
    Object.entries(payload)
      .filter(([key]) => allowedPayloadKeys.has(key as keyof AnalyticsEventPayload))
      .filter(([, value]) =>
        ["boolean", "number", "string"].includes(typeof value)
      )
  ) as AnalyticsEventPayload;
}

export function trackAnalyticsEvent(
  name: AnalyticsEventName,
  payload: Record<string, unknown> = {}
) {
  if (typeof window === "undefined") {
    return;
  }

  const safePayload = sanitizeAnalyticsPayload(payload);
  const debugEvent: AnalyticsDebugEvent = {
    name,
    payload: safePayload,
    timestamp: new Date().toISOString()
  };

  window.__exactaAnalyticsEvents = window.__exactaAnalyticsEvents ?? [];
  window.__exactaAnalyticsEvents.push(debugEvent);

  window.dataLayer?.push({
    event: name,
    ...safePayload
  });

  window.gtag?.("event", name, safePayload);

  if (name === "enquiry_submit_success") {
    const config = getAnalyticsConfig();
    window.gtag?.("event", "generate_lead", safePayload);
    if (
      config.googleAdsConversionId &&
      config.googleAdsEnquiryConversionLabel
    ) {
      window.gtag?.("event", "conversion", {
        send_to: `${config.googleAdsConversionId}/${config.googleAdsEnquiryConversionLabel}`
      });
    }
    window.fbq?.("track", "Lead", {
      content_name: "Enquiry form",
      content_category: safePayload.form_type
    });
  }

  if (name === "feedback_submit_success") {
    const config = getAnalyticsConfig();
    window.gtag?.("event", "submit_review", safePayload);
    if (
      config.googleAdsConversionId &&
      config.googleAdsFeedbackConversionLabel
    ) {
      window.gtag?.("event", "conversion", {
        send_to: `${config.googleAdsConversionId}/${config.googleAdsFeedbackConversionLabel}`
      });
    }
  }
}

export function resetAnalyticsDebugEvents() {
  if (typeof window !== "undefined") {
    window.__exactaAnalyticsEvents = [];
  }
}
