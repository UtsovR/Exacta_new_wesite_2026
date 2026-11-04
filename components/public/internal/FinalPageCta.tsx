import { ActionLink } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { getInTouchHref } from "../navigation-data";

export function FinalPageCta({
  title = "Start a focused digital growth project."
}: {
  title?: string;
}) {
  return (
    <section className="internal-cta">
      <div className="exacta-container internal-cta__inner">
        <p className="eyebrow">Ready when you are</p>
        <h2>{title}</h2>
        <ActionLink href={getInTouchHref} trailingIcon={<ArrowRight />} variant="accent">
          Get in Touch
        </ActionLink>
      </div>
    </section>
  );
}
