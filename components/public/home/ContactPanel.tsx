import { OfficeMap } from "@/components/public/OfficeMap";
import { ActionLink } from "@/components/ui";
import { ArrowRight, Mail, MapPin } from "@/components/ui/icons";
import { contactPreview, homeLinks } from "./home-data";

export function ContactPanel() {
  return (
    <section className="home-contact section-block" data-section="contact" aria-labelledby="contact-title">
      <div className="exacta-container home-contact__layout">
        <div className="home-contact__copy">
          <p className="eyebrow">Find and Reach Exacta</p>
          <h2 id="contact-title">{contactPreview.headline}</h2>
          <address className="home-contact__details">
            <div>
              <span>Call us</span>
              <a href="tel:+917595045107">{contactPreview.phone}</a>
            </div>
            <div>
              <span>Email</span>
              <a href={`mailto:${contactPreview.email}`}>{contactPreview.email}</a>
            </div>
            <div>
              <span>Visit our office</span>
              <p>{contactPreview.address}</p>
            </div>
            <div>
              <span>Business hours</span>
              <p>{contactPreview.businessHours}</p>
            </div>
          </address>
          <div className="home-contact__actions">
            <ActionLink href={homeLinks.getInTouch} trailingIcon={<ArrowRight />} variant="primary">
              Start a Project
            </ActionLink>
            <ActionLink href={homeLinks.contact} trailingIcon={<Mail />} variant="secondary">
              Contact Details
            </ActionLink>
          </div>
        </div>
        <OfficeMap className="home-contact__map">
          <a
            aria-label="Open Exacta Web Solution location in Google Maps"
            className="home-contact__map-link"
            href={contactPreview.mapLink}
            rel="noreferrer"
            target="_blank"
          >
            <MapPin aria-hidden="true" />
            <span>Open in Google Maps</span>
          </a>
        </OfficeMap>
      </div>
    </section>
  );
}
