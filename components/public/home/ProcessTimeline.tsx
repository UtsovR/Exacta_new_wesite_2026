import { SectionHeading } from "@/components/public/SectionHeading";
import { processSteps } from "./home-data";

export function ProcessTimeline() {
  return (
    <section className="home-process section-block" data-section="process" aria-labelledby="process-title">
      <div className="exacta-container home-process__layout">
        <div className="home-process__sticky">
          <SectionHeading
            description="A clear sequence from discovery to reporting, designed so every deliverable has approval, quality checks and handover."
            eyebrow="How We Work"
            title="A practical process from idea to growth system."
          />
        </div>
        <div className="home-process__steps">
          <div className="home-process__progress" aria-hidden="true">
            <span data-process-progress />
          </div>
          {processSteps.map((step, index) => (
            <article className="home-process-step" key={step.title}>
              <span className="home-process-step__number">
                {String(index + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="eyebrow">{step.stage}</p>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <ul>
                  {step.deliverables.map((deliverable) => (
                    <li key={deliverable}>{deliverable}</li>
                  ))}
                </ul>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
