export type NavigationLink = {
  href: string;
  label: string;
};

export const primaryNavigation: NavigationLink[] = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/work", label: "Our Work" },
  { href: "/process", label: "Our Process" },
  { href: "/team", label: "Team" },
  { href: "/feedback", label: "Feedback" },
  { href: "/contact", label: "Contact" }
];

export const serviceNavigation: NavigationLink[] = [
  { href: "/services/social-media-marketing", label: "Social Media" },
  { href: "/services/google-business-profile", label: "GMB" },
  { href: "/services/local-ranking", label: "Local Ranking" },
  { href: "/services/google-ads", label: "Google Ads" },
  { href: "/services/meta-ads", label: "Meta Ads" },
  { href: "/services/graphic-design", label: "Graphic Design" },
  { href: "/services/videography", label: "Videography" },
  { href: "/services/web-development", label: "Web Development" }
];

export const footerLegalNavigation: NavigationLink[] = [
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms-and-conditions", label: "Terms and Conditions" }
];

export const socialNavigation: NavigationLink[] = [
  { href: "https://www.facebook.com/share/1CvH8K8RRK/", label: "Facebook" },
  {
    href: "https://www.instagram.com/exacta_web?igsh=bTYzMXJhd2Nzemtr",
    label: "Instagram"
  },
  {
    href: "https://www.linkedin.com/company/exactawebsolution/",
    label: "LinkedIn"
  }
];

export const getInTouchHref = "/get-in-touch";

export const publicContactDetails = {
  address:
    "4/36A, Chanditala Ln, Nehru Colony, Regent Park, Tollygunge, Kolkata, West Bengal 700040",
  businessHours: "Monday–Friday, 10:00 AM–7:00 PM",
  email: "support@exactawebsolution.com",
  phone: "7595 045 107"
};
