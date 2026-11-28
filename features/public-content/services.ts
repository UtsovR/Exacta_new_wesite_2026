import { serviceOptions } from "./service-options";

export type ServiceDetail = {
  ctaLabel?: string;
  deliverables: string[];
  description: string;
  faqs: Array<{
    answer: string;
    question: string;
  }>;
  href: string;
  problems: string[];
  process: string[];
  relatedSlugs: string[];
  scope: string[];
  seoDescription: string;
  slug: string;
  title: string;
};

type ServiceSlug = (typeof serviceOptions)[number]["value"];
type ServiceContent = Omit<ServiceDetail, "href" | "slug" | "title">;

const content: Record<ServiceSlug, ServiceContent> = {
  "social-media-marketing": {
    deliverables: [
      "Monthly content calendar",
      "Static posts and carousels",
      "Reels and short-form content",
      "Captions and hashtag sets",
      "Profile optimisation",
      "Monthly analytics summary"
    ],
    description:
      "A complete social media management system for Instagram and Facebook, covering strategy, creative assets, publishing support and reporting.",
    faqs: [
      {
        answer:
          "Final posting frequency depends on the selected package and approved content calendar.",
        question: "How many posts are included?"
      },
      {
        answer:
          "Community management can be included if it is part of the approved service scope.",
        question: "Does this include replying to comments?"
      }
    ],
    problems: [
      "Inconsistent posting",
      "Weak brand presentation",
      "Unclear content planning",
      "No regular reporting"
    ],
    process: ["Audit", "Strategy", "Calendar", "Creative", "Approval", "Publishing", "Reporting"],
    relatedSlugs: ["graphic-design", "videography", "meta-ads"],
    scope: [
      "Social media strategy",
      "Content planning",
      "Creative production",
      "Caption writing",
      "Scheduled posting support",
      "Performance review"
    ],
    seoDescription:
      "Social media marketing and management by Exacta Web Solution for Instagram, Facebook, content planning, creative production and reporting."
  },
  "google-business-profile": {
    deliverables: [
      "Created or optimised Google Business Profile",
      "Business information setup",
      "Category and service listing",
      "Media upload plan",
      "Regular update structure",
      "Performance summary where available"
    ],
    description:
      "Google Business Profile setup and management to help local customers find accurate business details, updates and service information.",
    faqs: [
      {
        answer:
          "Profile ownership and verification depend on Google account access and Google review timelines.",
        question: "Can Exacta verify the profile?"
      },
      {
        answer:
          "Yes, media updates can be included after approved images and videos are provided.",
        question: "Can photos and videos be added?"
      }
    ],
    problems: [
      "Incomplete local listing",
      "Incorrect contact details",
      "Low profile activity",
      "Poor service visibility"
    ],
    process: ["Access", "Audit", "Setup", "Optimise", "Publish", "Update", "Report"],
    relatedSlugs: ["local-ranking", "graphic-design", "videography"],
    scope: [
      "Profile creation",
      "Business information setup",
      "Category selection",
      "Service listing",
      "Business description",
      "Update support"
    ],
    seoDescription:
      "Google Business Profile creation and management for local visibility, business information, updates and media optimisation."
  },
  "local-ranking": {
    deliverables: [
      "Local SEO audit",
      "Target keyword list",
      "Google Business Profile optimisation",
      "Citation recommendations",
      "Local landing-page recommendations",
      "Ranking improvement roadmap"
    ],
    description:
      "Local ranking support focused on search visibility, business profile optimisation, keyword direction and local improvement planning.",
    faqs: [
      {
        answer:
          "No. Rankings depend on competition, authority, location, reviews and ongoing optimisation.",
        question: "Can Exacta guarantee first position on Google?"
      },
      {
        answer:
          "Tracking can be added when target locations and keywords are approved.",
        question: "Will rankings be tracked?"
      }
    ],
    problems: [
      "Low local search visibility",
      "Weak keyword targeting",
      "Inconsistent business information",
      "No local improvement roadmap"
    ],
    process: ["Audit", "Keywords", "Competitors", "Profile", "Citations", "Content", "Monitor"],
    relatedSlugs: ["google-business-profile", "web-development", "google-ads"],
    scope: [
      "Local keyword research",
      "Profile optimisation",
      "Competitor analysis",
      "Citation planning",
      "Location-focused content recommendations",
      "Performance monitoring"
    ],
    seoDescription:
      "Google local ranking support with local SEO audits, keywords, profile optimisation and search visibility planning."
  },
  "google-ads": {
    deliverables: [
      "Campaign structure",
      "Keyword plan",
      "Ad copy",
      "Creative asset direction",
      "Conversion tracking recommendations",
      "Performance report"
    ],
    description:
      "Google Ads campaign planning, setup and optimisation for businesses that need high-intent search visibility and measurable enquiry paths.",
    faqs: [
      {
        answer:
          "No. Ad spend is separate from campaign management unless a commercial proposal says otherwise.",
        question: "Is ad budget included?"
      },
      {
        answer:
          "Conversion tracking can be configured when website access and analytics credentials are available.",
        question: "Can conversion tracking be added?"
      }
    ],
    problems: [
      "Unstructured campaigns",
      "Weak keyword targeting",
      "Poor conversion tracking",
      "Unclear ad reporting"
    ],
    process: ["Goal", "Keywords", "Structure", "Copy", "Tracking", "Launch", "Optimise"],
    relatedSlugs: ["web-development", "local-ranking", "graphic-design"],
    scope: [
      "Campaign strategy",
      "Keyword research",
      "Campaign creation",
      "Ad copywriting",
      "Budget planning",
      "Monitoring and optimisation"
    ],
    seoDescription:
      "Google Ads campaign setup, keyword planning, ad copy and optimisation support by Exacta Web Solution."
  },
  "meta-ads": {
    deliverables: [
      "Campaign setup",
      "Audience structure",
      "Ad creative plan",
      "Copy variations",
      "Pixel and tracking recommendations",
      "Performance report"
    ],
    description:
      "Meta Ads campaign setup and optimisation for Facebook and Instagram, covering audiences, creative direction, copy and reporting.",
    faqs: [
      {
        answer:
          "Facebook and Instagram campaigns can be planned together through Meta Ads Manager.",
        question: "Does this cover both Facebook and Instagram?"
      },
      {
        answer:
          "Creative assets can be produced by Exacta when design or video production is included in scope.",
        question: "Can Exacta create the ad visuals?"
      }
    ],
    problems: [
      "Unclear audience targeting",
      "Weak creative testing",
      "Low-quality leads",
      "No campaign learning process"
    ],
    process: ["Goal", "Audience", "Creative", "Copy", "Tracking", "Launch", "Optimise"],
    relatedSlugs: ["social-media-marketing", "graphic-design", "videography"],
    scope: [
      "Audience research",
      "Ad set planning",
      "Campaign setup",
      "Ad copy",
      "Creative direction",
      "Monitoring and optimisation"
    ],
    seoDescription:
      "Meta Ads setup and management for Facebook and Instagram campaigns, audience planning, ad creatives and optimisation."
  },
  "graphic-design": {
    deliverables: [
      "Social media graphics",
      "Promotional posters",
      "Digital banners",
      "Brochures and flyers",
      "Web-optimised assets",
      "Print-ready exports where included"
    ],
    description:
      "Professional graphic design for digital and print campaigns, helping brands communicate clearly across platforms and formats.",
    faqs: [
      {
        answer:
          "Editable source files are included only when they are part of the approved package.",
        question: "Are source files included?"
      },
      {
        answer:
          "Yes, designs can be exported for platform-specific digital or print use.",
        question: "Can assets be prepared for print?"
      }
    ],
    problems: [
      "Inconsistent visual identity",
      "Low-quality campaign assets",
      "Poor platform sizing",
      "Designs that do not support conversion"
    ],
    process: ["Brief", "Direction", "Design", "Review", "Revise", "Export", "Deliver"],
    relatedSlugs: ["social-media-marketing", "meta-ads", "videography"],
    scope: [
      "Poster design",
      "Carousel design",
      "Banner design",
      "Ad creative",
      "Brochure and flyer design",
      "Export preparation"
    ],
    seoDescription:
      "Professional graphic design for social posts, posters, banners, brochures, ad creatives and brand assets."
  },
  "videography": {
    deliverables: [
      "Shot planning",
      "Professional camera shooting",
      "Edited promotional videos",
      "Social media reels",
      "Thumbnails or cover designs",
      "Platform-specific exports"
    ],
    description:
      "Professional videography for business promotions, reels, product content and platform-ready video assets.",
    faqs: [
      {
        answer:
          "The final resolution depends on the approved production scope and delivery requirements.",
        question: "Can videos be delivered in 4K?"
      },
      {
        answer:
          "Script and concept support can be included during pre-production.",
        question: "Can Exacta help with the video concept?"
      }
    ],
    problems: [
      "Low-quality video presence",
      "Weak content hooks",
      "Poor lighting or audio planning",
      "No platform-ready exports"
    ],
    process: ["Concept", "Script", "Shoot", "Edit", "Colour", "Review", "Export"],
    relatedSlugs: ["social-media-marketing", "graphic-design", "meta-ads"],
    scope: [
      "Concept development",
      "Shot planning",
      "Professional shooting",
      "Video editing",
      "Colour correction",
      "Platform exports"
    ],
    seoDescription:
      "Professional videography for promotional videos, reels, business shoots, editing and platform-ready exports."
  },
  "web-development": {
    deliverables: [
      "Responsive website",
      "Custom UI/UX",
      "Backend or database integration where required",
      "Contact and enquiry forms",
      "Admin access where applicable",
      "Basic SEO and deployment support"
    ],
    description:
      "Custom website design and development for businesses that need a fast, responsive, secure and conversion-focused digital platform.",
    faqs: [
      {
        answer:
          "One year of maintenance is included only as defined in the commercial agreement.",
        question: "Is one year of maintenance included?"
      },
      {
        answer:
          "Basic on-page SEO can be included, while full SEO campaigns require a defined scope.",
        question: "Does website development include SEO?"
      }
    ],
    problems: [
      "Outdated website experience",
      "Poor mobile usability",
      "Missing enquiry system",
      "Weak technical SEO foundation"
    ],
    process: ["Requirements", "UX", "Design", "Development", "QA", "Deploy", "Maintain"],
    relatedSlugs: ["local-ranking", "google-ads", "graphic-design"],
    scope: [
      "Requirement analysis",
      "UI/UX planning",
      "Responsive development",
      "Backend integration",
      "Security configuration",
      "Deployment support"
    ],
    seoDescription:
      "Website design and development with responsive UI, backend integration, enquiry forms, basic SEO and deployment support."
  }
};

export const services: ServiceDetail[] = serviceOptions.map(({ value: slug, label: title }) => ({
  ...content[slug],
  href: `/services/${slug}`,
  slug,
  title
}));

export function getServiceBySlug(slug: string) {
  return services.find((service) => service.slug === slug);
}
