"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ArrowUpRight } from "lucide-react";

interface MagneticButtonProps {
  href: string;
  children: React.ReactNode;
  className?: string;
  variant?: "primary" | "secondary";
  cursorLabel?: string;
}

export function MagneticButton({
  href,
  children,
  className = "",
  variant = "primary",
  cursorLabel = "Register",
}: MagneticButtonProps) {
  const buttonRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const el = buttonRef.current;
    if (!el) return;

    const finePointer = window.matchMedia("(pointer: fine)").matches;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!finePointer || reducedMotion) return;

    const xTo = gsap.quickTo(el, "x", { duration: 0.35, ease: "power3.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.35, ease: "power3.out" });

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const relX = e.clientX - (rect.left + rect.width / 2);
      const relY = e.clientY - (rect.top + rect.height / 2);
      xTo(relX * 0.22);
      yTo(relY * 0.22);
    };

    const onLeave = () => {
      xTo(0);
      yTo(0);
    };

    el.addEventListener("mousemove", onMove);
    el.addEventListener("mouseleave", onLeave);

    return () => {
      el.removeEventListener("mousemove", onMove);
      el.removeEventListener("mouseleave", onLeave);
    };
  }, []);

  const baseStyles =
    variant === "primary"
      ? "bg-gradient-to-r from-amber-300 via-yellow-400 to-amber-500 text-slate-950 font-semibold shadow-[0_0_32px_rgba(250,204,21,0.34)] hover:shadow-[0_0_46px_rgba(250,204,21,0.52)]"
      : "border border-white/15 bg-[#12151f]/90 text-slate-100 hover:border-amber-300/60 hover:text-amber-200";

  return (
    <Link
      ref={buttonRef}
      href={href}
      data-cursor-label={cursorLabel}
      className={`group inline-flex cursor-pointer items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm sm:text-base transition-shadow duration-200 will-change-transform ${baseStyles} ${className}`}
    >
      <span>{children}</span>
      <ArrowUpRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  );
}
