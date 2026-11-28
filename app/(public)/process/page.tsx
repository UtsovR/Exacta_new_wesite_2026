import Image from "next/image";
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
import processWorkflowImage from "@/image_assets/process-workflow.webp";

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
      <figure className="editorial-visual exacta-container">
        <Image
          alt="A structured seven-stage digital project workflow from discovery to reporting"
          fill
          priority
          sizes="(min-width: 80rem) 75rem, calc(100vw - 2rem)"
          src={processWorkflowImage}
        />
      </figure>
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
