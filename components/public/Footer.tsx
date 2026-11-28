import Link from "next/link";
import { FooterMotion } from "@/components/animation/FooterMotion";
import { ActionLink } from "@/components/ui/ActionLink";
import { ArrowRight } from "@/components/ui/icons";
import { BrandMark } from "./BrandMark";
import { SocialIcon } from "./SocialIcon";
import {
  footerLegalNavigation,
  getInTouchHref,
  primaryNavigation,
  publicContactDetails,
  serviceNavigation,
  socialNavigation
} from "./navigation-data";

export function Footer() {
  const year = new Date().getFullYear();

  return (
    <FooterMotion>
      <div className="public-footer__line" aria-hidden="true" />
      <div className="exacta-container public-footer__inner">
        <section className="public-footer__cta" aria-labelledby="footer-cta-title">
          <div>
            <p className="eyebrow">Ready to grow?</p>
            <h2 id="footer-cta-title">Start a Project with Exacta.</h2>
          </div>
          <ActionLink href={getInTouchHref} trailingIcon={<ArrowRight />} variant="accent">
            Get in Touch
          </ActionLink>
        </section>

        <div className="public-footer__grid">
          <div className="public-footer__brand">
            <BrandMark inverted />
            <p>
              Exacta Web Solution creates business-focused websites, marketing
              systems and creative digital assets for measurable growth.
            </p>
            <div className="public-footer__socials" aria-label="Social links">
              {socialNavigation.map((item) => (
                <Link
                  aria-label={`Visit Exacta on ${item.label}`}
                  className="social-icon-link"
                  href={item.href}
                  key={item.href}
                  prefetch={false}
                  rel="noreferrer"
                  target="_blank"
                >
                  <SocialIcon label={item.label} />
                </Link>
              ))}
            </div>
          </div>

          <nav aria-label="Footer navigation" className="public-footer__nav">
            <h2>Navigation</h2>
            {primaryNavigation.map((item) => (
              <Link href={item.href} key={item.href} prefetch={false}>
                {item.label}
              </Link>
            ))}
          </nav>

          <nav aria-label="Footer services" className="public-footer__nav">
            <h2>Services</h2>
            {serviceNavigation.map((item) => (
              <Link href={item.href} key={item.href} prefetch={false}>
                {item.label}
              </Link>
            ))}
          </nav>

          <address className="public-footer__contact">
            <h2>Contact</h2>
            <span>{publicContactDetails.address}</span>
            <span>{publicContactDetails.phone}</span>
            <span>{publicContactDetails.email}</span>
            <span>{publicContactDetails.businessHours}</span>
          </address>
        </div>

        <div className="public-footer__legal">
          <p>Copyright {year} Exacta Web Solution. All rights reserved.</p>
          <nav aria-label="Legal links">
            {footerLegalNavigation.map((item) => (
              <Link href={item.href} key={item.href} prefetch={false}>
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>
    </FooterMotion>
  );
}
