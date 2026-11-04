import { StarRating } from "@/components/ui";
import type { clientTestimonials } from "./home-data";

type Feedback = (typeof clientTestimonials)[number];

export function TestimonialCard({ feedback }: { feedback: Feedback }) {
  return (
    <article className="home-feedback-card">
      <div className="home-feedback-card__rating">
        <StarRating rating={feedback.rating} />
        <span>{feedback.rating}.0</span>
      </div>
      <blockquote>{feedback.feedback}</blockquote>
      <div className="home-feedback-card__client">
        <h3>{feedback.name}</h3>
        <p>
          {feedback.business} · {feedback.service}
        </p>
      </div>
    </article>
  );
}
