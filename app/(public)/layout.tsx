import type { ReactNode } from "react";
import { AnalyticsProvider } from "@/components/analytics";
import { BackToTop } from "@/components/public/BackToTop";
import { Footer } from "@/components/public/Footer";
import { LogoLoader } from "@/components/public/LogoLoader";
import { MainNavigation } from "@/components/public/MainNavigation";
import { RouteBreadcrumbs } from "@/components/public/internal/RouteBreadcrumbs";
import { SitewideJsonLd } from "@/components/seo";
import "@/styles/public-shell.css";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-shell">
      <AnalyticsProvider />
      <SitewideJsonLd />
      <LogoLoader />
      <MainNavigation />
      <RouteBreadcrumbs />
      {children}
      <Footer />
      <BackToTop />
    </div>
  );
}
