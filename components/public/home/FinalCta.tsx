import { ActionLink } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { homeLinks } from "./home-data";

export function FinalCta() {
  return (
    <section className="home-final-cta section-block" data-section="final-cta" aria-labelledby="final-cta-title">
      <div className="exacta-container home-final-cta__inner">
        <p className="eyebrow">Have a project in mind?</p>
        <h2 id="final-cta-title">Let&apos;s turn your idea into impact.</h2>
        <ActionLink href={homeLinks.getInTouch} trailingIcon={<ArrowRight />} variant="accent">
          Start a Project
        </ActionLink>
      </div>
    </section>
  );
}
