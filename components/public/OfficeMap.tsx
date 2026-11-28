"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

function MapFrame() {
  return (
    <iframe
      allowFullScreen
      loading="lazy"
      referrerPolicy="no-referrer-when-downgrade"
      src="https://www.google.com/maps?q=4%2F36A%2C%20Chanditala%20Ln%2C%20Nehru%20Colony%2C%20Regent%20Park%2C%20Tollygunge%2C%20Kolkata%2C%20West%20Bengal%20700040&output=embed"
      title="Exacta Web Solution office location on Google Maps"
    />
  );
}

export function OfficeMap({ children, className }: { children: ReactNode; className: string }) {
  const panel = useRef<HTMLDivElement>(null);
  const [showMap, setShowMap] = useState(false);

  useEffect(() => {
    if (!panel.current) return;
    if (!("IntersectionObserver" in window)) {
      const frame = requestAnimationFrame(() => setShowMap(true));
      return () => cancelAnimationFrame(frame);
    }

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        observer.disconnect();
        setShowMap(true);
      }
    }, { rootMargin: "100px 0px" });
    observer.observe(panel.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div className={className} ref={panel}>
      {showMap && <MapFrame />}
      <noscript><MapFrame /></noscript>
      {children}
    </div>
  );
}
