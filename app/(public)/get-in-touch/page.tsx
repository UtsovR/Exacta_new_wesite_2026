import { getServerEnv } from "@/lib/env";
import { EnquiryForm } from "@/components/forms";
import { FinalPageCta, PageHero, PlaceholderNotice } from "@/components/public/internal";
import { StaticPageJsonLd } from "@/components/seo";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata("getInTouch");

export default function GetInTouchPage() {
  const { TURNSTILE_SITE_KEY } = getServerEnv();

  return (
    <main className="internal-page" id="main-content">
      <StaticPageJsonLd page="getInTouch" />
      <PageHero
        badge="Secure enquiry form"
        eyebrow="Get in Touch"
        title="Tell Exacta about your project."
      >
        <p>
          Share the service you need, your contact details and the project
          context. Exacta will review the enquiry and respond through your
          preferred communication method.
        </p>
      </PageHero>
      <section className="internal-section exacta-container">
        <EnquiryForm turnstileSiteKey={TURNSTILE_SITE_KEY} />
      </section>
      <PlaceholderNotice
        items={[
          "Live Supabase project credentials",
          "Resend API key, sender and notification recipient",
          "Cloudflare Turnstile keys for production spam protection",
          "Optional customer confirmation approval",
          "Admin dashboard connection for viewing submitted enquiries"
        ]}
      />
      <FinalPageCta title="Ready to discuss your project?" />
    </main>
  );
}
