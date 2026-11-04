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
        <div className="home-contact__map">
          <iframe
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            src="https://www.google.com/maps?q=4%2F36A%2C%20Chanditala%20Ln%2C%20Nehru%20Colony%2C%20Regent%20Park%2C%20Tollygunge%2C%20Kolkata%2C%20West%20Bengal%20700040&output=embed"
            title="Exacta Web Solution office location on Google Maps"
          />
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
        </div>
      </div>
    </section>
  );
}
