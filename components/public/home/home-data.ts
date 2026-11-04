import { getInTouchHref, publicContactDetails } from "../navigation-data";

export const homeLinks = {
  about: "/about",
  contact: "/contact",
  feedback: "/feedback",
  getInTouch: getInTouchHref,
  process: "/process",
  team: "/team",
  work: "/work"
};

export const heroHighlights = [
  "Strategy",
  "Content",
  "Campaigns",
  "Websites",
  "Reporting"
];

export const metricPlaceholders = [
  { label: "Successful Projects", value: "100+" },
  { label: "Happy Clients", value: "100+" },
  { label: "Campaigns Managed", value: "150+" },
  { label: "Websites Delivered", value: "50+" }
];

export const serviceKeywords = [
  "Social Media",
  "Meta Ads",
  "Google Ads",
  "Website Development",
  "Local SEO",
  "GMB Management",
  "Videography",
  "Graphic Design",
  "Brand Strategy"
];

export const services = [
  {
    description:
      "Content planning, poster design, reels, captions, profile optimisation and reporting for Instagram and Facebook.",
    deliverables: "Calendars, creatives, reels, captions, reports",
    href: "/services/social-media-marketing",
    index: "01",
    kicker: "Audience building",
    title: "Social Media Marketing and Management"
  },
  {
    description:
      "Profile creation, optimisation, regular updates and location-focused business information management.",
    deliverables: "Business profile, posts, media uploads, summary reports",
    href: "/services/google-business-profile",
    index: "02",
    kicker: "Local presence",
    title: "Google Business Profile Creation and Management"
  },
  {
    description:
      "Local keyword research, profile optimisation, citation planning and ranking improvement roadmaps.",
    deliverables: "Local SEO audit, target keywords, ranking roadmap",
    href: "/services/local-ranking",
    index: "03",
    kicker: "Search visibility",
    title: "Google Local Ranking"
  },
  {
    description:
      "Campaign structure, audience research, ad copy, creative assets, conversion tracking and optimisation.",
    deliverables: "Campaign setup, ad creative, tracking, performance reports",
    href: "/services/google-ads",
    index: "04",
    kicker: "Paid acquisition",
    title: "Google and Meta Advertising"
  },
  {
    description:
      "Platform-ready posters, carousels, banners, brochures and campaign visuals for digital and print.",
    deliverables: "JPG, PNG, PDF, web and print-ready assets",
    href: "/services/graphic-design",
    index: "05",
    kicker: "Visual identity",
    title: "Professional Graphic Design"
  },
  {
    description:
      "Professional camera production, reels, promotional films, editing, colour correction and platform exports.",
    deliverables: "Reels, promotional videos, thumbnails, HD or 4K exports",
    href: "/services/videography",
    index: "06",
    kicker: "Creative production",
    title: "Professional Videography"
  },
  {
    description:
      "Custom UI/UX, responsive development, backend integration, admin access, basic SEO and deployment support.",
    deliverables: "Website, CMS/admin access, deployment, one-year maintenance",
    href: "/services/web-development",
    index: "07",
    kicker: "Digital platform",
    title: "Website Development, SEO and Maintenance"
  }
];

export const processSteps = [
  {
    description:
      "Understand the business, goals, audience, existing digital presence and opportunities.",
    deliverables: ["Goal notes", "Audience snapshot", "Problem list"],
    stage: "Foundation",
    title: "Discovery and Consultation"
  },
  {
    description:
      "Review competitors, choose platforms, research keywords and plan the campaign or technical direction.",
    deliverables: ["Competitor view", "Keyword direction", "Platform plan"],
    stage: "Strategy",
    title: "Research and Strategy"
  },
  {
    description:
      "Create the roadmap, confirm deliverables, present design direction and align the timeline.",
    deliverables: ["Roadmap", "Deliverable scope", "Approval notes"],
    stage: "Planning",
    title: "Planning and Approval"
  },
  {
    description:
      "Design assets, shoot and edit video, build pages, set up ads or optimise business profiles.",
    deliverables: ["Creative assets", "Build output", "Campaign setup"],
    stage: "Production",
    title: "Production and Development"
  },
  {
    description:
      "Share drafts or staging links, collect feedback, revise and run quality checks.",
    deliverables: ["Revision list", "QA pass", "Final approval"],
    stage: "Refinement",
    title: "Review and Revision"
  },
  {
    description:
      "Publish content, launch campaigns, deploy websites, deliver assets and provide access where required.",
    deliverables: ["Launch notes", "Delivered files", "Access handover"],
    stage: "Launch",
    title: "Launch and Delivery"
  },
  {
    description:
      "Share reports, monitor performance, maintain the website and recommend improvements.",
    deliverables: ["Reports", "Support actions", "Growth recommendations"],
    stage: "Support",
    title: "Reporting and Support"
  }
];

export const deliverableCategories = [
  {
    content: [
      "Content strategy",
      "Monthly calendars",
      "Posters and carousels",
      "Reels and captions",
      "Hashtags and reports"
    ],
    id: "social-media",
    label: "Social Media"
  },
  {
    content: [
      "Campaign setup",
      "Audience research",
      "Ad copy",
      "Creative assets",
      "Conversion tracking",
      "Optimisation reports"
    ],
    id: "advertising",
    label: "Advertising"
  },
  {
    content: [
      "Custom UI/UX",
      "Responsive development",
      "Database integration",
      "Admin access",
      "Basic SEO",
      "Deployment and maintenance"
    ],
    id: "website-development",
    label: "Website Development"
  },
  {
    content: [
      "Professional shoot",
      "Edited videos",
      "Motion graphics",
      "Graphic assets",
      "Platform-ready exports"
    ],
    id: "creative-production",
    label: "Creative Production"
  }
];

export const selectedWork = [
  {
    industry: "Business website",
    summary:
      "Case study details, approved visuals and verified results will be added after client approval.",
    tags: ["Website", "UI/UX", "SEO"],
    title: "Website transformation case study"
  },
  {
    industry: "Social campaign",
    summary:
      "Campaign examples will appear here once brand permissions and final performance data are confirmed.",
    tags: ["Social Media", "Creative", "Reporting"],
    title: "Monthly content campaign"
  },
  {
    industry: "Creative production",
    summary:
      "Videography and design previews will be connected after approved project assets are available.",
    tags: ["Video", "Design", "Assets"],
    title: "Promotional asset suite"
  }
];

export const benefits = [
  "End-to-end digital service",
  "In-house creative and technical expertise",
  "Customised strategy",
  "Professional camera production",
  "Transparent deliverables",
  "One-year website maintenance",
  "Ongoing reporting and support"
];

export const teamMembers = [
  {
    expertise: "Frontend, backend, integrations and deployment planning.",
    name: "Utsov Roy",
    role: "Technical Head"
  },
  {
    expertise: "Social strategy, content calendars, campaigns and platform growth.",
    name: "Drish Chakraborty",
    role: "Social Media Head"
  },
  {
    expertise:
      "Visual storytelling, on-location production, cinematography and precision-led post-production.",
    name: "Sujoy Halder",
    role: "Videographer & Editor"
  }
];

export const clientTestimonials = [
  {
    business: "Aarohan Retail",
    feedback:
      "Exacta gave our brand a clear digital direction and delivered campaigns that felt thoughtful, consistent and commercially focused.",
    name: "Ananya Sen",
    service: "Digital Marketing",
    rating: 5
  },
  {
    business: "Verde Living",
    feedback:
      "The team understood our requirements quickly and transformed them into a polished website that is fast, modern and easy for customers to use.",
    name: "Rohan Mehta",
    service: "Web Development",
    rating: 5
  },
  {
    business: "Kolkata Craft Co.",
    feedback:
      "From content planning to campaign reporting, the process was transparent and professional. We finally have a digital presence that reflects our business.",
    name: "Priyanka Chatterjee",
    service: "Social Media Marketing",
    rating: 5
  }
];

export const contactPreview = {
  ...publicContactDetails,
  headline: "Let's build something that grows your business.",
  mapLink: "https://maps.app.goo.gl/VJPUw7QANGfSMoyN8"
};

export const missingHomepageContent = [
  "Final SEO-focused homepage headline and keyword direction",
  "Verified project, client, campaign and website metrics",
  "Approved portfolio covers, case studies and result data",
  "Professional team and director photographs",
  "Director's final message and signature asset",
  "Official office address, phone number, email and map embed",
  "Final Exacta logo files and social media profile URLs"
];
