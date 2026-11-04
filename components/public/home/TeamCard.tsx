import type { teamMembers } from "./home-data";

type TeamMember = (typeof teamMembers)[number];

export function TeamCard({ member }: { member: TeamMember }) {
  return (
    <article className="home-team-card">
      <div className="home-team-card__portrait" aria-hidden="true">
        <span>Photo pending</span>
      </div>
      <div>
        <h3>{member.name}</h3>
        <p className="eyebrow">{member.role}</p>
        <p>{member.expertise}</p>
      </div>
    </article>
  );
}
