import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CaseStudyDetail } from "@/components/public/portfolio";
import { JsonLd } from "@/components/seo";
import "@/styles/portfolio.css";
import {
  getApprovedTestimonial,
  getNextPublishedPortfolioProject,
  getPublishedPortfolioProjectBySlug,
  getVerifiedResults,
  publishedPortfolioProjects
} from "@/features/portfolio";
import { createCaseStudyJsonLd, createCaseStudyMetadata } from "@/lib/seo";

type CaseStudyPageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return publishedPortfolioProjects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params
}: CaseStudyPageProps): Promise<Metadata> {
  const { slug } = await params;
  const project = getPublishedPortfolioProjectBySlug(slug);

  if (!project) {
    return {};
  }

  return createCaseStudyMetadata(project);
}

export default async function CaseStudyPage({ params }: CaseStudyPageProps) {
  const { slug } = await params;
  const project = getPublishedPortfolioProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <>
      <JsonLd
        data={createCaseStudyJsonLd(project)}
        id={`json-ld-case-study-${project.slug}`}
      />
      <CaseStudyDetail
        approvedTestimonial={getApprovedTestimonial(project)}
        nextProject={getNextPublishedPortfolioProject(project.slug)}
        project={project}
        verifiedResults={getVerifiedResults(project)}
      />
    </>
  );
}
