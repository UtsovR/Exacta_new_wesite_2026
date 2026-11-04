import type { Metadata } from "next";
import type { PortfolioProject } from "@/features/portfolio";
import type { ServiceDetail } from "@/features/public-content";
import {
  absoluteUrl,
  defaultSocialImageAlt,
  defaultSocialImagePath,
  defaultTwitterImagePath,
  getSiteUrl,
  siteLocale,
  siteName
} from "./config";

export type PublicPageSeoKey =
  | "home"
  | "about"
  | "services"
  | "work"
  | "caseStudies"
  | "process"
  | "team"
  | "directorsDesk"
  | "feedback"
  | "contact"
  | "getInTouch"
  | "privacy"
  | "terms";

export type PublicPageSeo = {
  description: string;
  path: string;
  priority: number;
  title: string;
};

export const publicPageSeo: Record<PublicPageSeoKey, PublicPageSeo> = {
  home: {
    description:
      "Exacta Web Solution helps businesses build digital identity, websites, social media, local visibility, advertising and creative assets for measurable growth.",
    path: "/",
    priority: 1,
    title: "Digital Marketing and Web Development Agency in Kolkata"
  },
  about: {
    description:
      "Learn about Exacta Web Solution, a practical digital team connecting website development, creative production and campaign execution.",
    path: "/about",
    priority: 0.78,
    title: "About Exacta Web Solution"
  },
  services: {
    description:
      "Explore Exacta Web Solution services for social media, Google Business Profile, local ranking, Google Ads, Meta Ads, design, video and websites.",
    path: "/services",
    priority: 0.95,
    title: "Digital Marketing and Web Development Services"
  },
  work: {
    description:
      "View Exacta Web Solution portfolio placeholders and approved case-study structures for websites, campaigns, creative assets and local visibility work.",
    path: "/work",
    priority: 0.82,
    title: "Selected Work and Portfolio"
  },
  caseStudies: {
    description:
      "Browse Exacta Web Solution case-study pages for approved public projects, deliverables, strategy notes and verified result placeholders.",
    path: "/case-studies",
    priority: 0.8,
    title: "Case Studies"
  },
  process: {
    description:
      "Understand Exacta Web Solution's seven-stage process from discovery and strategy to production, launch, reporting and support.",
    path: "/process",
    priority: 0.74,
    title: "Work Process and Deliverables"
  },
  team: {
    description:
      "Meet the Exacta Web Solution team members responsible for technical delivery, social media strategy and content direction.",
    path: "/team",
    priority: 0.7,
    title: "Exacta Team"
  },
  directorsDesk: {
    description:
      "Read the Director's Desk page for Priyanka Arya and Exacta Web Solution's leadership message placeholder.",
    path: "/directors-desk",
    priority: 0.64,
    title: "Director's Desk - Priyanka Arya"
  },
  feedback: {
    description:
      "Submit feedback for Exacta Web Solution and view approved client testimonials only after moderation and publishing consent.",
    path: "/feedback",
    priority: 0.68,
    title: "Client Feedback and Reviews"
  },
  contact: {
    description:
      "Contact Exacta Web Solution in Tollygunge, Kolkata by phone or email for website, marketing and creative service enquiries.",
    path: "/contact",
    priority: 0.76,
    title: "Contact Exacta Web Solution"
  },
  getInTouch: {
    description:
      "Send a secure project enquiry to Exacta Web Solution for websites, social media, ads, local visibility, design or videography services.",
    path: "/get-in-touch",
    priority: 0.9,
    title: "Get in Touch for a Project"
  },
  privacy: {
    description:
      "Exacta Web Solution privacy policy placeholder covering enquiry data, feedback submissions, analytics, cookies and third-party services.",
    path: "/privacy-policy",
    priority: 0.34,
    title: "Privacy Policy"
  },
  terms: {
    description:
      "Exacta Web Solution terms and conditions placeholder covering website usage, service limitations, budgets, SEO disclaimers and maintenance scope.",
    path: "/terms-and-conditions",
    priority: 0.34,
    title: "Terms and Conditions"
  }
};

export function withSiteName(title: string) {
  return title.includes(siteName) ? title : `${title} | ${siteName}`;
}

export function createMetadata(input: {
  description: string;
  path: string;
  title: string;
  type?: "article" | "website";
}): Metadata {
  const title = withSiteName(input.title);
  const canonical = absoluteUrl(input.path);
  const socialImage = absoluteUrl(defaultSocialImagePath);
  const twitterImage = absoluteUrl(defaultTwitterImagePath);
  const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;

  return {
    alternates: {
      canonical
    },
    description: input.description,
    metadataBase: getSiteUrl(),
    openGraph: {
      description: input.description,
      images: [
        {
          alt: defaultSocialImageAlt,
          height: 630,
          url: socialImage,
          width: 1200
        }
      ],
      locale: siteLocale,
      siteName,
      title,
      type: input.type ?? "website",
      url: canonical
    },
    title,
    twitter: {
      card: "summary_large_image",
      description: input.description,
      images: [
        {
          alt: defaultSocialImageAlt,
          url: twitterImage
        }
      ],
      title
    },
    verification: googleVerification
      ? {
          google: googleVerification
        }
      : undefined
  };
}

export function createRootMetadata(): Metadata {
  return createMetadata(publicPageSeo.home);
}

export function createPageMetadata(page: PublicPageSeoKey): Metadata {
  return createMetadata(publicPageSeo[page]);
}

export function createServiceMetadata(service: ServiceDetail): Metadata {
  return createMetadata({
    description: service.seoDescription,
    path: service.href,
    title: service.title
  });
}

export function createCaseStudyMetadata(project: PortfolioProject): Metadata {
  return createMetadata({
    description: project.summary,
    path: `/case-studies/${project.slug}`,
    title: project.title,
    type: "article"
  });
}
