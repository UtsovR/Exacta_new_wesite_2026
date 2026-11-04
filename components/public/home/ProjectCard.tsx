import Image from "next/image";
import { ActionLink, Badge } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import contentCampaignImage from "@/image_assets/content-campaign.webp";
import promotionalAssetImage from "@/image_assets/vid.webp";
import websiteDevelopmentImage from "@/image_assets/web.webp";
import type { selectedWork } from "./home-data";

type Project = (typeof selectedWork)[number];

export function ProjectCard({ project }: { project: Project }) {
  const approvedMedia =
    project.title === "Website transformation case study"
      ? {
          alt: "Website development shown across responsive desktop, tablet and mobile screens",
          src: websiteDevelopmentImage
        }
      : project.title === "Monthly content campaign"
        ? {
            alt: "Creative team planning and producing a coordinated digital content campaign",
            src: contentCampaignImage
          }
        : project.title === "Promotional asset suite"
          ? {
              alt: "Professional videography production and video editing workspace",
              src: promotionalAssetImage
            }
          : null;

  return (
    <article className="home-project-card">
      <div
        className="home-project-card__media"
        aria-hidden={approvedMedia ? undefined : "true"}
      >
        {approvedMedia ? (
          <Image
            alt={approvedMedia.alt}
            fill
            priority={project.title === "Website transformation case study"}
            sizes={
              project.title === "Website transformation case study"
                ? "(min-width: 80rem) 76rem, calc(100vw - 2rem)"
                : "(min-width: 80rem) 38rem, (min-width: 48rem) 50vw, calc(100vw - 2rem)"
            }
            src={approvedMedia.src}
          />
        ) : (
          <span>Approved media pending</span>
        )}
      </div>
      <div className="home-project-card__content">
        <p className="eyebrow">{project.industry}</p>
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <div className="home-project-card__tags">
          {project.tags.map((tag) => (
            <Badge key={tag}>{tag}</Badge>
          ))}
        </div>
        <ActionLink href="/work" size="sm" trailingIcon={<ArrowRight />} variant="secondary">
          View Project
        </ActionLink>
      </div>
    </article>
  );
}
