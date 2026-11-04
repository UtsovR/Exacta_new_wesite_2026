import { ActionLink, Badge } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import type { PortfolioProject } from "@/features/portfolio";
import { PortfolioMediaFrame } from "./PortfolioMediaFrame";

export type ProjectCardProps = {
  project: PortfolioProject;
  variant?: "featured" | "standard";
};

export function ProjectCard({ project, variant = "standard" }: ProjectCardProps) {
  const mediaAsset =
    project.videoPreview?.approved && project.videoPreview.src
      ? project.videoPreview
      : project.cover;

  return (
    <article
      className={`portfolio-card portfolio-card--${variant}`}
      data-categories={project.categories.join(" ")}
      data-project-card
      data-project-slug={project.slug}
    >
      <PortfolioMediaFrame
        asset={mediaAsset}
        className="portfolio-card__media"
        videoApproved={project.videoPreview?.approved}
      />
      {project.videoPreview && !project.videoPreview.approved ? (
        <p className="portfolio-card__media-note">Muted video preview pending approval</p>
      ) : null}
      <div className="portfolio-card__content">
        <div className="portfolio-card__meta">
          <Badge tone="accent">{project.industry}</Badge>
          <span>{project.clientName}</span>
        </div>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <div className="portfolio-card__tags" aria-label="Services">
          {project.services.map((service) => (
            <Badge key={service}>{service}</Badge>
          ))}
        </div>
        <ActionLink
          href={`/case-studies/${project.slug}`}
          size="sm"
          trailingIcon={<ArrowRight />}
          variant="secondary"
        >
          View Case Study
        </ActionLink>
      </div>
    </article>
  );
}
