import { HomePage } from "@/components/public/home";
import { StaticPageJsonLd } from "@/components/seo";
import { createPageMetadata } from "@/lib/seo";
import "@/styles/home.css";

export const metadata = createPageMetadata("home");

export default function PublicHomePage() {
  return (
    <>
      <StaticPageJsonLd page="home" />
      <HomePage />
    </>
  );
}
