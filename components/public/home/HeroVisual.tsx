"use client";

import { useEffect, useRef } from "react";

export function HeroVisual() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || !("IntersectionObserver" in window)) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & {
      connection?: EventTarget & { saveData?: boolean; effectiveType?: string };
    }).connection;
    let inView = false;

    function syncPlayback() {
      if (!video) return;
      const preferPoster = motion.matches || connection?.saveData ||
        ["slow-2g", "2g"].includes(connection?.effectiveType ?? "");
      if (preferPoster) {
        if (video.hasAttribute("src")) {
          video.removeAttribute("src");
          video.load();
        }
        return;
      }
      if (!inView || document.hidden || document.readyState !== "complete") {
        video.pause();
        return;
      }
      if (!video.hasAttribute("src")) video.src = "/video_asset/hero1.mp4";
      void video.play().catch(() => {
        // Browser playback restrictions leave the poster available.
      });
    }

    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.intersectionRatio >= 0.25;
      syncPlayback();
    }, { threshold: 0.25 });
    observer.observe(video);
    motion.addEventListener("change", syncPlayback);
    connection?.addEventListener("change", syncPlayback);
    document.addEventListener("visibilitychange", syncPlayback);
    window.addEventListener("load", syncPlayback);
    return () => {
      observer.disconnect();
      motion.removeEventListener("change", syncPlayback);
      connection?.removeEventListener("change", syncPlayback);
      document.removeEventListener("visibilitychange", syncPlayback);
      window.removeEventListener("load", syncPlayback);
      video.pause();
    };
  }, []);

  return (
    <div
      aria-label="Exacta digital marketing and web development showcase"
      className="home-hero-visual"
      role="img"
    >
      <div className="home-hero-visual__screen">
        <video
          aria-hidden="true"
          className="home-hero-visual__video"
          loop
          muted
          playsInline
          poster="/video_asset/hero1-poster.webp"
          preload="metadata"
          ref={videoRef}
        />
      </div>
    </div>
  );
}
