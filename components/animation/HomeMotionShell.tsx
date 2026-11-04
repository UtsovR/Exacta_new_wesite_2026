"use client";

import type { ReactNode } from "react";
import { useEffect, useRef } from "react";
import { loadGsapPlugins } from "@/lib/animation/gsap";
import { useReducedMotion } from "./useReducedMotion";

type HomeMotionShellProps = {
  children: ReactNode;
};

type CountParts = {
  decimals: number;
  end: number;
  prefix: string;
  suffix: string;
};

function getCountParts(value: string): CountParts | null {
  const match = value.match(/-?\d[\d,]*(?:\.\d+)?/);

  if (!match) {
    return null;
  }

  const rawNumber = match[0];
  const end = Number(rawNumber.replaceAll(",", ""));

  if (!Number.isFinite(end)) {
    return null;
  }

  return {
    decimals: rawNumber.includes(".") ? rawNumber.split(".")[1]?.length ?? 0 : 0,
    end,
    prefix: value.slice(0, match.index),
    suffix: value.slice((match.index ?? 0) + rawNumber.length)
  };
}

function formatCount(value: number, decimals: number) {
  return value.toLocaleString("en-IN", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals
  });
}

export function HomeMotionShell({ children }: HomeMotionShellProps) {
  const rootRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const root = rootRef.current;

    if (!root) {
      return undefined;
    }

    root.dataset.reducedMotion = String(prefersReducedMotion);

    if (prefersReducedMotion) {
      root.dataset.motionLoaded = "false";
      return undefined;
    }

    let isCancelled = false;
    let cleanup: (() => void) | undefined;

    loadGsapPlugins()
      .then(({ gsap, ScrollTrigger }) => {
        if (isCancelled || !rootRef.current) {
          return;
        }

        root.dataset.motionLoaded = "true";

        const revealTargets = [
          ".home-metrics__header",
          ".home-metrics__item",
          ".home-service-card",
          ".home-process-step",
          ".home-work__grid .home-project-card",
          ".home-why__benefits article",
          ".home-team-card",
          ".home-director__portrait",
          ".home-director__message",
          ".home-feedback-card",
          ".home-contact__layout > *",
          ".home-final-cta__inner"
        ]
          .flatMap((selector) =>
            gsap.utils.toArray<HTMLElement>(selector, root)
          );

        gsap.from(gsap.utils.toArray<HTMLElement>(".home-hero__content > *", root), {
          autoAlpha: 0,
          clearProps: "all",
          duration: 0.7,
          ease: "power3.out",
          stagger: 0.08,
          y: 24
        });

        gsap.from(gsap.utils.toArray<HTMLElement>(".home-hero-visual__screen", root), {
          autoAlpha: 0,
          clearProps: "all",
          duration: 0.9,
          ease: "power3.out",
          scale: 0.96,
          y: 32
        });

        gsap.from(gsap.utils.toArray<HTMLElement>(".home-hero-visual__chip", root), {
          autoAlpha: 0,
          clearProps: "all",
          delay: 0.25,
          duration: 0.55,
          ease: "back.out(1.4)",
          stagger: 0.08,
          y: 14
        });

        gsap.from(gsap.utils.toArray<HTMLElement>(".home-hero-visual__ribbons span", root), {
          clearProps: "all",
          delay: 0.36,
          duration: 0.8,
          ease: "power3.out",
          scaleX: 0,
          stagger: 0.08,
          transformOrigin: "left center"
        });

        ScrollTrigger.batch(revealTargets, {
          once: true,
          onEnter: (batch) => {
            gsap.from(batch, {
              autoAlpha: 0,
              clearProps: "all",
              duration: 0.7,
              ease: "power3.out",
              stagger: 0.06,
              y: 26
            });
          },
          start: "top 86%"
        });

        gsap.utils.toArray<HTMLElement>("[data-count-up]", root).forEach((element) => {
          const originalValue = element.dataset.countValue ?? element.textContent ?? "";
          const parts = getCountParts(originalValue);

          if (!parts) {
            return;
          }

          const counter = { value: 0 };

          ScrollTrigger.create({
            once: true,
            onEnter: () => {
              gsap.to(counter, {
                duration: 1.1,
                ease: "power2.out",
                onComplete: () => {
                  element.textContent = originalValue;
                },
                onUpdate: () => {
                  element.textContent = `${parts.prefix}${formatCount(
                    counter.value,
                    parts.decimals
                  )}${parts.suffix}`;
                },
                value: parts.end
              });
            },
            start: "top 90%",
            trigger: element
          });
        });

        const processProgress = root.querySelector<HTMLElement>(
          "[data-process-progress]"
        );
        const processSteps = root.querySelector<HTMLElement>(".home-process__steps");

        if (processProgress && processSteps) {
          gsap.set(processProgress, {
            scaleY: 0,
            transformOrigin: "top center"
          });

          gsap.to(processProgress, {
            ease: "none",
            scaleY: 1,
            scrollTrigger: {
              end: "bottom 42%",
              scrub: 0.35,
              start: "top 78%",
              trigger: processSteps
            }
          });
        }

        ScrollTrigger.refresh();

        cleanup = () => {
          const scopedTriggers = ScrollTrigger.getAll().filter((trigger) => {
            const triggerElement = trigger.trigger;

            return triggerElement ? root.contains(triggerElement) : false;
          });

          scopedTriggers.forEach((trigger) => trigger.kill());
          gsap.killTweensOf(root.querySelectorAll("*"));
          root.dataset.motionLoaded = "false";
        };
      })
      .catch(() => {
        if (!isCancelled && rootRef.current) {
          root.dataset.motionLoaded = "false";
        }
      });

    return () => {
      isCancelled = true;
      cleanup?.();
    };
  }, [prefersReducedMotion]);

  return (
    <main
      className="home-page"
      data-motion-root
      data-reduced-motion={String(prefersReducedMotion)}
      id="main-content"
      ref={rootRef}
    >
      {children}
    </main>
  );
}
