import { FeedbackForm } from "@/components/forms/FeedbackForm";
import { TestimonialCard } from "@/components/public/TestimonialCard";
import { StarRating } from "@/components/ui";
import { JsonLd } from "@/components/seo";
import {
  FinalPageCta,
  InternalSection,
  PageHero,
  PlaceholderNotice
} from "@/components/public/internal";
import { getApprovedFeedbackSummary } from "@/features/feedback";
import { feedbackPage } from "@/features/public-content";
import { getServerEnv } from "@/lib/env";
import {
  createFeedbackReviewJsonLd,
  createPageMetadata,
  createStaticPageBreadcrumbJsonLd
} from "@/lib/seo";

export const metadata = createPageMetadata("feedback");
export const revalidate = 300;

export default async function FeedbackPage() {
  const { TURNSTILE_SITE_KEY } = getServerEnv();
  const feedbackSummary = await getApprovedFeedbackSummary();

  return (
    <main className="internal-page" id="main-content">
      <JsonLd
        data={[
          createStaticPageBreadcrumbJsonLd("feedback"),
          ...createFeedbackReviewJsonLd(feedbackSummary)
        ]}
        id="json-ld-feedback"
      />
      <PageHero
        badge="Exacta internal rating only; Google rating not claimed"
        eyebrow="Client Feedback"
        title="Share feedback with Exacta."
      >
        <p>{feedbackPage.explanation}</p>
      </PageHero>
      <InternalSection
        description="Only approved feedback with publishing consent is shown publicly."
        eyebrow="Rating"
        title="Exacta client rating."
      >
        <div className="internal-card internal-rating-card feedback-rating-card">
          <StarRating rating={feedbackSummary.averageRating ?? 0} />
          {feedbackSummary.averageRating ? (
            <>
              <strong className="feedback-rating-card__score">
                {feedbackSummary.averageRating.toFixed(1)} / 5
              </strong>
              <p>
                Based on {feedbackSummary.totalApproved} approved Exacta client
                feedback submission
                {feedbackSummary.totalApproved === 1 ? "" : "s"}.
              </p>
            </>
          ) : (
            <>
              <strong className="feedback-rating-card__score">Pending</strong>
              <p>
                Average Exacta client rating will appear after approved feedback
                is available.
              </p>
            </>
          )}
        </div>
      </InternalSection>
      <InternalSection
        description="Pending submissions stay hidden until an admin approves them for publication."
        eyebrow="Approved Testimonials"
        title="Client comments."
      >
        {feedbackSummary.testimonials.length > 0 ? (
          <div className="feedback-testimonial-grid">
            {feedbackSummary.testimonials.map((testimonial) => (
              <TestimonialCard key={testimonial.id} testimonial={testimonial} />
            ))}
          </div>
        ) : (
          <div className="internal-card feedback-empty-state" data-approved-feedback-empty>
            <StarRating rating={0} />
            <p>Approved testimonials are pending.</p>
          </div>
        )}
      </InternalSection>
      <InternalSection eyebrow="Feedback Submission" title="Send your review.">
        <FeedbackForm turnstileSiteKey={TURNSTILE_SITE_KEY} />
      </InternalSection>
      <PlaceholderNotice items={feedbackPage.placeholders} />
      <FinalPageCta title="Share feedback after working with Exacta." />
    </main>
  );
}
