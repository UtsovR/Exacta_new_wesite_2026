import { SectionHeading } from "@/components/public/SectionHeading";
import { selectedWork } from "./home-data";
import { ProjectCard } from "./ProjectCard";

export function SelectedWork() {
  return (
    <section className="home-work section-block" data-section="work" aria-labelledby="work-title">
      <div className="exacta-container">
        <SectionHeading
          description="Real portfolio assets and verified results will replace these placeholders after approvals."
          eyebrow="Selected Work"
          title="Work designed to move businesses forward."
        />
        <div className="home-work__grid">
          {selectedWork.map((project) => (
            <ProjectCard key={project.title} project={project} />
          ))}
        </div>
      </div>
    </section>
  );
}
