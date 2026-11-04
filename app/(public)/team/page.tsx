import { Badge } from "@/components/ui";
import { JsonLd } from "@/components/seo";
import {
  FinalPageCta,
  InternalSection,
  PageHero,
  PlaceholderNotice
} from "@/components/public/internal";
import { teamMembers } from "@/features/public-content";
import {
  createPageMetadata,
  createStaticPageBreadcrumbJsonLd,
  createTeamPeopleJsonLd
} from "@/lib/seo";

export const metadata = createPageMetadata("team");

export default function TeamPage() {
  return (
    <main className="internal-page" id="main-content">
      <JsonLd
        data={[
          createStaticPageBreadcrumbJsonLd("team"),
          createTeamPeopleJsonLd()
        ]}
        id="json-ld-team"
      />
      <PageHero
        badge="Professional portraits pending"
        eyebrow="Team"
        title="The people building Exacta's digital work."
      >
        <p>
          Team profiles are structured for professional photos, expertise,
          biographies and social links once final assets are approved.
        </p>
      </PageHero>
      <InternalSection eyebrow="Core team" title="Specialists across execution.">
        <div className="internal-grid internal-grid--three">
          {teamMembers.map((member) => (
            <article className="internal-card internal-profile-card" key={member.name}>
              <div className="internal-profile-card__image" aria-hidden="true">
                Photo pending
              </div>
              <Badge tone="accent">{member.role}</Badge>
              <h3>{member.name}</h3>
              <p>{member.expertise}</p>
              <p>{member.bio}</p>
            </article>
          ))}
        </div>
      </InternalSection>
      <PlaceholderNotice
        items={[
          "Professional team photographs",
          "Approved biographies",
          "LinkedIn or portfolio links",
          "Expandable biography content"
        ]}
      />
      <FinalPageCta title="Work with the Exacta team." />
    </main>
  );
}
