"use client";

import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  getAnalyticsConfig,
  trackAnalyticsEvent,
  type AnalyticsEventName
} from "@/lib/analytics";

type AnalyticsProviderProps = {
  children?: ReactNode;
};

const consentStorageKey = "exacta:analytics-consent";
const analyticsScriptStrategy = "lazyOnload";

function getLinkEventName(href: string): AnalyticsEventName | undefined {
  if (href.startsWith("tel:")) {
    return "phone_click";
  }

  if (href.startsWith("mailto:")) {
    return "email_click";
  }

  if (/wa\.me|whatsapp/i.test(href)) {
    return "whatsapp_click";
  }

  if (/google\.[^/]+\/maps|maps\.app\.goo\.gl/i.test(href)) {
    return "map_direction_click";
  }

  return undefined;
}

function AnalyticsRuntime({ children }: AnalyticsProviderProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const config = useMemo(() => getAnalyticsConfig(), []);
  const [hasConsent] = useState(() => {
    if (!config.requiresConsent) {
      return true;
    }

    if (typeof window === "undefined") {
      return false;
    }

    return window.localStorage.getItem(consentStorageKey) === "granted";
  });
  const trackedForms = useRef(new WeakSet<HTMLFormElement>());
  const route = `${pathname}${searchParams.size ? `?${searchParams}` : ""}`;
  const externalScriptsAllowed =
    hasConsent && Boolean(config.gaMeasurementId || config.metaPixelId);

  useEffect(() => {
    if (externalScriptsAllowed && config.gaMeasurementId) {
      window.dataLayer = window.dataLayer ?? [];
    }

    trackAnalyticsEvent("page_view", {
      page_location: window.location.href,
      page_path: route,
      page_title: document.title
    });

    const serviceMatch = pathname.match(/^\/services\/([^/?#]+)/);
    if (serviceMatch?.[1]) {
      trackAnalyticsEvent("service_page_view", {
        page_path: route,
        service_slug: serviceMatch[1]
      });
    }
  }, [config.gaMeasurementId, externalScriptsAllowed, pathname, route]);

  useEffect(() => {
    function handleClick(event: MouseEvent) {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const link = target.closest<HTMLAnchorElement>("a[href]");
      if (!link) {
        return;
      }

      const href = link.getAttribute("href") ?? "";

      if (href === "/get-in-touch" || href.startsWith("/get-in-touch?")) {
        trackAnalyticsEvent("get_in_touch_click", {
          href,
          page_path: window.location.pathname
        });
      }

      const linkEventName = getLinkEventName(href);
      if (linkEventName) {
        trackAnalyticsEvent(linkEventName, {
          href,
          page_path: window.location.pathname
        });
      }

      const portfolioCard = link.closest<HTMLElement>("[data-project-card]");
      if (portfolioCard) {
        trackAnalyticsEvent("portfolio_interaction", {
          href,
          project_slug: portfolioCard.dataset.projectSlug
        });
      }
    }

    function handleFormInput(event: Event) {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const form = target.closest<HTMLFormElement>(
        "[data-enquiry-form], [data-feedback-form]"
      );

      if (!form || trackedForms.current.has(form)) {
        return;
      }

      trackedForms.current.add(form);
      trackAnalyticsEvent("form_start", {
        form_type: form.matches("[data-enquiry-form]") ? "enquiry" : "feedback",
        page_path: window.location.pathname
      });
    }

    function handlePortfolioFilter(event: MouseEvent) {
      const target = event.target;

      if (!(target instanceof Element)) {
        return;
      }

      const filter = target.closest<HTMLElement>("[data-category-filter]");
      if (!filter) {
        return;
      }

      trackAnalyticsEvent("portfolio_interaction", {
        portfolio_category: filter.dataset.categoryFilter
      });
    }

    function handleVideoEvent(event: Event) {
      const target = event.target;

      if (!(target instanceof HTMLVideoElement) || !target.dataset.analyticsVideo) {
        return;
      }

      trackAnalyticsEvent("video_engagement", {
        video_action: event.type,
        video_label: target.getAttribute("aria-label") ?? "Exacta video"
      });
    }

    document.addEventListener("click", handleClick);
    document.addEventListener("click", handlePortfolioFilter);
    document.addEventListener("input", handleFormInput, true);
    document.addEventListener("change", handleFormInput, true);
    document.addEventListener("play", handleVideoEvent, true);
    document.addEventListener("pause", handleVideoEvent, true);
    document.addEventListener("ended", handleVideoEvent, true);

    return () => {
      document.removeEventListener("click", handleClick);
      document.removeEventListener("click", handlePortfolioFilter);
      document.removeEventListener("input", handleFormInput, true);
      document.removeEventListener("change", handleFormInput, true);
      document.removeEventListener("play", handleVideoEvent, true);
      document.removeEventListener("pause", handleVideoEvent, true);
      document.removeEventListener("ended", handleVideoEvent, true);
    };
  }, []);

  return (
    <>
      {externalScriptsAllowed && config.gaMeasurementId ? (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${config.gaMeasurementId}`}
            strategy={analyticsScriptStrategy}
          />
          <Script id="exacta-gtag-init" strategy={analyticsScriptStrategy}>
            {`
              window.dataLayer = window.dataLayer || [];
              function gtag(){dataLayer.push(arguments);}
              window.gtag = gtag;
              gtag('js', new Date());
              gtag('config', '${config.gaMeasurementId}', { send_page_view: false });
              ${
                config.googleAdsConversionId
                  ? `gtag('config', '${config.googleAdsConversionId}', { send_page_view: false });`
                  : ""
              }
            `}
          </Script>
        </>
      ) : null}

      {externalScriptsAllowed && config.metaPixelId ? (
        <>
          <Script id="exacta-meta-pixel" strategy={analyticsScriptStrategy}>
            {`
              !function(f,b,e,v,n,t,s)
              {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
              n.callMethod.apply(n,arguments):n.queue.push(arguments)};
              if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
              n.queue=[];t=b.createElement(e);t.async=!0;
              t.src=v;s=b.getElementsByTagName(e)[0];
              s.parentNode.insertBefore(t,s)}(window, document,'script',
              'https://connect.facebook.net/en_US/fbevents.js');
              fbq('init', '${config.metaPixelId}');
              fbq('track', 'PageView');
            `}
          </Script>
          <noscript>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              alt=""
              height="1"
              src={`https://www.facebook.com/tr?id=${config.metaPixelId}&ev=PageView&noscript=1`}
              style={{ display: "none" }}
              width="1"
            />
          </noscript>
        </>
      ) : null}

      {children}
    </>
  );
}

export function AnalyticsProvider({ children }: AnalyticsProviderProps) {
  return (
    <Suspense fallback={children}>
      <AnalyticsRuntime>{children}</AnalyticsRuntime>
    </Suspense>
  );
}
