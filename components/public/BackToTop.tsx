"use client";

import { useEffect, useState } from "react";
import { IconButton } from "@/components/ui";
import { ArrowUp } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    function updateVisibility() {
      setIsVisible(window.scrollY > 640);
    }

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });

    return () => window.removeEventListener("scroll", updateVisibility);
  }, []);

  function scrollToTop() {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      behavior: prefersReducedMotion ? "auto" : "smooth",
      top: 0
    });
  }

  return (
    <IconButton
      className={cn("back-to-top", isVisible && "is-visible")}
      icon={<ArrowUp />}
      label="Back to top"
      onClick={scrollToTop}
      variant="accent"
    />
  );
}
