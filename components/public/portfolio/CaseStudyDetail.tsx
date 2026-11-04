import { ActionLink, Badge } from "@/components/ui";
import { ArrowRight, ExternalLink, Quote } from "@/components/ui/icons";
import { FinalPageCta, InternalSection, PageHero } from "@/components/public/internal";
import type {
  PortfolioProject,
  PortfolioResult,
  PortfolioTestimonial
} from "@/features/portfolio";
import { PortfolioMediaFrame } from "./PortfolioMediaFrame";

export type CaseStudyDetailProps = {
  approvedTestimonial?: PortfolioTestimonial;
  nextProject?: PortfolioProject;
  project: PortfolioProject;
  verifiedResults: PortfolioResult[];
};

export function CaseStudyDetail({
  approvedTestimonial,
  nextProject,
  project,
  verifiedResults
}: CaseStudyDetailProps) {
  return (
    <main className="internal-page" id="main-content">
      <PageHero
        badge="Approved visuals and verified results pending"
        eyebrow={project.industry}
        title={project.title}
      >
        <p>{project.summary}</p>
      </PageHero>

      <section className="case-study-hero exacta-container" data-case-section="hero">
        <PortfolioMediaFrame
          asset={project.cover}
          className="case-study-hero__media"
          priority
        />
        <div className="case-study-hero__panel">
          <p className="eyebrow">Client Overview</p>
          <h2>{project.clientName}</h2>
          <p>{project.background}</p>
          <div className="case-study-hero__tags">
            {project.services.map((service) => (
              <Badge key={service}>{service}</Badge>
            ))}
          </div>
        </div>
      </section>

      <InternalSection eyebrow="Challenge" title="Business problem.">
        <div className="case-study-copy" data-case-section="challenge">
          <p>{project.challenge}</p>
        </div>
      </InternalSection>

      <InternalSection eyebrow="Objective" title="What the project needed to achieve.">
        <div className="case-study-copy" data-case-section="objective">
          <p>{project.objective}</p>
        </div>
      </InternalSection>

      <InternalSection eyebrow="Strategy" title="Exacta approach.">
        <div className="case-study-copy" data-case-section="strategy">
          <p>{project.strategy}</p>
        </div>
      </InternalSection>

      <InternalSection eyebrow="Execution" title="Delivery details.">
        <div className="case-study-copy" data-case-section="execution">
          <p>{project.execution}</p>
        </div>
      </InternalSection>

      <InternalSection eyebrow="Deliverables" title="What was prepared.">
        <ul className="case-study-list" data-case-section="deliverables">
          {project.deliverables.map((deliverable) => (
            <li key={deliverable}>{deliverable}</li>
          ))}
        </ul>
      </InternalSection>

      <InternalSection
        description="Only verified and approved performance information is shown publicly."
        eyebrow="Results"
        title="Verified outcomes."
      >
        <div className="case-study-results" data-case-section="results">
          {verifiedResults.length > 0 ? (
            verifiedResults.map((result) => (
              <article key={result.label}>
                <span>{result.label}</span>
                <strong>{result.value}</strong>
              </article>
            ))
          ) : (
            <article className="case-study-results__pending">
              <span>Verification status</span>
              <strong>Verified results pending approval</strong>
            </article>
          )}
        </div>
      </InternalSection>

      <InternalSection eyebrow="Gallery" title="Approved visual assets.">
        <div className="case-study-gallery" data-case-section="gallery">
          {project.gallery.map((asset) => (
            <PortfolioMediaFrame asset={asset} key={asset.label} />
          ))}
        </div>
      </InternalSection>

      <InternalSection eyebrow="Client Feedback" title="Approved testimonial.">
        <div className="case-study-testimonial" data-case-section="testimonial">
          <Quote aria-hidden="true" />
          {approvedTestimonial ? (
            <>
              <p>{approvedTestimonial.quote}</p>
              <span>{approvedTestimonial.attribution}</span>
            </>
          ) : (
            <>
              <p>
                Client testimonial is pending approval and will only appear after
                publication permission is confirmed.
              </p>
              <span>Feedback pending approval</span>
            </>
          )}
        </div>
      </InternalSection>

      <section className="case-study-next exacta-container" data-case-section="next-project">
        <div>
          <p className="eyebrow">Next Project</p>
          <h2>{nextProject?.title ?? "More approved work coming soon."}</h2>
          <p>
            {nextProject?.summary ??
              "Additional case studies will be connected after client permissions and assets are confirmed."}
          </p>
        </div>
        {nextProject ? (
          <ActionLink
            href={`/case-studies/${nextProject.slug}`}
            trailingIcon={<ArrowRight />}
            variant="secondary"
          >
            View Next Project
          </ActionLink>
        ) : null}
        {project.websiteUrl ? (
          <a
            className="case-study-next__external"
            href={project.websiteUrl}
            rel="noreferrer"
            target="_blank"
          >
            Visit live project <ExternalLink aria-hidden="true" />
          </a>
        ) : null}
      </section>

      <FinalPageCta title="Plan a case-study-worthy project." />
    </main>
  );
}
