import "@/styles/portfolio.css";
import {
  FinalPageCta,
  InternalSection,
  PageHero,
  PlaceholderNotice
} from "@/components/public/internal";
import { PortfolioExplorer } from "@/components/public/portfolio";
import { JsonLd } from "@/components/seo";
import { portfolioCategories, publishedPortfolioProjects } from "@/features/portfolio";
import {
  createPageMetadata,
  createPortfolioItemListJsonLd,
  createStaticPageBreadcrumbJsonLd
} from "@/lib/seo";

export const metadata = createPageMetadata("work");

export default function WorkPage() {
  return (
    <main className="internal-page" id="main-content">
      <JsonLd
        data={[
          createStaticPageBreadcrumbJsonLd("work"),
          createPortfolioItemListJsonLd(publishedPortfolioProjects)
        ]}
        id="json-ld-work"
      />
      <PageHero
        badge="Approved visuals and verified results pending"
        eyebrow="Our Work"
        title="Selected work and case studies."
      >
        <p>
          Portfolio items are structured now and will be connected to approved
          assets, galleries and verified results when available.
        </p>
      </PageHero>
      <InternalSection
        description="Use the filters to scan approved public placeholders by service category. Draft or unapproved projects remain hidden."
        eyebrow="Project grid"
        title="Case-study ready work."
      >
        <PortfolioExplorer
          categories={portfolioCategories}
          projects={publishedPortfolioProjects}
        />
      </InternalSection>
      <PlaceholderNotice
        items={[
          "Approved project cover images",
          "Client permission for names and industries",
          "Verified project results",
          "Portfolio galleries and video previews"
        ]}
      />
      <FinalPageCta title="Want your project to be next?" />
    </main>
  );
}
