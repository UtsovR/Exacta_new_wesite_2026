"use client";

import { Fragment, useMemo, useState, type ReactNode } from "react";
import { Button } from "@/components/ui/Button";
import type {
  PortfolioCategory,
  PortfolioCategoryId
} from "@/features/portfolio";

type PortfolioFilterProps = {
  categories: PortfolioCategory[];
  projects: { slug: string; categories: PortfolioCategoryId[]; card: ReactNode }[];
};

type ActiveCategory = PortfolioCategoryId | "all";

export function PortfolioFilter({ categories, projects }: PortfolioFilterProps) {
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
        {visibleProjects.map(({ slug, card }) => (
          <Fragment key={slug}>{card}</Fragment>
        ))}
      </div>
    </section>
  );
}
