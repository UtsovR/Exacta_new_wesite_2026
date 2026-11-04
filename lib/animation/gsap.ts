"use client";

type GsapModule = typeof import("gsap");
type ScrollTriggerModule = typeof import("gsap/ScrollTrigger");

let pluginsPromise:
  | Promise<{
      gsap: GsapModule["default"];
      ScrollTrigger: ScrollTriggerModule["ScrollTrigger"];
    }>
  | undefined;

export function loadGsapPlugins() {
  pluginsPromise ??= Promise.all([
    import("gsap"),
    import("gsap/ScrollTrigger")
  ]).then(([gsapModule, scrollTriggerModule]) => {
    const gsap = gsapModule.default;
    const ScrollTrigger = scrollTriggerModule.ScrollTrigger;

    gsap.registerPlugin(ScrollTrigger);

    return { gsap, ScrollTrigger };
  });

  return pluginsPromise;
}
