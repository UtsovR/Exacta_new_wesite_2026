import "@/styles/internal-pages.css";
import type { ReactNode } from "react";
import { Badge } from "@/components/ui";

export type PageHeroProps = {
  badge?: string;
  children?: ReactNode;
  eyebrow: string;
  title: string;
};

export function PageHero({ badge, children, eyebrow, title }: PageHeroProps) {
  return (
    <header className="internal-hero exacta-container">
      <div>
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
      </div>
      <div className="internal-hero__support">
        {badge ? <Badge tone="accent">{badge}</Badge> : null}
        {children}
      </div>
    </header>
  );
}
