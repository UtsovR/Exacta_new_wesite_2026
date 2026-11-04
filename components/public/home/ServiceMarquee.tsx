import Link from "next/link";
import { serviceKeywords, services } from "./home-data";

function hrefForKeyword(keyword: string) {
  const match = services.find((service) =>
    service.title.toLowerCase().includes(keyword.toLowerCase().split(" ")[0])
  );

  return match?.href ?? "/services";
}

export function ServiceMarquee() {
  return (
    <section className="home-service-rail" data-section="service-rail" aria-label="Service keyword links">
      <div className="home-service-rail__track">
        {[...serviceKeywords, ...serviceKeywords].map((keyword, index) => {
          const isDuplicate = index >= serviceKeywords.length;

          return (
            <Link
              aria-hidden={isDuplicate ? true : undefined}
              data-marquee-duplicate={isDuplicate ? "true" : undefined}
              href={hrefForKeyword(keyword)}
              key={`${keyword}-${index}`}
              prefetch={false}
              tabIndex={isDuplicate ? -1 : undefined}
            >
              <span>{keyword}</span>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
