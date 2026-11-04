import type { PublicPageSeoKey } from "@/lib/seo";
import { createStaticPageBreadcrumbJsonLd } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

export function StaticPageJsonLd({ page }: { page: PublicPageSeoKey }) {
  return (
    <JsonLd
      data={createStaticPageBreadcrumbJsonLd(page)}
      id={`json-ld-breadcrumb-${page}`}
    />
  );
}
