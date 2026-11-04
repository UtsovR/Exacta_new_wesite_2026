import {
  FinalPageCta,
  InternalSection,
  PageHero,
  PlaceholderNotice,
  ServiceSummaryCard
} from "@/components/public/internal";
import { JsonLd } from "@/components/seo";
import { services } from "@/features/public-content";
import {
  createPageMetadata,
  createServiceItemListJsonLd,
  createStaticPageBreadcrumbJsonLd
} from "@/lib/seo";

export const metadata = createPageMetadata("services");

export default function ServicesPage() {
  return (
    <main className="internal-page" id="main-content">
      <JsonLd
        data={[
          createStaticPageBreadcrumbJsonLd("services"),
          createServiceItemListJsonLd(services)
        ]}
        id="json-ld-services"
      />
      <PageHero
        badge="Service taxonomy includes separate Google Ads and Meta Ads routes"
        eyebrow="Services"
        title="Digital services built around growth, visibility and delivery."
      >
        <p>
          Exacta Web Solution connects content, local visibility, advertising,
          creative production and website development into one service system.
        </p>
      </PageHero>
      <InternalSection
        description="Each service page includes scope, problems solved, deliverables, process, related services and an enquiry CTA."
        eyebrow="Service index"
        title="Choose the right growth channel."
      >
        <div className="internal-grid internal-grid--two">
          {services.map((service) => (
            <ServiceSummaryCard key={service.slug} service={service} />
          ))}
        </div>
      </InternalSection>
      <PlaceholderNotice
        items={[
          "Final service SEO keywords",
          "Approved service visuals or icons",
          "Final package deliverable counts",
          "Service taxonomy decision for combined advertising and standalone SEO routes"
        ]}
      />
      <FinalPageCta title="Tell us which service your business needs." />
    </main>
  );
}
