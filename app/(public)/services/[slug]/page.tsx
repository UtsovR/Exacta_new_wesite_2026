import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ActionLink, Badge } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { JsonLd } from "@/components/seo";
import {
  FinalPageCta,
  InternalSection,
  PageHero,
  PlaceholderNotice,
  ServiceSummaryCard,
  ServiceVisual
} from "@/components/public/internal";
import { getServiceBySlug, services } from "@/features/public-content";
import { createServiceDetailJsonLd, createServiceMetadata } from "@/lib/seo";

type ServicePageProps = {
  params: Promise<{
    slug: string;
  }>;
};

export function generateStaticParams() {
  return services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({
  params
}: ServicePageProps): Promise<Metadata> {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    return {};
  }

  return createServiceMetadata(service);
}

export default async function ServiceDetailPage({ params }: ServicePageProps) {
  const { slug } = await params;
  const service = getServiceBySlug(slug);

  if (!service) {
    notFound();
  }

  const relatedServices = service.relatedSlugs
    .map((relatedSlug) => getServiceBySlug(relatedSlug))
    .filter((relatedService) => relatedService !== undefined);

  return (
    <main className="internal-page" id="main-content">
      <JsonLd
        data={createServiceDetailJsonLd(service)}
        id={`json-ld-service-${service.slug}`}
      />
      <PageHero
        badge="Final keyword targeting pending research"
        eyebrow="Service Detail"
        title={service.title}
      >
        <p>{service.description}</p>
        <ActionLink href="/get-in-touch" trailingIcon={<ArrowRight />} variant="primary">
          Enquire About This Service
        </ActionLink>
      </PageHero>
      <ServiceVisual
        className="service-detail-visual exacta-container"
        priority
        service={service}
        sizes="(min-width: 80rem) 75rem, calc(100vw - 2rem)"
      />
      <InternalSection
        description="The service content is intentionally unique to the page and can be expanded after final SEO research."
        eyebrow="Problems solved"
        title="Built for real business gaps."
      >
        <div className="internal-grid internal-grid--four">
          {service.problems.map((problem) => (
            <article className="internal-card" key={problem}>
              <h3>{problem}</h3>
            </article>
          ))}
        </div>
      </InternalSection>
      <InternalSection eyebrow="Scope of work" title="What Exacta can handle.">
        <ul className="internal-list">
          {service.scope.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </InternalSection>
      <InternalSection eyebrow="Deliverables" title="What clients receive.">
        <ul className="internal-list internal-list--columns">
          {service.deliverables.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </InternalSection>
      <InternalSection eyebrow="Process" title="A clear path from brief to support.">
        <ol className="internal-process-list">
          {service.process.map((item, index) => (
            <li key={item}>
              <span>{String(index + 1).padStart(2, "0")}</span>
              {item}
            </li>
          ))}
        </ol>
      </InternalSection>
      <InternalSection eyebrow="FAQs" title="Important service notes.">
        <div className="internal-grid internal-grid--two">
          {service.faqs.map((faq) => (
            <article className="internal-card" key={faq.question}>
              <Badge tone="neutral">FAQ</Badge>
              <h3>{faq.question}</h3>
              <p>{faq.answer}</p>
            </article>
          ))}
        </div>
      </InternalSection>
      <InternalSection eyebrow="Related services" title="Useful next steps.">
        <div className="internal-grid internal-grid--three">
          {relatedServices.map((relatedService) => (
            <ServiceSummaryCard key={relatedService.slug} service={relatedService} />
          ))}
        </div>
      </InternalSection>
      <PlaceholderNotice
        items={[
          "Final service SEO keywords",
          "Approved service imagery",
          "Exact package deliverable counts",
          "Commercial pricing or package details, if approved"
        ]}
      />
      <FinalPageCta title={`Start a ${service.title} project.`} />
    </main>
  );
}
