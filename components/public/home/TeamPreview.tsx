import { ActionLink } from "@/components/ui";
import { ArrowRight } from "@/components/ui/icons";
import { teamMembers } from "./home-data";
import { TeamCard } from "./TeamCard";

export function TeamPreview() {
  return (
    <section className="home-team section-block" data-section="team" aria-labelledby="team-title">
      <div className="exacta-container">
        <div className="home-team__header">
          <div>
            <p className="eyebrow">Our people</p>
            <h2 id="team-title">Meet Our Team</h2>
            <p className="home-team__intro">Focused expertise. One shared standard.</p>
          </div>
          <ActionLink href="/team" trailingIcon={<ArrowRight />} variant="secondary">
            View Full Team
          </ActionLink>
        </div>
        <div className="home-team__grid">
          {teamMembers.map((member) => (
            <TeamCard key={member.name} member={member} />
          ))}
        </div>
      </div>
    </section>
  );
}
