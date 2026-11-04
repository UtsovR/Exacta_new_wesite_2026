"use client";

import { useEffect, useState } from "react";
import { ExactaLogo } from "./ExactaLogo";

type LogoLoaderProps = {
  enabled?: boolean;
};

const sessionKey = "exacta-logo-loader-seen";

export function LogoLoader({ enabled = true }: LogoLoaderProps) {
  const [shouldShow, setShouldShow] = useState(false);

  useEffect(() => {
    if (!enabled || window.sessionStorage.getItem(sessionKey)) {
      return;
    }

    window.sessionStorage.setItem(sessionKey, "true");

    const showTimer = window.setTimeout(() => setShouldShow(true), 0);
    const hideTimer = window.setTimeout(() => setShouldShow(false), 920);

    return () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };
  }, [enabled]);

  if (!shouldShow) {
    return null;
  }

  return (
    <div
      aria-label="Exacta Web Solution loading"
      aria-live="polite"
      className="logo-loader"
      role="status"
    >
      <div aria-hidden="true" className="brand-mark brand-mark--inverted">
        <ExactaLogo priority />
      </div>
      <div className="logo-loader__bar" aria-hidden="true" />
    </div>
  );
}
