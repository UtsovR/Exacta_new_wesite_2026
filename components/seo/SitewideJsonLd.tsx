import { createSitewideJsonLd } from "@/lib/seo";
import { JsonLd } from "./JsonLd";

export function SitewideJsonLd() {
  return <JsonLd data={createSitewideJsonLd()} id="json-ld-sitewide" />;
}
