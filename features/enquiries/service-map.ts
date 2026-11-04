const serviceSlugAliases: Record<string, string[]> = {
  "google-ads": ["google-ads", "google-ads-management"],
  "google-business-profile": [
    "google-business-profile",
    "google-business-profile-management"
  ],
  "graphic-design": ["graphic-design", "professional-graphic-design"],
  "local-ranking": ["local-ranking", "google-local-ranking"],
  "meta-ads": ["meta-ads", "meta-ads-management"],
  "social-media-marketing": [
    "social-media-marketing",
    "social-media-marketing-management"
  ],
  videography: ["videography", "professional-videography"],
  "web-development": ["web-development", "website-development"]
};

export function getServiceSlugAliases(slug: string) {
  return serviceSlugAliases[slug] ?? [slug];
}
