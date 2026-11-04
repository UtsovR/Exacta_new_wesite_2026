import { StarRating } from "@/components/ui";
import type { ApprovedFeedback } from "@/features/feedback";

export type TestimonialCardProps = {
  testimonial: ApprovedFeedback;
};

export function TestimonialCard({ testimonial }: TestimonialCardProps) {
  return (
    <article className="feedback-testimonial-card" data-approved-testimonial>
      <StarRating rating={testimonial.rating} />
      <p>{testimonial.feedback}</p>
      <footer>
        <strong>{testimonial.clientName}</strong>
        <span>
          {testimonial.businessName
            ? `${testimonial.businessName} | ${testimonial.serviceLabel}`
            : testimonial.serviceLabel}
        </span>
      </footer>
    </article>
  );
}
