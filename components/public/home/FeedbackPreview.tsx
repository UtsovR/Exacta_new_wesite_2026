import { ActionLink, Badge } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { clientTestimonials } from "./home-data";
import { TestimonialCard } from "./TestimonialCard";

export function FeedbackPreview() {
  return (
    <section className="home-feedback section-block" data-section="feedback" aria-labelledby="feedback-title">
      <div className="exacta-container">
        <div className="home-feedback__header">
          <div>
            <Badge tone="accent">Client stories · 5-star experiences</Badge>
            <h2 id="feedback-title">Trusted by businesses built to grow.</h2>
            <p className="home-feedback__intro">
              A selection of sample client stories showcasing the standard of
              partnership and delivery you can expect from Exacta.
            </p>
          </div>
          <ActionLink href="/feedback" trailingIcon={<ArrowRight />} variant="secondary">
            Share Feedback
          </ActionLink>
        </div>
        <div className="home-feedback__grid">
          {clientTestimonials.map((feedback) => (
            <TestimonialCard feedback={feedback} key={feedback.feedback} />
          ))}
        </div>
      </div>
    </section>
  );
}
