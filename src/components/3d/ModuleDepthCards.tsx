"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { TrainingModuleItem } from "@/config/program";

gsap.registerPlugin(ScrollTrigger);

export function ModuleDepthCards({ modules }: { modules: TrainingModuleItem[] }) {
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) return;

    const cards = container.querySelectorAll<HTMLElement>("[data-module-card]");
    const ctx = gsap.context(() => {
      cards.forEach((card, index) => {
        gsap.fromTo(
          card,
          {
            opacity: 0,
            y: 44,
            rotateX: 10,
            scale: 0.94,
          },
          {
            opacity: 1,
            y: 0,
            rotateX: 0,
            scale: 1,
            duration: 0.7,
            delay: (index % 2) * 0.08,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 88%",
              once: true,
            },
          }
        );
      });
    }, container);

    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={containerRef}
      style={{ perspective: "1200px" }}
      className="relative space-y-5"
    >
      {modules.map((mod, idx) => (
        <article
          key={mod.number}
          data-module-card
          data-cursor="hover"
          data-cursor-label="View"
          className="glass-panel glass-panel-hover group relative overflow-hidden rounded-2xl p-6 sm:p-7"
          style={{
            transformStyle: "preserve-3d",
            zIndex: modules.length - idx,
          }}
        >
          <div className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full bg-amber-400/10 blur-2xl transition-opacity group-hover:opacity-100" />
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-amber-300/35 bg-amber-400/15 text-base font-bold text-amber-300 shadow-[0_0_20px_rgba(250,204,21,0.16)]">
                {mod.number}
              </span>
              <div className="space-y-2">
                <h3 className="text-lg font-semibold text-white sm:text-xl">
                  {mod.title}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-300">
                  {mod.summary}
                </p>
              </div>
            </div>
            <span className="self-start rounded-full border border-slate-700 bg-slate-900/90 px-3 py-1 text-[11px] font-medium uppercase tracking-wider text-slate-400">
              Sample Module
            </span>
          </div>

          <div className="mt-4 flex flex-wrap gap-2 sm:pl-16">
            {mod.topics.map((topic) => (
              <span
                key={topic}
                className="rounded-lg border border-slate-800 bg-slate-900/80 px-3 py-1 text-xs font-medium text-cyan-200/90"
              >
                {topic}
              </span>
            ))}
          </div>
        </article>
      ))}
    </div>
  );
}
