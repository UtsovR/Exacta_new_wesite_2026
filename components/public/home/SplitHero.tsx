import { ActionLink, Badge } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { heroHighlights, homeLinks } from "./home-data";
import { HeroVisual } from "./HeroVisual";

export function SplitHero() {
  return (
    <section className="home-hero exacta-container" data-section="hero">
      <div className="home-hero__content">
        <Badge tone="accent">Best Digital Marketing and Web Development Agency in Kolkata</Badge>
        <h1>Digital growth, amplified.</h1>
        <p className="home-hero__tagline">Strategy, technology and creative production for businesses ready to grow online.</p>
        <p className="home-hero__intro">
          We combine strategy, content, campaign execution and custom website
          development to build stronger digital identities and measurable
          business growth.
        </p>
        <div className="home-hero__actions">
          <ActionLink href={homeLinks.getInTouch} trailingIcon={<ArrowRight />} variant="primary">
            Start a Project
          </ActionLink>
          <ActionLink href={homeLinks.work} trailingIcon={<ArrowRight />} variant="ghost">
            Explore Our Work
          </ActionLink>
        </div>
        <ul className="home-hero__highlights" aria-label="Service highlights">
          {heroHighlights.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>
      <HeroVisual />
    </section>
  );
}
