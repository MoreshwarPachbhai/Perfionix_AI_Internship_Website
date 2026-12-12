"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  cursorLabel?: string;
  delay?: number;
}

export function TiltCard({
  children,
  className = "",
  cursorLabel,
  delay = 0,
}: TiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine)").matches;

    let ctx: gsap.Context | undefined;
    if (!reducedMotion) {
      ctx = gsap.context(() => {
        gsap.fromTo(
          el,
          { y: 28, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.65,
            delay,
            ease: "power3.out",
            scrollTrigger: {
              trigger: el,
              start: "top 88%",
              once: true,
            },
          }
        );
      }, el);
    }

    if (!finePointer || reducedMotion) {
      return () => ctx?.revert();
    }

    const rxTo = gsap.quickTo(el, "rotationX", { duration: 0.35, ease: "power2.out" });
    const ryTo = gsap.quickTo(el, "rotationY", { duration: 0.35, ease: "power2.out" });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      rxTo(-ny * 8);
      ryTo(nx * 8);
    };

    const onLeave = () => {
      rxTo(0);
      ryTo(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);

    return () => {
      ctx?.revert();
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, [delay]);

  return (
    <div
      ref={cardRef}
      data-cursor="hover"
      data-cursor-label={cursorLabel}
      style={{ transformStyle: "preserve-3d", perspective: "900px" }}
      className={`glass-panel glass-panel-hover rounded-2xl p-6 will-change-transform ${className}`}
    >
      {children}
    </div>
  );
}
