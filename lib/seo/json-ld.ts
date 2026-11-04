import type { ApprovedFeedbackSummary } from "@/features/feedback";
import type { PortfolioProject } from "@/features/portfolio";
import {
  contactDetails,
  directorProfile,
  teamMembers,
  type ServiceDetail
} from "@/features/public-content";
import {
  absoluteUrl,
  isConfirmedPublicValue,
  siteName
} from "./config";
import { publicPageSeo, type PublicPageSeoKey, withSiteName } from "./metadata";

export type JsonLdGraph = Record<string, unknown>;

type BreadcrumbItem = {
  name: string;
  path: string;
};

const organizationId = `${absoluteUrl("/")}#organization`;
const websiteId = `${absoluteUrl("/")}#website`;
const professionalServiceId = `${absoluteUrl("/")}#professional-service`;

export function createBreadcrumbJsonLd(items: BreadcrumbItem[]): JsonLdGraph {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      item: absoluteUrl(item.path),
      name: item.name,
      position: index + 1
    }))
  };
}

export function createStaticPageBreadcrumbJsonLd(page: PublicPageSeoKey) {
  const currentPage = publicPageSeo[page];

  if (currentPage.path === "/") {
    return createBreadcrumbJsonLd([{ name: "Home", path: "/" }]);
  }

  return createBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: currentPage.title, path: currentPage.path }
  ]);
}

export function createSitewideJsonLd(): JsonLdGraph[] {
  const baseOrganization: JsonLdGraph = {
    "@context": "https://schema.org",
    "@id": organizationId,
    "@type": "Organization",
    areaServed: ["Kolkata", "West Bengal", "India"],
    name: siteName,
    url: absoluteUrl("/")
  };

  if (isConfirmedPublicValue(contactDetails.email)) {
    baseOrganization.email = contactDetails.email;
  }

  if (isConfirmedPublicValue(contactDetails.phone)) {
    baseOrganization.telephone = contactDetails.phone;
  }

  return [
    baseOrganization,
    {
      "@context": "https://schema.org",
      "@id": websiteId,
      "@type": "WebSite",
      inLanguage: "en-IN",
      name: siteName,
      publisher: {
        "@id": organizationId
      },
      url: absoluteUrl("/")
    },
    {
      "@context": "https://schema.org",
      "@id": `${absoluteUrl("/")}#local-business`,
      "@type": "LocalBusiness",
      address: {
        "@type": "PostalAddress",
        addressCountry: "IN",
        addressLocality: "Kolkata",
        addressRegion: "West Bengal"
      },
      areaServed: ["Kolkata", "West Bengal", "India"],
      name: siteName,
      parentOrganization: {
        "@id": organizationId
      },
      url: absoluteUrl("/")
    },
    {
      "@context": "https://schema.org",
      "@id": professionalServiceId,
      "@type": "ProfessionalService",
      areaServed: ["Kolkata", "West Bengal", "India"],
      name: siteName,
      provider: {
        "@id": organizationId
      },
      serviceType: [
        "Website design and development",
        "Social media marketing",
        "Google Business Profile management",
        "Google Ads",
        "Meta Ads",
        "Graphic design",
        "Videography"
      ],
      url: absoluteUrl("/")
    }
  ];
}

export function createServiceItemListJsonLd(services: ServiceDetail[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: services.map((service, index) => ({
      "@type": "ListItem",
      item: absoluteUrl(service.href),
      name: service.title,
      position: index + 1
    })),
    name: "Exacta Web Solution services"
  };
}

export function createServiceJsonLd(service: ServiceDetail) {
  return {
    "@context": "https://schema.org",
    "@type": "Service",
    areaServed: ["Kolkata", "West Bengal", "India"],
    description: service.seoDescription,
    name: service.title,
    provider: {
      "@id": professionalServiceId
    },
    serviceType: service.title,
    url: absoluteUrl(service.href)
  };
}

export function createFaqPageJsonLd(
  faqs: Array<{
    answer: string;
    question: string;
  }>
) {
  return {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer
      },
      name: faq.question
    }))
  };
}

export function createServiceDetailJsonLd(service: ServiceDetail): JsonLdGraph[] {
  return [
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Services", path: "/services" },
      { name: service.title, path: service.href }
    ]),
    createServiceJsonLd(service),
    createFaqPageJsonLd(service.faqs)
  ];
}

export function createPortfolioItemListJsonLd(projects: PortfolioProject[]) {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: projects.map((project, index) => ({
      "@type": "ListItem",
      item: absoluteUrl(`/case-studies/${project.slug}`),
      name: project.title,
      position: index + 1
    })),
    name: "Exacta Web Solution case studies"
  };
}

export function createCaseStudyJsonLd(project: PortfolioProject): JsonLdGraph[] {
  return [
    createBreadcrumbJsonLd([
      { name: "Home", path: "/" },
      { name: "Case Studies", path: "/case-studies" },
      { name: project.title, path: `/case-studies/${project.slug}` }
    ]),
    {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      about: project.services,
      description: project.summary,
      headline: project.title,
      name: project.title,
      provider: {
        "@id": organizationId
      },
      url: absoluteUrl(`/case-studies/${project.slug}`)
    }
  ];
}

export function createTeamPeopleJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    itemListElement: teamMembers.map((member, index) => ({
      "@type": "ListItem",
      item: {
        "@type": "Person",
        affiliation: {
          "@id": organizationId
        },
        description: member.expertise,
        jobTitle: member.role,
        name: member.name
      },
      position: index + 1
    })),
    name: "Exacta Web Solution team"
  };
}

export function createDirectorPersonJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Person",
    affiliation: {
      "@id": organizationId
    },
    description: directorProfile.message,
    jobTitle: directorProfile.role,
    name: directorProfile.name,
    url: absoluteUrl("/directors-desk")
  };
}

export function createFeedbackReviewJsonLd(
  summary: ApprovedFeedbackSummary
): JsonLdGraph[] {
  if (!summary.averageRating || summary.totalApproved < 1) {
    return [];
  }

  return [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      aggregateRating: {
        "@type": "AggregateRating",
        bestRating: 5,
        ratingCount: summary.totalApproved,
        ratingValue: summary.averageRating,
        worstRating: 1
      },
      name: `${siteName} client services`,
      review: summary.testimonials.slice(0, 5).map((testimonial) => ({
        "@type": "Review",
        author: {
          "@type": "Person",
          name: testimonial.clientName
        },
        datePublished: testimonial.publishedAt,
        name: testimonial.serviceLabel,
        reviewBody: testimonial.feedback,
        reviewRating: {
          "@type": "Rating",
          bestRating: 5,
          ratingValue: testimonial.rating,
          worstRating: 1
        }
      }))
    }
  ];
}

export function createPageTitle(page: PublicPageSeoKey) {
  return withSiteName(publicPageSeo[page].title);
}
