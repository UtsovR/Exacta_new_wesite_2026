import { EnquiryForm } from "@/components/forms/EnquiryForm";
import { FinalPageCta, PageHero } from "@/components/public/internal";
import { StaticPageJsonLd } from "@/components/seo";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata("getInTouch");

export default function GetInTouchPage() {
  return (
    <main className="internal-page" id="main-content">
      <StaticPageJsonLd page="getInTouch" />
      <PageHero
        eyebrow="Get in Touch"
        title="Tell Exacta about your project."
      >
        <p>
          Share the service you need, your contact details and the project
          context, then review and send your enquiry in WhatsApp.
        </p>
      </PageHero>
      <section className="internal-section exacta-container">
        <EnquiryForm />
      </section>
      <FinalPageCta title="Ready to discuss your project?" />
    </main>
  );
}
