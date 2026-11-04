import { ActionLink } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import type { services } from "./home-data";

type Service = (typeof services)[number];

export function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="home-service-card">
      <div className="home-service-card__top">
        <span>{service.index}</span>
        <span>{service.kicker}</span>
      </div>
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <div className="home-service-card__deliverables">
        <span>Deliverables</span>
        <p>{service.deliverables}</p>
      </div>
      <ActionLink href={service.href} size="sm" trailingIcon={<ArrowRight />} variant="secondary">
        Explore {service.kicker}
      </ActionLink>
    </article>
  );
}
