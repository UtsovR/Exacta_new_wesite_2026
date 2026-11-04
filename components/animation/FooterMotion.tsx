"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { loadGsapPlugins } from "@/lib/animation/gsap";
import { useReducedMotion } from "./useReducedMotion";

type FooterMotionProps = {
  children: ReactNode;
};

type IdleWindow = Window &
  typeof globalThis & {
    cancelIdleCallback?: (handle: number) => void;
    requestIdleCallback?: (callback: () => void) => number;
  };

export function FooterMotion({ children }: FooterMotionProps) {
  const footerRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const footer = footerRef.current;

    if (!footer) {
      return undefined;
    }

    const currentFooter = footer;

    currentFooter.dataset.reducedMotion = String(prefersReducedMotion);

    if (prefersReducedMotion) {
      currentFooter.dataset.motionLoaded = "false";
      return undefined;
    }

    let isCancelled = false;
    let cleanup: (() => void) | undefined;
    let observer: IntersectionObserver | undefined;
    let idleCallbackId: number | undefined;
    let timeoutId: ReturnType<typeof globalThis.setTimeout> | undefined;

    function startFooterMotion() {
      loadGsapPlugins()
        .then(({ gsap, ScrollTrigger }) => {
          if (isCancelled || !footerRef.current) {
            return;
          }

          currentFooter.dataset.motionLoaded = "true";
          const footerItems = gsap.utils.toArray<HTMLElement>(
            ".public-footer__cta, .public-footer__brand, .public-footer__nav, .public-footer__contact, .public-footer__legal",
            currentFooter
          );

          ScrollTrigger.batch(footerItems, {
            once: true,
            onEnter: (batch) => {
              gsap.from(batch, {
                autoAlpha: 0,
                clearProps: "all",
                duration: 0.7,
                ease: "power3.out",
                stagger: 0.06,
                y: 24
              });
            },
            start: "top 88%"
          });

          cleanup = () => {
            const scopedTriggers = ScrollTrigger.getAll().filter((trigger) => {
              const triggerElement = trigger.trigger;

              return triggerElement ? currentFooter.contains(triggerElement) : false;
            });

            scopedTriggers.forEach((trigger) => trigger.kill());
            gsap.killTweensOf(currentFooter.querySelectorAll("*"));
            currentFooter.dataset.motionLoaded = "false";
          };
        })
        .catch(() => {
          if (!isCancelled && footerRef.current) {
            currentFooter.dataset.motionLoaded = "false";
          }
        });
    }

    if (typeof globalThis.IntersectionObserver === "function") {
      observer = new IntersectionObserver(
        (entries) => {
          if (!entries.some((entry) => entry.isIntersecting)) {
            return;
          }

          observer?.disconnect();
          startFooterMotion();
        },
        { rootMargin: "240px 0px" }
      );
      observer.observe(currentFooter);
    } else {
      const idleWindow = window as IdleWindow;

      if (idleWindow.requestIdleCallback) {
        idleCallbackId = idleWindow.requestIdleCallback(() => startFooterMotion());
      } else {
        timeoutId = globalThis.setTimeout(() => startFooterMotion(), 1);
      }
    }

    return () => {
      isCancelled = true;
      observer?.disconnect();
      if (idleCallbackId !== undefined) {
        (window as IdleWindow).cancelIdleCallback?.(idleCallbackId);
      }
      if (timeoutId !== undefined) {
        globalThis.clearTimeout(timeoutId);
      }
      cleanup?.();
    };
  }, [prefersReducedMotion]);

  return (
    <footer
      className="public-footer"
      data-motion-footer
      data-reduced-motion={String(prefersReducedMotion)}
      ref={footerRef}
    >
      {children}
    </footer>
  );
}
