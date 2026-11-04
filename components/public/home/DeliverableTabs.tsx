import { SectionHeading } from "@/components/public/SectionHeading";
import { Tabs } from "@/components/ui";
import { deliverableCategories } from "./home-data";

export function DeliverableTabs() {
  return (
    <section className="home-deliverables section-block" data-section="deliverables" aria-labelledby="deliverables-title">
      <div className="exacta-container">
        <SectionHeading
          description="Each project scope becomes a concrete set of files, systems, reports or launch-ready assets."
          eyebrow="What We Deliver"
          title="Clear outputs for every growth channel."
        />
        <Tabs
          ariaLabel="Deliverable categories"
          items={deliverableCategories.map((category) => ({
            content: (
              <ul className="home-deliverables__list">
                {category.content.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            ),
            id: category.id,
            label: category.label
          }))}
        />
      </div>
    </section>
  );
}
