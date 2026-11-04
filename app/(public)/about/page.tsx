import { ActionLink } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { StaticPageJsonLd } from "@/components/seo";
import {
  FinalPageCta,
  InternalSection,
  PageHero,
  PlaceholderNotice
} from "@/components/public/internal";
import { companyOverview } from "@/features/public-content";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata("about");

export default function AboutPage() {
  return (
    <main className="internal-page" id="main-content">
      <StaticPageJsonLd page="about" />
      <PageHero
        badge="Company story details pending final owner review"
        eyebrow="About Exacta"
        title="A practical digital team for ambitious businesses."
      >
        <p>{companyOverview.overview}</p>
      </PageHero>
      <InternalSection
        description={companyOverview.difference}
        eyebrow="What makes Exacta different"
        title="Creative, technical and campaign work under one roof."
      >
        <div className="internal-grid internal-grid--three">
          <article className="internal-card">
            <h3>Mission</h3>
            <p>{companyOverview.mission}</p>
          </article>
          <article className="internal-card">
            <h3>Vision</h3>
            <p>{companyOverview.vision}</p>
          </article>
          <article className="internal-card">
            <h3>Philosophy</h3>
            <p>{companyOverview.philosophy}</p>
          </article>
        </div>
      </InternalSection>
      <InternalSection
        description="Company establishment year, client count, industries served and verified numbers are pending."
        eyebrow="Proof pending"
        title="Only approved facts will be published."
      >
        <div className="internal-action-row">
          <ActionLink href="/team" trailingIcon={<ArrowRight />} variant="secondary">
            Meet Our Team
          </ActionLink>
          <ActionLink href="/directors-desk" trailingIcon={<ArrowRight />} variant="secondary">
            Director&apos;s Desk
          </ActionLink>
        </div>
      </InternalSection>
      <PlaceholderNotice />
      <FinalPageCta />
    </main>
  );
}
