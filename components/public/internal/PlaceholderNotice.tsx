import { missingPublicPageContent } from "@/features/public-content";

export function PlaceholderNotice({
  items = missingPublicPageContent
}: {
  items?: string[];
}) {
  return (
    <aside className="placeholder-notice exacta-container" aria-labelledby="placeholder-title">
      <div>
        <p className="eyebrow">Placeholder Register</p>
        <h2 id="placeholder-title">Content required before final launch.</h2>
      </div>
      <ul>
        {items.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>
    </aside>
  );
}
