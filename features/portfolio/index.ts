import portfolioContentCampaignImage from "@/image_assets/portfolio-content-campaign.webp";
import portfolioCreativeProductionImage from "@/image_assets/portfolio-creative-production.webp";
import portfolioLocalVisibilityImage from "@/image_assets/portfolio-local-visibility.webp";
import portfolioWebsiteTransformationImage from "@/image_assets/portfolio-website-transformation.webp";

export type PortfolioCategoryId =
  | "website-development"
  | "social-media-management"
  | "graphic-design"
  | "videography"
  | "meta-ads"
  | "google-ads"
  | "google-business-profile"
  | "branding"
  | "local-seo";

export type PortfolioCategory = {
  id: PortfolioCategoryId;
  label: string;
};

export type PortfolioAsset = {
  alt: string;
  label: string;
  placeholder: boolean;
  src?: string;
  type: "image" | "video";
};

export type PortfolioResult = {
  label: string;
  value: string;
  verified: boolean;
};

export type PortfolioTestimonial = {
  approved: boolean;
  attribution: string;
  quote: string;
};

export type PortfolioProject = {
  background: string;
  categories: PortfolioCategoryId[];
  challenge: string;
  clientApproval: "approved" | "pending";
  clientName: string;
  cover: PortfolioAsset;
  deliverables: string[];
  execution: string;
  gallery: PortfolioAsset[];
  industry: string;
  objective: string;
  publishStatus: "published" | "draft";
  results: PortfolioResult[];
  services: string[];
  slug: string;
  strategy: string;
  summary: string;
  testimonial?: PortfolioTestimonial;
  title: string;
  videoPreview?: PortfolioAsset & {
    approved: boolean;
  };
  websiteUrl?: string;
};

export const portfolioCategories: PortfolioCategory[] = [
  { id: "website-development", label: "Website" },
  { id: "social-media-management", label: "Social Media" },
  { id: "graphic-design", label: "Graphic Design" },
  { id: "videography", label: "Videography" },
  { id: "meta-ads", label: "Meta Ads" },
  { id: "google-ads", label: "Google Ads" },
  { id: "google-business-profile", label: "Google Business Profile" },
  { id: "branding", label: "Branding" },
  { id: "local-seo", label: "Local SEO" }
];

export const portfolioProjects: PortfolioProject[] = [
  {
    background:
      "Placeholder client background for a business that needed a clearer, more reliable website presence.",
    categories: ["website-development", "branding", "local-seo"],
    challenge:
      "The existing digital presence did not explain services clearly, lacked a conversion path and had no approved case-study assets yet.",
    clientApproval: "approved",
    clientName: "Client name pending approval",
    cover: {
      alt: "Conceptual responsive website transformation across desktop and mobile",
      label: "Website transformation concept",
      placeholder: false,
      src: portfolioWebsiteTransformationImage.src,
      type: "image"
    },
    deliverables: [
      "Responsive website structure",
      "Service-led page layout",
      "Basic SEO foundation",
      "Launch and handover notes"
    ],
    execution:
      "Exacta would map the page structure, design the conversion-focused interface, build responsive pages and prepare the project for launch handover.",
    gallery: [
      {
        alt: "Placeholder desktop website screenshot",
        label: "Desktop screenshot pending",
        placeholder: true,
        type: "image"
      },
      {
        alt: "Placeholder mobile website screenshot",
        label: "Mobile screenshot pending",
        placeholder: true,
        type: "image"
      },
      {
        alt: "Placeholder launch checklist visual",
        label: "Launch checklist visual pending",
        placeholder: true,
        type: "image"
      }
    ],
    industry: "Business website",
    objective:
      "Create a clear service website that supports enquiries, improves credibility and gives the owner a maintainable digital base.",
    publishStatus: "published",
    results: [
      {
        label: "Pending launch result",
        value: "Verified metrics pending owner approval",
        verified: false
      },
      {
        label: "Unverified traffic lift",
        value: "215% traffic growth unverified",
        verified: false
      }
    ],
    services: ["Website Development", "UI/UX", "SEO Foundation"],
    slug: "website-transformation",
    strategy:
      "Use a practical information architecture, strong service messaging, fast responsive pages and a direct enquiry route.",
    summary:
      "A case-study placeholder for transforming a business website into a clearer, enquiry-focused digital presence.",
    testimonial: {
      approved: false,
      attribution: "Client attribution pending approval",
      quote: "Client testimonial pending approval through the feedback workflow."
    },
    title: "Website transformation case study",
    websiteUrl: undefined
  },
  {
    background:
      "Placeholder background for a business preparing a structured monthly content and campaign workflow.",
    categories: ["social-media-management", "meta-ads", "graphic-design"],
    challenge:
      "The client needed consistent content themes, campaign assets and a reporting rhythm without making unsupported growth claims.",
    clientApproval: "approved",
    clientName: "Client name pending approval",
    cover: {
      alt: "Conceptual monthly content calendar with varied campaign assets",
      label: "Monthly content campaign concept",
      placeholder: false,
      src: portfolioContentCampaignImage.src,
      type: "image"
    },
    deliverables: [
      "Monthly content direction",
      "Post and carousel design",
      "Caption and hashtag set",
      "Campaign reporting outline"
    ],
    execution:
      "Exacta would plan content themes, produce platform-ready creatives, prepare captions and organise performance reporting for review.",
    gallery: [
      {
        alt: "Placeholder carousel creative",
        label: "Carousel creative pending",
        placeholder: true,
        type: "image"
      },
      {
        alt: "Placeholder reel cover",
        label: "Reel cover pending",
        placeholder: true,
        type: "image"
      },
      {
        alt: "Placeholder campaign report",
        label: "Report preview pending",
        placeholder: true,
        type: "image"
      }
    ],
    industry: "Social campaign",
    objective:
      "Build a more consistent publishing system with platform-ready creative assets and a cleaner reporting path.",
    publishStatus: "published",
    results: [
      {
        label: "Pending campaign result",
        value: "Verified campaign data pending approval",
        verified: false
      },
      {
        label: "Unverified lead count",
        value: "42 leads unverified",
        verified: false
      }
    ],
    services: ["Social Media Management", "Meta Ads", "Graphic Design"],
    slug: "monthly-content-campaign",
    strategy:
      "Create a monthly content structure, connect it to campaign priorities and keep reports tied to approved platform data.",
    summary:
      "A case-study placeholder for monthly social content, campaign creative and reporting preparation.",
    testimonial: {
      approved: false,
      attribution: "Client attribution pending approval",
      quote: "Approved campaign feedback will appear after moderation."
    },
    title: "Monthly content campaign",
    videoPreview: {
      alt: "Muted campaign video preview pending approval",
      approved: false,
      label: "Muted video preview pending approval",
      placeholder: true,
      type: "video"
    }
  },
  {
    background:
      "Placeholder background for a brand needing promotional creative assets across video and design.",
    categories: ["videography", "graphic-design", "branding"],
    challenge:
      "The project needed a coherent set of visual assets that could work across social, advertising and website surfaces.",
    clientApproval: "approved",
    clientName: "Client name pending approval",
    cover: {
      alt: "Conceptual creative production suite with camera, editing and campaign assets",
      label: "Creative production concept",
      placeholder: false,
      src: portfolioCreativeProductionImage.src,
      type: "image"
    },
    deliverables: [
      "Production direction",
      "Promotional video edit",
      "Thumbnail and graphic assets",
      "Platform-ready exports"
    ],
    execution:
      "Exacta would plan the visual direction, produce or edit video assets, prepare supporting graphics and export files by platform need.",
    gallery: [
      {
        alt: "Placeholder video still",
        label: "Video still pending",
        placeholder: true,
        type: "image"
      },
      {
        alt: "Placeholder thumbnail design",
        label: "Thumbnail design pending",
        placeholder: true,
        type: "image"
      },
      {
        alt: "Placeholder brand asset",
        label: "Brand asset pending",
        placeholder: true,
        type: "image"
      }
    ],
    industry: "Creative production",
    objective:
      "Prepare a cohesive asset suite that can support launches, ads and ongoing social visibility.",
    publishStatus: "published",
    results: [
      {
        label: "Pending delivery result",
        value: "Approved final asset list pending",
        verified: false
      },
      {
        label: "Unverified watch-time result",
        value: "68% completion rate unverified",
        verified: false
      }
    ],
    services: ["Videography", "Graphic Design", "Branding"],
    slug: "promotional-asset-suite",
    strategy:
      "Keep the campaign visuals consistent by defining the creative direction before producing platform-specific cuts and exports.",
    summary:
      "A case-study placeholder for promotional video, graphic design and brand-ready creative exports.",
    testimonial: {
      approved: false,
      attribution: "Client attribution pending approval",
      quote: "Creative production feedback pending approval."
    },
    title: "Promotional asset suite",
    videoPreview: {
      alt: "Muted promotional video preview pending approval",
      approved: false,
      label: "Muted video preview pending approval",
      placeholder: true,
      type: "video"
    }
  },
  {
    background:
      "Placeholder background for a local business profile improvement project.",
    categories: ["google-business-profile", "local-seo"],
    challenge:
      "The business needed a more complete profile, stronger service information and a clearer update process.",
    clientApproval: "approved",
    clientName: "Client name pending approval",
    cover: {
      alt: "Conceptual local business discovery scene with location signals",
      label: "Local visibility concept",
      placeholder: false,
      src: portfolioLocalVisibilityImage.src,
      type: "image"
    },
    deliverables: [
      "Profile audit",
      "Service and description updates",
      "Photo and post plan",
      "Local visibility roadmap"
    ],
    execution:
      "Exacta would audit the profile, prepare update recommendations, organise business information and define local visibility improvements.",
    gallery: [
      {
        alt: "Placeholder business profile screenshot",
        label: "Profile screenshot pending",
        placeholder: true,
        type: "image"
      },
      {
        alt: "Placeholder local keyword map",
        label: "Local keyword map pending",
        placeholder: true,
        type: "image"
      }
    ],
    industry: "Local business",
    objective:
      "Improve profile completeness and create a practical roadmap for continued local visibility work.",
    publishStatus: "published",
    results: [
      {
        label: "Pending local visibility result",
        value: "Verified ranking data pending approval",
        verified: false
      },
      {
        label: "Unverified map-pack claim",
        value: "Number one local ranking unverified",
        verified: false
      }
    ],
    services: ["Google Business Profile", "Local SEO"],
    slug: "local-profile-visibility",
    strategy:
      "Focus on accurate business information, service clarity, profile completeness and a transparent improvement roadmap.",
    summary:
      "A case-study placeholder for Google Business Profile management and local visibility planning.",
    testimonial: {
      approved: false,
      attribution: "Client attribution pending approval",
      quote: "Local profile feedback pending approval."
    },
    title: "Local profile visibility"
  },
  {
    background:
      "Draft advertising case study retained for admin testing and future publication.",
    categories: ["google-ads"],
    challenge: "Draft challenge should not be public.",
    clientApproval: "pending",
    clientName: "Draft client",
    cover: {
      alt: "Draft cover",
      label: "Draft cover",
      placeholder: true,
      type: "image"
    },
    deliverables: ["Draft deliverable"],
    execution: "Draft execution should not be public.",
    gallery: [],
    industry: "Draft advertising",
    objective: "Draft objective should not be public.",
    publishStatus: "draft",
    results: [
      {
        label: "Unapproved return on ad spend",
        value: "9.4x ROAS unapproved",
        verified: false
      }
    ],
    services: ["Google Ads"],
    slug: "draft-google-ads-performance",
    strategy: "Draft strategy should not be public.",
    summary: "This draft project must remain hidden from public portfolio pages.",
    title: "Draft Google Ads performance"
  }
];

export const publishedPortfolioProjects = portfolioProjects.filter(
  (project) =>
    project.publishStatus === "published" && project.clientApproval === "approved"
);

export function getProjectsByCategory(categoryId: PortfolioCategoryId | "all") {
  if (categoryId === "all") {
    return publishedPortfolioProjects;
  }

  return publishedPortfolioProjects.filter((project) =>
    project.categories.includes(categoryId)
  );
}

export function getPublishedPortfolioProjectBySlug(slug: string) {
  return publishedPortfolioProjects.find((project) => project.slug === slug);
}

export function getNextPublishedPortfolioProject(slug: string) {
  const currentIndex = publishedPortfolioProjects.findIndex(
    (project) => project.slug === slug
  );

  if (currentIndex < 0) {
    return undefined;
  }

  return publishedPortfolioProjects[
    (currentIndex + 1) % publishedPortfolioProjects.length
  ];
}

export function getVerifiedResults(project: PortfolioProject) {
  return project.results.filter((result) => result.verified);
}

export function getApprovedTestimonial(project: PortfolioProject) {
  if (!project.testimonial?.approved) {
    return undefined;
  }

  return project.testimonial;
}
