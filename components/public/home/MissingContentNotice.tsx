import { missingHomepageContent } from "./home-data";

export function MissingContentNotice() {
  return (
    <section className="home-missing exacta-container" data-section="missing-content" aria-labelledby="missing-title">
      <div>
        <p className="eyebrow">Placeholder Register</p>
        <h2 id="missing-title">Missing content and assets before final launch.</h2>
      </div>
      <ul>
        {missingHomepageContent.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </section>
  );
}
