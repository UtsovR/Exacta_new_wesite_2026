import { InternalSection, PageHero, PlaceholderNotice } from "@/components/public/internal";
import { StaticPageJsonLd } from "@/components/seo";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata("terms");

export default function TermsAndConditionsPage() {
  return (
    <main className="internal-page" id="main-content">
      <StaticPageJsonLd page="terms" />
      <PageHero
        badge="Legal copy requires owner/legal review"
        eyebrow="Terms and Conditions"
        title="Terms and conditions placeholder."
      >
        <p>
          This page reserves the final terms route. The final copy should define
          website use, service limitations, intellectual property, payment terms,
          maintenance limits and disclaimers.
        </p>
      </PageHero>
      <InternalSection eyebrow="Draft structure" title="Required terms topics.">
        <ul className="internal-list internal-list--columns">
          <li>Website usage terms</li>
          <li>Service enquiry limitations</li>
          <li>Advertising budget disclaimer</li>
          <li>SEO and ranking disclaimer</li>
          <li>Maintenance scope limitations</li>
          <li>Ownership and intellectual property notes</li>
        </ul>
      </InternalSection>
      <PlaceholderNotice
        items={["Final terms copy", "Legal review", "Commercial policy alignment"]}
      />
    </main>
  );
}
