import type { JsonLdGraph } from "@/lib/seo";

export type JsonLdProps = {
  data: JsonLdGraph | JsonLdGraph[];
  id: string;
};

function serializeJsonLd(data: JsonLdProps["data"]) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}

export function JsonLd({ data, id }: JsonLdProps) {
  return (
    <script
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(data) }}
      id={id}
      type="application/ld+json"
    />
  );
}
