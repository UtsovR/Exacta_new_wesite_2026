"use client";

import { useMemo, useState } from "react";
import { Button } from "@/components/ui";
import type {
  PortfolioCategory,
  PortfolioCategoryId,
  PortfolioProject
} from "@/features/portfolio";
import { ProjectCard } from "./ProjectCard";

export type PortfolioExplorerProps = {
  categories: PortfolioCategory[];
  projects: PortfolioProject[];
};

type ActiveCategory = PortfolioCategoryId | "all";

export function PortfolioExplorer({ categories, projects }: PortfolioExplorerProps) {
  const [activeCategory, setActiveCategory] = useState<ActiveCategory>("all");
  const visibleProjects = useMemo(() => {
    if (activeCategory === "all") {
      return projects;
    }

    return projects.filter((project) =>
      project.categories.includes(activeCategory)
    );
  }, [activeCategory, projects]);

  const filters = useMemo<{ id: ActiveCategory; label: string }[]>(
    () => [{ id: "all", label: "All" }, ...categories],
    [categories]
  );

  return (
    <section className="portfolio-explorer" data-phase="portfolio-filter">
      <div className="portfolio-filter" aria-label="Portfolio categories">
        {filters.map((category) => {
          const isActive = activeCategory === category.id;

          return (
            <Button
              aria-pressed={isActive}
              data-category-filter={category.id}
              key={category.id}
              onClick={() => setActiveCategory(category.id)}
              size="sm"
              variant={isActive ? "accent" : "secondary"}
            >
              {category.label}
            </Button>
          );
        })}
      </div>
      <p className="portfolio-explorer__count" aria-live="polite">
        Showing {visibleProjects.length} approved project
        {visibleProjects.length === 1 ? "" : "s"}.
      </p>
      <div className="portfolio-grid">
        {visibleProjects.map((project, index) => (
          <ProjectCard
            key={project.slug}
            project={project}
            variant={index === 0 ? "featured" : "standard"}
          />
        ))}
      </div>
    </section>
  );
}
