import { publicContactDetails } from "@/components/public/navigation-data";

export const companyOverview = {
  difference:
    "Exacta combines creative production, campaign execution and technical website delivery inside one practical growth workflow.",
  mission:
    "To help businesses build stronger digital identities through clear strategy, high-quality creative assets and reliable technical execution.",
  overview:
    "Exacta Web Solution is a digital service company focused on websites, social media, local visibility, advertising, design and video production.",
  philosophy:
    "The brand should feel premium, business-focused and approachable, with measurable delivery rather than empty guarantees.",
  vision:
    "To become a trusted growth partner for businesses that want professional digital systems, creative clarity and long-term support."
};

export const processSteps = [
  "Discovery and Consultation",
  "Research and Strategy",
  "Planning and Approval",
  "Production and Development",
  "Review and Revision",
  "Launch and Delivery",
  "Reporting and Support"
];

export type ProcessStepDetail = {
  activities: string[];
  clientCheckpoint: string;
  deliverables: string[];
  stage: string;
  summary: string;
  title: string;
};

export const detailedProcessSteps: ProcessStepDetail[] = [
  {
    activities: [
      "Understand the business model, audience, location and current digital presence.",
      "Clarify the primary goal, such as visibility, enquiries, creative output or website delivery.",
      "Identify immediate blockers, missing access, content gaps and approval requirements."
    ],
    clientCheckpoint: "Shared discovery notes and confirmed project direction.",
    deliverables: ["Goal notes", "Audience snapshot", "Problem and opportunity list"],
    stage: "Foundation",
    summary:
      "Exacta starts by learning the business, the target audience and the practical result the project needs to support.",
    title: "Discovery and Consultation"
  },
  {
    activities: [
      "Review competitors, platform expectations and customer search behaviour.",
      "Map campaign, content, local visibility or technical website requirements.",
      "Define the strongest channel mix before production begins."
    ],
    clientCheckpoint: "Strategy direction is reviewed before the roadmap is locked.",
    deliverables: ["Competitor view", "Keyword direction", "Platform or channel plan"],
    stage: "Strategy",
    summary:
      "The team turns early findings into a practical route for content, advertising, local visibility or website delivery.",
    title: "Research and Strategy"
  },
  {
    activities: [
      "Create the content calendar, campaign structure, creative direction or website roadmap.",
      "Confirm deliverables, responsibilities, access needs and expected review points.",
      "Align the project timeline before production work starts."
    ],
    clientCheckpoint: "Client approval is required before production moves forward.",
    deliverables: ["Roadmap", "Deliverable scope", "Timeline and approval notes"],
    stage: "Planning",
    summary:
      "Every project moves into production with a clear scope, timeline and approval path.",
    title: "Planning and Approval"
  },
  {
    activities: [
      "Design graphics, write captions, shoot or edit video, build pages or configure campaigns.",
      "Prepare platform-ready assets and technical outputs based on the approved scope.",
      "Keep production aligned with the selected services and brand direction."
    ],
    clientCheckpoint: "Drafts, staging links or creative previews are shared for review.",
    deliverables: ["Creative assets", "Build output", "Campaign or profile setup"],
    stage: "Production",
    summary:
      "The approved plan becomes tangible creative, technical, campaign or local visibility work.",
    title: "Production and Development"
  },
  {
    activities: [
      "Collect structured client feedback on the first working version.",
      "Apply approved revisions within the confirmed scope.",
      "Run content, visual, responsive and technical quality checks where relevant."
    ],
    clientCheckpoint: "Final approval is captured before launch or delivery.",
    deliverables: ["Revision list", "Quality check pass", "Final approval record"],
    stage: "Refinement",
    summary:
      "The review stage protects quality and gives the client a clear route to request refinements.",
    title: "Review and Revision"
  },
  {
    activities: [
      "Publish content, launch campaigns, deploy websites or hand over finished assets.",
      "Confirm access, file formats, live URLs and essential launch notes.",
      "Check that final outputs match the approved project scope."
    ],
    clientCheckpoint: "Launch confirmation or delivery acknowledgement is shared.",
    deliverables: ["Launch notes", "Delivered files", "Access handover"],
    stage: "Launch",
    summary:
      "Approved work is released, delivered or deployed with the handover details the client needs.",
    title: "Launch and Delivery"
  },
  {
    activities: [
      "Review performance, publish reports or monitor website health based on the service scope.",
      "Recommend next actions from observed data and project learnings.",
      "Continue maintenance, content, optimisation or support when included."
    ],
    clientCheckpoint: "Reporting cadence and support actions are agreed after launch.",
    deliverables: ["Reports", "Support actions", "Growth recommendations"],
    stage: "Support",
    summary:
      "Exacta keeps the client informed after delivery through reporting, maintenance and improvement planning.",
    title: "Reporting and Support"
  }
];

export type DeliverableGroup = {
  id: string;
  items: {
    description: string;
    title: string;
  }[];
  label: string;
  packageNote: string;
  summary: string;
  title: string;
};

export const deliverableGroups: DeliverableGroup[] = [
  {
    id: "social-media",
    items: [
      {
        description: "Monthly content direction, post themes and platform focus.",
        title: "Content strategy"
      },
      {
        description: "A scheduled plan for approved posts, reels and campaign moments.",
        title: "Content calendar"
      },
      {
        description: "Static graphics, carousel posts, reels concepts, captions and hashtag sets.",
        title: "Creative production"
      },
      {
        description: "Profile updates, posting support and performance summaries where included.",
        title: "Publishing and reporting"
      }
    ],
    label: "Social Media",
    packageNote:
      "The number of posts, reels and reports is confirmed in the approved package before production starts.",
    summary:
      "Social media deliverables turn strategy into planned, designed and publish-ready platform content.",
    title: "Social Media Deliverables"
  },
  {
    id: "advertising",
    items: [
      {
        description: "Campaign objectives, offer direction, platform choice and budget structure.",
        title: "Campaign plan"
      },
      {
        description: "Search keyword direction, Meta audience planning and creative angle mapping.",
        title: "Audience and keyword research"
      },
      {
        description: "Ad copy, platform-ready creative assets and landing-page alignment notes.",
        title: "Ad assets"
      },
      {
        description: "Tracking setup guidance, launch checks and optimisation reports.",
        title: "Measurement and optimisation"
      }
    ],
    label: "Advertising",
    packageNote:
      "Advertising performance depends on budget, audience, competition, offer quality, tracking and ongoing optimisation.",
    summary:
      "Advertising deliverables create a structured launch path for Google Ads or Meta Ads without unsupported result promises.",
    title: "Advertising Deliverables"
  },
  {
    id: "website-development",
    items: [
      {
        description: "Page map, content structure, user flow and conversion-focused layout direction.",
        title: "UX and structure"
      },
      {
        description: "Responsive UI, frontend build and approved integrations based on scope.",
        title: "Website build"
      },
      {
        description: "Basic on-page SEO foundations, performance checks and deployment support.",
        title: "Launch foundation"
      },
      {
        description: "Admin or CMS access, handover notes and maintenance support where included.",
        title: "Handover and maintenance"
      }
    ],
    label: "Website Development",
    packageNote:
      "Website maintenance duration and admin access details are confirmed in the approved website scope.",
    summary:
      "Website deliverables focus on a usable, responsive and maintainable digital platform.",
    title: "Website Development Deliverables"
  },
  {
    id: "creative-production",
    items: [
      {
        description: "Creative direction, shoot planning, scripts or shot lists where required.",
        title: "Production planning"
      },
      {
        description: "Professional camera production for reels, promotional videos or campaign material.",
        title: "Video capture"
      },
      {
        description: "Editing, colour correction, thumbnails, graphics and motion support where included.",
        title: "Post-production"
      },
      {
        description: "Platform-ready exports for web, social, advertising or print requirements.",
        title: "Final exports"
      }
    ],
    label: "Creative Production",
    packageNote:
      "Final file formats, resolutions and source-file handover depend on the approved creative scope.",
    summary:
      "Creative production deliverables package visual assets for the channels where they will be used.",
    title: "Creative Production Deliverables"
  }
];

export const processAssuranceNotes = [
  "Package quantities, revision rounds and reporting cadence are confirmed before production starts.",
  "Local SEO and advertising work can improve visibility and lead quality, but Exacta does not guarantee fixed rankings, first position or fixed business results.",
  "Launch and reporting outputs depend on approved scope, available access, platform policies and final client approvals."
];

export const teamMembers = [
  {
    bio: "Technical profile details and professional biography are pending final approval.",
    expertise: "Frontend, backend, integrations and deployment planning.",
    name: "Utsov Roy",
    role: "Technical Head"
  },
  {
    bio: "Social media biography and platform experience details are pending final approval.",
    expertise: "Social strategy, content calendars, campaigns and platform growth.",
    name: "Drish Chakraborty",
    role: "Social Media Head"
  },
  {
    bio:
      "Sujoy shapes brand stories through purposeful filming and refined post-production, creating polished visual content for digital platforms.",
    expertise:
      "Visual storytelling, on-location production, cinematography and precision-led post-production.",
    name: "Sujoy Halder",
    role: "Videographer & Editor"
  }
];

export const directorMessageParagraphs = [
  [
    { text: "By " },
    { text: "Building Visibility", strong: true },
    { text: ", manoeuvring through " },
    { text: "Generation of Leads", strong: true },
    { text: " and catapulting business through " },
    { text: "Driving Sales", strong: true },
    { text: ", we at Exacta Web Solution are committed to making " },
    { text: "Your Vision", strong: true },
    { text: ", a " },
    { text: "Digital Success", strong: true },
    { text: '. Ever since its inception, our mission has always been ' },
    { text: '"Customer First"', strong: true },
    { text: ", thereby providing exemplary services in the field of Digital Marketing. What makes us special is our flexibility in providing customized packages for each client and an outcome which has earned us the loyalty of our esteemed patrons. Our Team includes young professionals who never compromise on the ethics and integrity of the business deals, by demonstrating contemporary skill expertise and executing flawless outcomes of assigned projects. We are passionate about Employee Centricity and strongly believe that our staff are our assets. We give them an environment which is conducive to learning and self development by inspiring them to the best that they can be" }
  ],
  [
    { text: "I thank each team member of our Team for representing our brand effectively and judiciously and to all our Clients who have entrusted upon us, the august task to convert their dreams into a perfect reality" }
  ]
];

export const directorProfile = {
  message: directorMessageParagraphs
    .map((paragraph) => paragraph.map((part) => part.text).join(""))
    .join("\n\n"),
  name: "Priyanka Arya",
  role: "Director"
};

export const feedbackPage = {
  explanation:
    "Exacta client feedback is stored internally and must be manually approved before it appears publicly.",
  placeholders: [
    "Approved testimonial content pending",
    "Average Exacta client rating pending",
    "Client images or company logos pending",
    "Service filter options pending live feedback data"
  ]
};

export const contactDetails = {
  ...publicContactDetails,
  alternatePhone: "7595 043 518",
  mapLink: "https://maps.app.goo.gl/VJPUw7QANGfSMoyN8",
  x: "X profile link to be confirmed"
};

export const missingPublicPageContent = [
  "Final SEO copy and page keywords",
  "Official logo and favicon assets",
  "Team, director and portfolio photography",
  "Approved case-study result data",
  "Legal copy reviewed by the owner or legal advisor"
];
