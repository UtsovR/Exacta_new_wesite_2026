import { Tabs } from "@/components/ui";
import type { DeliverableGroup } from "@/features/public-content";

export type DeliverableDetailTabsProps = {
  groups: DeliverableGroup[];
};

export function DeliverableDetailTabs({ groups }: DeliverableDetailTabsProps) {
  return (
    <section
      aria-labelledby="process-deliverables-title"
      className="process-deliverables"
      data-phase="process-deliverables"
    >
      <div className="exacta-container process-deliverables__inner">
        <div className="process-deliverables__heading">
          <p className="eyebrow">What We Deliver</p>
          <h2 id="process-deliverables-title">Concrete outputs by service type.</h2>
          <p>
            Deliverables are grouped by the work clients usually request from
            Exacta. Final quantities, formats and reporting cadence are confirmed
            in the approved scope.
          </p>
        </div>
        <Tabs
          ariaLabel="Detailed deliverable groups"
          className="process-deliverables__tabs"
          items={groups.map((group) => ({
            content: (
              <div className="process-deliverables-panel">
                <div className="process-deliverables-panel__intro">
                  <p className="eyebrow">{group.label}</p>
                  <h3>{group.title}</h3>
                  <p>{group.summary}</p>
                </div>
                <ul className="process-deliverables-panel__list">
                  {group.items.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong>
                      <span>{item.description}</span>
                    </li>
                  ))}
                </ul>
                <p className="process-deliverables-panel__note">
                  <strong>Scope note:</strong> {group.packageNote}
                </p>
              </div>
            ),
            id: group.id,
            label: group.label
          }))}
        />
      </div>
    </section>
  );
}
