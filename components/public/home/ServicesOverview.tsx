import { SectionHeading } from "@/components/public/SectionHeading";
import { services } from "./home-data";
import { ServiceCard } from "./ServiceCard";

export function ServicesOverview() {
  return (
    <section className="home-services section-block" data-section="services" aria-labelledby="services-title">
      <div className="exacta-container">
        <SectionHeading
          description="A connected service system for visibility, content, campaigns, creative assets and custom web platforms."
          eyebrow="What We Do"
          title="Everything your business needs to grow digitally."
        />
        <div className="home-services__grid">
          {services.map((service) => (
            <ServiceCard key={service.title} service={service} />
          ))}
        </div>
      </div>
    </section>
  );
}
