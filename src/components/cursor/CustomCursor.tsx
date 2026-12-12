"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";

/**
 * Desktop-only companion cursor halo & badge.
 * Keeps the native OS pointer 100% visible at all times so navigation is effortless,
 * while adding a subtle lagging glow ring and context label on hover.
 */
export function CustomCursor() {
  const ringRef = useRef<HTMLDivElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const [enabled, setEnabled] = useState(false);
  const [hoverVariant, setHoverVariant] = useState<"default" | "link" | "hidden">("default");
  const [label, setLabel] = useState<string>("");

  useEffect(() => {
    const hasFinePointer = window.matchMedia("(pointer: fine)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isTouchCapable =
      "ontouchstart" in window && navigator.maxTouchPoints > 0 && !hasFinePointer;

    if (!hasFinePointer || prefersReducedMotion || isTouchCapable) {
      setEnabled(false);
      return;
    }

    setEnabled(true);

    const ring = ringRef.current;
    const badge = badgeRef.current;
    if (!ring || !badge) return;

    const ringX = gsap.quickTo(ring, "x", { duration: 0.28, ease: "power3.out" });
    const ringY = gsap.quickTo(ring, "y", { duration: 0.28, ease: "power3.out" });
    const badgeX = gsap.quickTo(badge, "x", { duration: 0.22, ease: "power3.out" });
    const badgeY = gsap.quickTo(badge, "y", { duration: 0.22, ease: "power3.out" });

    let visible = false;

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        setEnabled(false);
        return;
      }

      if (!visible) {
        visible = true;
        ring.style.opacity = "1";
        badge.style.opacity = "1";
      }

      ringX(e.clientX);
      ringY(e.clientY);
      badgeX(e.clientX + 18);
      badgeY(e.clientY + 18);

      const target = e.target as HTMLElement | null;
      if (!target) return;

      if (target.closest("input, textarea, select, label, [data-cursor='native']")) {
        setHoverVariant("hidden");
        setLabel("");
        return;
      }

      const labeledEl = target.closest<HTMLElement>("[data-cursor-label]");
      if (labeledEl) {
        setHoverVariant("link");
        setLabel(labeledEl.dataset.cursorLabel || "");
        return;
      }

      if (target.closest("a, button, [role='button'], [data-cursor='hover']")) {
        setHoverVariant("link");
        setLabel("");
        return;
      }

      setHoverVariant("default");
      setLabel("");
    };

    const onTouchStart = () => setEnabled(false);

    const onPointerLeave = () => {
      visible = false;
      ring.style.opacity = "0";
      badge.style.opacity = "0";
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("touchstart", onTouchStart, { passive: true });
    document.addEventListener("mouseleave", onPointerLeave);

    return () => {
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("touchstart", onTouchStart);
      document.removeEventListener("mouseleave", onPointerLeave);
    };
  }, []);

  if (!enabled) return null;

  const isHidden = hoverVariant === "hidden";
  const isLink = hoverVariant === "link";

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] hidden md:block"
    >
      {/* Subtle lagging outer halo around the visible pointer */}
      <div
        ref={ringRef}
        style={{ opacity: 0 }}
        className={`fixed left-0 top-0 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-[width,height,border-color,background-color,transform] duration-200 ${
          isHidden
            ? "h-0 w-0 scale-0 border-transparent"
            : isLink
              ? "h-10 w-10 border-amber-300/75 bg-amber-400/10 shadow-[0_0_20px_rgba(250,204,21,0.28)]"
              : "h-7 w-7 border-cyan-300/35 bg-transparent"
        }`}
      />

      {/* Non-blocking offset label pill when hovering key CTAs/cards */}
      <div
        ref={badgeRef}
        style={{ opacity: 0 }}
        className={`fixed left-0 top-0 rounded-full border border-amber-300/50 bg-[#0d1018]/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-amber-200 shadow-lg backdrop-blur-md transition-opacity duration-150 ${
          label && !isHidden ? "opacity-100" : "!opacity-0"
        }`}
      >
        {label}
      </div>
    </div>
  );
}
