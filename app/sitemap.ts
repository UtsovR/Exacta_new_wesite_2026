import type { MetadataRoute } from "next";
import { publishedPortfolioProjects } from "@/features/portfolio";
import { services } from "@/features/public-content";
import { absoluteUrl, publicPageSeo } from "@/lib/seo";

export default function sitemap(): MetadataRoute.Sitemap {
  const publicPages = Object.values(publicPageSeo).map((page) => ({
    changeFrequency: "monthly" as const,
    priority: page.priority,
    url: absoluteUrl(page.path)
  }));

  const servicePages = services.map((service) => ({
    changeFrequency: "monthly" as const,
    priority: 0.86,
    url: absoluteUrl(service.href)
  }));

  const caseStudyPages = publishedPortfolioProjects.map((project) => ({
    changeFrequency: "monthly" as const,
    priority: 0.68,
    url: absoluteUrl(`/case-studies/${project.slug}`)
  }));

  return [...publicPages, ...servicePages, ...caseStudyPages];
}
