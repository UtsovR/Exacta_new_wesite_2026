import type { ReactNode } from "react";
import { AnalyticsProvider } from "@/components/analytics";
import { BackToTop, Footer, LogoLoader, MainNavigation } from "@/components/public";
import { RouteBreadcrumbs } from "@/components/public/internal";
import { SitewideJsonLd } from "@/components/seo";

export default function PublicLayout({ children }: { children: ReactNode }) {
  return (
    <div className="public-shell">
      <AnalyticsProvider>
        <SitewideJsonLd />
        <LogoLoader />
        <MainNavigation />
        <RouteBreadcrumbs />
        {children}
        <Footer />
        <BackToTop />
      </AnalyticsProvider>
    </div>
  );
}
