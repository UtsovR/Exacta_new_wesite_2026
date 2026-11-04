export const siteName = "Exacta Web Solution";
export const siteLocale = "en_IN";
export const defaultSiteUrl = "https://www.exactawebsolution.com";
export const defaultSocialImagePath = "/opengraph-image";
export const defaultTwitterImagePath = "/twitter-image";
export const defaultSocialImageAlt =
  "Exacta Web Solution digital growth services preview";

export function getSiteUrl() {
  const configuredUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim();

  if (configuredUrl) {
    try {
      return new URL(configuredUrl);
    } catch {
      // Fall back to a stable canonical base until the production domain is confirmed.
    }
  }

  return new URL(defaultSiteUrl);
}

export function absoluteUrl(path = "/") {
  return new URL(path, getSiteUrl()).toString();
}

export function isConfirmedPublicValue(value?: string | null) {
  if (!value) {
    return false;
  }

  return !/(to be confirmed|pending|placeholder|tbc)/i.test(value);
}
