import Image from "next/image";
import directorPortrait from "@/image_assets/director_portrait.png";
import { ActionLink } from "@/components/ui";
import { ArrowRight, Quote } from "@/components/ui/icons";
import { FinalPageCta, PageHero, PlaceholderNotice } from "@/components/public/internal";
import { JsonLd } from "@/components/seo";
import { directorProfile } from "@/features/public-content";
import { DirectorMessageText } from "@/components/public/DirectorMessageText";
import {
  createDirectorPersonJsonLd,
  createPageMetadata,
  createStaticPageBreadcrumbJsonLd
} from "@/lib/seo";

export const metadata = createPageMetadata("directorsDesk");

export default function DirectorsDeskPage() {
  return (
    <main className="internal-page" id="main-content">
      <JsonLd
        data={[
          createStaticPageBreadcrumbJsonLd("directorsDesk"),
          createDirectorPersonJsonLd()
        ]}
        id="json-ld-directors-desk"
      />
      <PageHero
        eyebrow="Director's Desk"
        title={directorProfile.name}
      >
        <p>{directorProfile.role}</p>
      </PageHero>
      <section className="internal-feature exacta-container">
        <div className="internal-feature__media internal-feature__media--portrait">
          <Image src={directorPortrait} alt="Priyanka Arya, Director of Exacta Web Solution" fill sizes="(min-width: 64rem) 45vw, 100vw" />
        </div>
        <div className="internal-feature__copy">
          <Quote aria-hidden="true" />
          <h2>A message from leadership.</h2>
          <DirectorMessageText />
          <ActionLink href="/about" trailingIcon={<ArrowRight />} variant="secondary">
            About Exacta
          </ActionLink>
        </div>
      </section>
      <PlaceholderNotice
        items={[
          "Signature image, if available",
          "Leadership introduction"
        ]}
      />
      <FinalPageCta title="Build with a team that values long-term relationships." />
    </main>
  );
}
