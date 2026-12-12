"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { TrainingModuleItem } from "@/config/program";

gsap.registerPlugin(ScrollTrigger);

/**
 * Generates a smooth sinusoidal S-curve SVG path spanning 7 vertical chapter segments
 * in a 1000 x 1400 viewBox for desktop scroll-driven stroke drawing.
 */
const DESKTOP_CURVE_PATH = [
  "M 500 30",
  "C 760 110, 760 190, 500 245",
  "C 240 300, 240 390, 500 450",
  "C 760 510, 760 600, 500 660",
  "C 240 720, 240 810, 500 870",
  "C 760 930, 760 1020, 500 1080",
  "C 240 1140, 240 1230, 500 1295",
  "L 500 1375",
].join(" ");

export function UnfoldCurriculum({ modules }: { modules: TrainingModuleItem[] }) {
  const sectionRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const svgPathRef = useRef<SVGPathElement>(null);
  const mobileBarRef = useRef<HTMLDivElement>(null);

  const [activeIndex, setActiveIndex] = useState(0);
  const [scrollPct, setScrollPct] = useState(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const cards = Array.from(track.querySelectorAll<HTMLElement>("[data-chapter-card]"));

    if (reducedMotion) {
      setScrollPct(100);
      return;
    }

    const mm = gsap.matchMedia();

    mm.add(
      {
        isDesktop: "(min-width: 768px)",
        isMobile: "(max-width: 767px)",
      },
      (context) => {
        const isDesktop = Boolean(context.conditions?.isDesktop);
        const pathEl = svgPathRef.current;
        let pathLength = 0;

        if (pathEl && isDesktop) {
          pathLength = pathEl.getTotalLength();
          gsap.set(pathEl, {
            strokeDasharray: pathLength,
            strokeDashoffset: pathLength,
          });
        }

        ScrollTrigger.create({
          trigger: track,
          start: "top 65%",
          end: "bottom 75%",
          scrub: 0.4,
          onUpdate: (self) => {
            const p = self.progress;
            setScrollPct(Math.round(p * 100));

            if (pathEl && pathLength > 0 && isDesktop) {
              pathEl.style.strokeDashoffset = String(pathLength * (1 - p));
            }
            if (mobileBarRef.current && !isDesktop) {
              mobileBarRef.current.style.transform = `scaleY(${p})`;
            }
          },
        });

        cards.forEach((card, idx) => {
          const isLeft = idx % 2 === 0;
          const fromVars = isDesktop
            ? {
                opacity: 0,
                x: isLeft ? -72 : 72,
                y: 56,
                rotate: isLeft ? -2.5 : 2.5,
                scale: 0.93,
              }
            : {
                opacity: 0,
                y: 34,
                scale: 0.97,
              };

          gsap.fromTo(card, fromVars, {
            opacity: 1,
            x: 0,
            y: 0,
            rotate: 0,
            scale: 1,
            duration: 0.78,
            ease: "power3.out",
            scrollTrigger: {
              trigger: card,
              start: "top 82%",
              once: true,
            },
          });

          ScrollTrigger.create({
            trigger: card,
            start: "top 55%",
            end: "bottom 45%",
            onEnter: () => setActiveIndex(idx),
            onEnterBack: () => setActiveIndex(idx),
          });
        });
      }
    );

    return () => mm.revert();
  }, [modules.length]);

  const scrollToChapter = (idx: number) => {
    const track = trackRef.current;
    if (!track) return;
    const card = track.querySelector<HTMLElement>(`[data-chapter-index="${idx}"]`);
    if (card) {
      card.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  };

  const activeModule = modules[activeIndex] ?? modules[0];

  return (
    <section ref={sectionRef} className="relative py-8 sm:py-12">
      {/* Large Editorial Headline */}
      <div className="mb-10 space-y-4">
        <span className="block font-mono text-xs uppercase tracking-[0.24em] text-amber-300">
          Module-Wise Curriculum · Unfolded
        </span>

        <h2
          className="max-w-4xl bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-4xl font-bold leading-[1.04] tracking-tight text-transparent sm:text-6xl lg:text-7xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Seven Chapters.
          <br />
          From Foundations to Capstone.
        </h2>

        <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
          Scroll through the path below to unfold each module step by step—from core AI concepts and Python pipelines to Deep Learning, Generative AI, and your final engineering capstone.
        </p>
      </div>

      {/* Sticky Chapter Counter (01 / 07) & Scroll Progress Indicator */}
      <div className="sticky top-20 z-30 mb-12 rounded-2xl border border-white/10 bg-[#0b0d14]/90 px-4 py-3.5 shadow-[0_14px_40px_rgba(0,0,0,0.65)] backdrop-blur-xl sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-baseline gap-1 font-mono">
              <span className="text-2xl font-bold text-amber-300 sm:text-3xl">
                {String(activeIndex + 1).padStart(2, "0")}
              </span>
              <span className="text-sm text-slate-500">
                / {String(modules.length).padStart(2, "0")}
              </span>
            </div>
            <div className="h-6 w-px bg-white/10" />
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">
                Current Chapter
              </p>
              <p className="truncate text-sm font-semibold text-white sm:text-base">
                {activeModule?.title}
              </p>
            </div>
          </div>

          {/* Interactive Chapter Dots + Scroll Progress Bar */}
          <div className="flex items-center gap-3">
            <div className="hidden items-center gap-1.5 lg:flex">
              {modules.map((mod, idx) => (
                <button
                  key={mod.number}
                  type="button"
                  onClick={() => scrollToChapter(idx)}
                  aria-label={`Jump to Module ${mod.number}: ${mod.title}`}
                  className={`h-2 rounded-full transition-all ${
                    idx === activeIndex
                      ? "w-7 bg-amber-300"
                      : idx < activeIndex
                        ? "w-2.5 bg-cyan-400/75 hover:bg-cyan-300"
                        : "w-2.5 bg-white/15 hover:bg-white/35"
                  }`}
                />
              ))}
            </div>

            <div className="flex flex-1 items-center gap-2.5 sm:w-44 sm:flex-none">
              <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
                <div
                  style={{ width: `${scrollPct}%` }}
                  className="h-full rounded-full bg-gradient-to-r from-amber-300 via-yellow-400 to-cyan-400 transition-[width] duration-75"
                />
              </div>
              <span className="w-9 text-right font-mono text-xs text-slate-300">
                {scrollPct}%
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll-Driven Curved Path (Desktop) / Vertical Timeline (Mobile) */}
      <div ref={trackRef} className="relative">
        {/* Desktop SVG Curved Spine */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1000 1400"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-0 hidden h-full w-full md:block"
        >
          <defs>
            <linearGradient id="unfoldPathGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#FACC15" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          {/* Guide track */}
          <path
            d={DESKTOP_CURVE_PATH}
            fill="none"
            stroke="rgba(255,255,255,0.09)"
            strokeWidth="2.5"
            strokeDasharray="6 8"
          />
          {/* Animated progress stroke */}
          <path
            ref={svgPathRef}
            d={DESKTOP_CURVE_PATH}
            fill="none"
            stroke="url(#unfoldPathGrad)"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Mobile Clean Vertical Timeline Spine */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-6 left-4 top-4 w-0.5 bg-white/10 md:hidden"
        >
          <div
            ref={mobileBarRef}
            style={{ transform: "scaleY(0)", transformOrigin: "top center" }}
            className="h-full w-full bg-gradient-to-b from-amber-300 via-sky-400 to-cyan-400"
          />
        </div>

        {/* 7 Module Chapters */}
        <div className="relative space-y-10 pl-10 md:space-y-16 md:pl-0">
          {modules.map((mod, idx) => {
            const isLeft = idx % 2 === 0;
            const isActive = idx === activeIndex;

            return (
              <div
                key={mod.number}
                data-chapter-index={idx}
                className={`relative flex flex-col md:items-center ${
                  isLeft ? "md:flex-row" : "md:flex-row-reverse"
                }`}
              >
                {/* Mobile Timeline Node */}
                <span
                  aria-hidden="true"
                  className={`absolute -left-[33px] top-6 flex h-5 w-5 items-center justify-center rounded-full border text-[9px] font-bold md:hidden ${
                    isActive
                      ? "border-amber-300 bg-amber-300 text-slate-950 shadow-[0_0_14px_rgba(250,204,21,0.5)]"
                      : "border-white/25 bg-[#0b0d14] text-slate-300"
                  }`}
                >
                  {idx + 1}
                </span>

                {/* Chapter Card curving around the desktop centerline */}
                <article
                  data-chapter-card
                  data-cursor="hover"
                  data-cursor-label="View"
                  className={`glass-panel glass-panel-hover group relative w-full overflow-hidden rounded-3xl p-5 transition-colors sm:p-6 md:w-[82%] lg:w-[74%] ${
                    isLeft ? "md:mr-auto" : "md:ml-auto"
                  } ${isActive ? "border-amber-300/45" : ""}`}
                >
                  <div className="grid items-center gap-6 lg:grid-cols-12">
                    {/* Uploaded Module Illustration */}
                    <div className="lg:col-span-6">
                      <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-white/10 bg-slate-100 shadow-lg">
                        <Image
                          src={mod.imageUrl}
                          alt={`Module ${mod.number}: ${mod.title}`}
                          fill
                          sizes="(max-width: 768px) 100vw, 480px"
                          className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                        />
                      </div>
                    </div>

                    {/* Module PRD Details */}
                    <div className="space-y-4 lg:col-span-6">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-amber-300">
                          <span className="flex h-6 w-6 items-center justify-center rounded-full border border-amber-300/40 bg-amber-400/10 text-[11px]">
                            {mod.number}
                          </span>
                          <span>Chapter {mod.number}</span>
                        </span>
                        <span className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-400">
                          Module {mod.number} / 07
                        </span>
                      </div>

                      <h3
                        className="text-xl font-bold leading-snug text-white sm:text-2xl"
                        style={{ fontFamily: "var(--font-display)" }}
                      >
                        {mod.title}
                      </h3>

                      <p className="text-sm leading-relaxed text-slate-300">
                        {mod.summary}
                      </p>

                      <div className="flex flex-wrap gap-2 pt-1">
                        {mod.topics.map((topic) => (
                          <span
                            key={topic}
                            className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-cyan-200"
                          >
                            {topic}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </article>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
