import { ActionLink } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import type { ServiceDetail } from "@/features/public-content";
import { ServiceVisual } from "./ServiceVisual";

function getServiceCtaLabel(service: ServiceDetail) {
  return (
    service.ctaLabel ??
    service.slug
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ")
  );
}

export function ServiceSummaryCard({ service }: { service: ServiceDetail }) {
  return (
    <article className="internal-card service-summary-card">
      <ServiceVisual service={service} />
      <p className="eyebrow">{service.slug.replaceAll("-", " ")}</p>
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <ActionLink href={service.href} size="sm" trailingIcon={<ArrowRight />} variant="secondary">
        Explore {getServiceCtaLabel(service)}
      </ActionLink>
    </article>
  );
}
