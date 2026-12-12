"use client";

import { useEffect } from "react";
import { initSmoothScroll } from "@/lib/scroll/lenis-gsap";

export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const cleanup = initSmoothScroll(prefersReducedMotion);
    return () => cleanup();
  }, []);

  return <>{children}</>;
}
