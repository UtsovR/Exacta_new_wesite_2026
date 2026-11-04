import { FinalPageCta, InternalSection, PageHero } from "@/components/public/internal";
import { StaticPageJsonLd } from "@/components/seo";
import {
  DeliverableDetailTabs,
  ProcessDetailTimeline
} from "@/components/public/process";
import {
  deliverableGroups,
  detailedProcessSteps,
  processAssuranceNotes
} from "@/features/public-content";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata("process");

export default function ProcessPage() {
  return (
    <main className="internal-page" id="main-content">
      <StaticPageJsonLd page="process" />
      <PageHero eyebrow="Our Process" title="Seven clear stages from discovery to support.">
        <p>
          The process keeps planning, production, approval, launch and reporting
          visible for clients at every stage.
        </p>
      </PageHero>
      <ProcessDetailTimeline steps={detailedProcessSteps} />
      <DeliverableDetailTabs groups={deliverableGroups} />
      <InternalSection
        description="These notes keep the process transparent while final package quantities and client assets remain pending approved scope."
        eyebrow="Delivery Notes"
        title="Clear expectations before launch."
      >
        <ul className="process-assurance-list">
          {processAssuranceNotes.map((note) => (
            <li key={note}>
              <span aria-hidden="true">+</span>
              {note}
            </li>
          ))}
        </ul>
      </InternalSection>
      <FinalPageCta title="Bring your project into a clear process." />
    </main>
  );
}
