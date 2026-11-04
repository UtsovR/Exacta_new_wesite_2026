import { ActionLink } from "@/components/ui";
import { ArrowRight, MapPin } from "@/components/ui/icons";
import { JsonLd } from "@/components/seo";
import {
  FinalPageCta,
  InternalSection,
  PageHero
} from "@/components/public/internal";
import { contactDetails } from "@/features/public-content";
import {
  createFaqPageJsonLd,
  createPageMetadata,
  createStaticPageBreadcrumbJsonLd
} from "@/lib/seo";

export const metadata = createPageMetadata("contact");

const contactFaqs = [
  {
    answer:
      "Yes. The enquiry flow supports combined website, marketing and creative requirements.",
    question: "Can I request multiple services?"
  },
  {
    answer:
      "Proposal details will be handled after consultation and scope confirmation.",
    question: "Will Exacta provide a proposal?"
  }
];

export default function ContactPage() {
  return (
    <main className="internal-page" id="main-content">
      <JsonLd
        data={[
          createStaticPageBreadcrumbJsonLd("contact"),
          createFaqPageJsonLd(contactFaqs)
        ]}
        id="json-ld-contact"
      />
      <PageHero
        badge="Contact information"
        eyebrow="CONTACT"
        title="LET’S START A CONVERSATION."
      >
        <p>
          Connect with Exacta Web Solution for project enquiries,
          collaborations, or general assistance.
        </p>
      </PageHero>
      <InternalSection
        description="Visit our office, call us, or send us an email. Our team will be happy to assist you."
        eyebrow="CONTACT DETAILS"
        title="HERE’S HOW TO REACH US."
      >
        <div className="internal-grid internal-grid--two">
          <address className="internal-card internal-address">
            <div>
              <strong>Office address</strong>
              <span>{contactDetails.address}</span>
            </div>
            <div>
              <strong>Primary phone</strong>
              <a href="tel:+917595045107">{contactDetails.phone}</a>
            </div>
            <div>
              <strong>Alternative phone</strong>
              <a href="tel:+917595043518">{contactDetails.alternatePhone}</a>
            </div>
            <div>
              <strong>Email</strong>
              <a href={`mailto:${contactDetails.email}`}>{contactDetails.email}</a>
            </div>
            <div>
              <strong>Business hours</strong>
              <span>{contactDetails.businessHours}</span>
            </div>
          </address>
          <div className="internal-card internal-map-placeholder">
            <iframe
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              src="https://www.google.com/maps?q=4%2F36A%2C%20Chanditala%20Ln%2C%20Nehru%20Colony%2C%20Regent%20Park%2C%20Tollygunge%2C%20Kolkata%2C%20West%20Bengal%20700040&output=embed"
              title="Exacta Web Solution office location on Google Maps"
            />
            <a
              aria-label="Open Exacta Web Solution location in Google Maps"
              className="internal-map-placeholder__link"
              href={contactDetails.mapLink}
              rel="noreferrer"
              target="_blank"
            >
              <MapPin aria-hidden="true" />
              <span>Open in Google Maps</span>
            </a>
          </div>
        </div>
      </InternalSection>
      <InternalSection eyebrow="Frequently asked questions" title="Before you contact us.">
        <div className="internal-grid internal-grid--two">
          {contactFaqs.map((faq) => (
            <article className="internal-card" key={faq.question}>
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </article>
          ))}
        </div>
      </InternalSection>
      <FinalPageCta title="Start the conversation with Exacta." />
      <div className="internal-floating-action exacta-container">
        <ActionLink href="/get-in-touch" trailingIcon={<ArrowRight />} variant="primary">
          Open Get in Touch Form
        </ActionLink>
      </div>
    </main>
  );
}
