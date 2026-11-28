import Image from "next/image";
import directorPortrait from "@/image_assets/director_portrait.png";
import { ActionLink } from "@/components/ui";
import { ArrowRight, Quote } from "@/components/ui/icons";

export function DirectorMessage() {
  return (
    <section className="home-director section-block" data-section="director" aria-labelledby="director-title">
      <div className="exacta-container home-director__layout">
        <div className="home-director__portrait">
          <Image src={directorPortrait} alt="Priyanka Arya, Director of Exacta Web Solution" fill sizes="(min-width: 64rem) 45vw, 100vw" />
        </div>
        <div className="home-director__message">
          <Quote aria-hidden="true" />
          <p className="eyebrow">Director&apos;s Desk</p>
          <h2 id="director-title">Priyanka Arya</h2>
          <p className="home-director__role">Director</p>
          <p>
            Director&apos;s message to be provided. This space will communicate
            Exacta&apos;s commitment to client success, creativity, innovation,
            quality service and long-term relationships.
          </p>
          <ActionLink href="/about" trailingIcon={<ArrowRight />} variant="secondary">
            About Exacta
          </ActionLink>
        </div>
      </div>
    </section>
  );
}
