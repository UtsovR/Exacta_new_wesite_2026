import type { ProcessStepDetail } from "@/features/public-content";

export type ProcessDetailTimelineProps = {
  steps: ProcessStepDetail[];
};

export function ProcessDetailTimeline({ steps }: ProcessDetailTimelineProps) {
  return (
    <section
      aria-labelledby="process-detail-title"
      className="process-detail exacta-container"
      data-phase="process-detail"
    >
      <div className="process-detail__layout">
        <aside className="process-detail__sticky">
          <p className="eyebrow">Work Process</p>
          <h2 id="process-detail-title">A visible route from brief to support.</h2>
          <p>
            Each stage has a defined purpose, client checkpoint and practical
            output so the work does not feel vague once production begins.
          </p>
          <nav aria-label="Process steps" className="process-detail__nav">
            {steps.map((step, index) => (
              <a href={`#process-step-${index + 1}`} key={step.title}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                {step.title}
              </a>
            ))}
          </nav>
        </aside>

        <div className="process-detail__steps">
          {steps.map((step, index) => (
            <article
              className="process-detail-card"
              id={`process-step-${index + 1}`}
              key={step.title}
            >
              <div className="process-detail-card__topline">
                <span aria-hidden="true" className="process-detail-card__number">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <p className="eyebrow">{step.stage}</p>
              </div>
              <h3>{step.title}</h3>
              <p>{step.summary}</p>
              <div className="process-detail-card__columns">
                <div>
                  <h4>What happens</h4>
                  <ul>
                    {step.activities.map((activity) => (
                      <li key={activity}>{activity}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4>Client receives</h4>
                  <ul>
                    {step.deliverables.map((deliverable) => (
                      <li key={deliverable}>{deliverable}</li>
                    ))}
                  </ul>
                </div>
              </div>
              <p className="process-detail-card__checkpoint">
                <strong>Checkpoint:</strong> {step.clientCheckpoint}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
