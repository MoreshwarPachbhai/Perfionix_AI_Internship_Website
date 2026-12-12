"use client";

import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { scrollSceneState } from "./scroll-progress";

gsap.registerPlugin(ScrollTrigger);

export function initSmoothScroll(prefersReducedMotion: boolean): () => void {
  if (prefersReducedMotion) {
    scrollSceneState.progress = 0;
    scrollSceneState.velocity = 0;
    return () => {};
  }

  const lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    touchMultiplier: 1.2,
  });

  lenis.on("scroll", (e: { progress?: number; velocity?: number }) => {
    ScrollTrigger.update();
    const maxScroll =
      document.documentElement.scrollHeight - window.innerHeight;
    scrollSceneState.progress =
      maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
    scrollSceneState.velocity = typeof e.velocity === "number" ? e.velocity : 0;
  });

  const tickerCallback = (time: number) => {
    lenis.raf(time * 1000);
  };

  gsap.ticker.add(tickerCallback);
  gsap.ticker.lagSmoothing(0);

  return () => {
    gsap.ticker.remove(tickerCallback);
    lenis.destroy();
  };
}
