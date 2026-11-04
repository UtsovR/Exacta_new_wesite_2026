import { InternalSection, PageHero, PlaceholderNotice } from "@/components/public/internal";
import { StaticPageJsonLd } from "@/components/seo";
import { createPageMetadata } from "@/lib/seo";

export const metadata = createPageMetadata("privacy");

export default function PrivacyPolicyPage() {
  return (
    <main className="internal-page" id="main-content">
      <StaticPageJsonLd page="privacy" />
      <PageHero
        badge="Legal copy requires owner/legal review"
        eyebrow="Privacy Policy"
        title="Privacy policy placeholder."
      >
        <p>
          This page reserves the final privacy policy route. The final copy
          should cover enquiry data, feedback submissions, analytics, cookies,
          third-party services and retention policies.
        </p>
      </PageHero>
      <InternalSection eyebrow="Draft structure" title="Required policy topics.">
        <ul className="internal-list internal-list--columns">
          <li>Information collected through forms</li>
          <li>How enquiry and feedback data is used</li>
          <li>Analytics and tracking tools</li>
          <li>Third-party services such as Supabase, Resend and hosting providers</li>
          <li>Data retention and deletion requests</li>
          <li>Contact method for privacy queries</li>
        </ul>
      </InternalSection>
      <PlaceholderNotice
        items={["Final privacy policy copy", "Legal review", "Official privacy contact email"]}
      />
    </main>
  );
}
