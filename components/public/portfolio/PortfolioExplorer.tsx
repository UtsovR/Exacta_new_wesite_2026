import type { PortfolioCategory, PortfolioProject } from "@/features/portfolio";
import { PortfolioFilter } from "./PortfolioFilter";
import { ProjectCard } from "./ProjectCard";

export type PortfolioExplorerProps = {
  categories: PortfolioCategory[];
  projects: PortfolioProject[];
};

export function PortfolioExplorer({ categories, projects }: PortfolioExplorerProps) {
  return (
    <PortfolioFilter
      categories={categories}
      projects={projects.map((project) => ({
        slug: project.slug,
        categories: project.categories,
        card: <ProjectCard project={project} />
      }))}
    />
  );
}
