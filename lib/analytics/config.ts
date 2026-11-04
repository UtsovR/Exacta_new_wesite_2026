"use client";

const enabledValues = new Set(["1", "true", "yes"]);

function isEnabled(value?: string) {
  return value ? enabledValues.has(value.toLowerCase()) : false;
}

export type AnalyticsConfig = {
  debug: boolean;
  gaMeasurementId?: string;
  googleAdsConversionId?: string;
  googleAdsEnquiryConversionLabel?: string;
  googleAdsFeedbackConversionLabel?: string;
  metaPixelId?: string;
  requiresConsent: boolean;
};

export function getAnalyticsConfig(): AnalyticsConfig {
  return {
    debug: isEnabled(process.env.NEXT_PUBLIC_ANALYTICS_DEBUG),
    gaMeasurementId: process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID,
    googleAdsConversionId: process.env.NEXT_PUBLIC_GOOGLE_ADS_CONVERSION_ID,
    googleAdsEnquiryConversionLabel:
      process.env.NEXT_PUBLIC_GOOGLE_ADS_ENQUIRY_CONVERSION_LABEL,
    googleAdsFeedbackConversionLabel:
      process.env.NEXT_PUBLIC_GOOGLE_ADS_FEEDBACK_CONVERSION_LABEL,
    metaPixelId: process.env.NEXT_PUBLIC_META_PIXEL_ID,
    requiresConsent: isEnabled(process.env.NEXT_PUBLIC_ANALYTICS_REQUIRE_CONSENT)
  };
}
