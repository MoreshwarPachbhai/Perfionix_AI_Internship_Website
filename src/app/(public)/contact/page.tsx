import { ArrowUpRight, Linkedin, Mail, MessageSquare, Phone } from "lucide-react";
import { PROGRAM_CONFIG } from "@/config/program";
import { MagneticButton } from "@/components/layout/MagneticButton";
import { ScrollReveal } from "@/components/public/ScrollReveal";
import { TiltCard } from "@/components/public/TiltCard";

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-14 sm:px-6 sm:py-24">
      <ScrollReveal className="mx-auto max-w-2xl text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-amber-300">
          Contact Us
        </p>
        <h1
          className="mt-2 bg-gradient-to-b from-white to-slate-300 bg-clip-text text-3xl font-bold text-transparent sm:text-5xl"
          style={{ fontFamily: "var(--font-display)" }}
        >
          Get in Touch With the Organizers
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-slate-300 sm:text-base">
          Have questions about the AI training schedule, curriculum, or registration payment verification? Reach out directly before or after registering.
        </p>
      </ScrollReveal>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        <TiltCard>
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-white/[0.08] to-white/[0.02] text-slate-100">
            <Phone className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <h2 className="mt-5 text-xl font-bold text-white">Phone / WhatsApp</h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Tap on mobile to call directly.
          </p>
          <a
            href={PROGRAM_CONFIG.contact.phoneHref}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-amber-400/35 bg-amber-400/10 px-5 py-2.5 text-base font-semibold text-amber-200 transition hover:bg-amber-400/20"
          >
            <Phone className="h-4 w-4" />
            <span>{PROGRAM_CONFIG.contact.phone}</span>
          </a>
        </TiltCard>

        <TiltCard delay={0.08}>
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-white/[0.08] to-white/[0.02] text-slate-100">
            <Mail className="h-5 w-5" strokeWidth={1.6} />
          </div>
          <h2 className="mt-5 text-xl font-bold text-white">Email Support</h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Tap to open your mail application.
          </p>
          <a
            href={PROGRAM_CONFIG.contact.emailHref}
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-400/10 px-5 py-2.5 text-base font-semibold text-cyan-200 transition hover:bg-cyan-400/20"
          >
            <Mail className="h-4 w-4" />
            <span>{PROGRAM_CONFIG.contact.email}</span>
          </a>
        </TiltCard>

        <TiltCard delay={0.16}>
          <div className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 bg-gradient-to-b from-white/[0.08] to-white/[0.02] text-slate-100">
            <Linkedin className="h-5 w-5 text-sky-400" strokeWidth={1.6} />
          </div>
          <h2 className="mt-5 text-xl font-bold text-white">LinkedIn</h2>
          <p className="mt-1.5 text-sm text-slate-400">
            Follow Perfionix AI for updates and cohort news.
          </p>
          <a
            href={PROGRAM_CONFIG.contact.linkedinHref}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex items-center gap-2 rounded-full border border-sky-400/35 bg-sky-400/10 px-5 py-2.5 text-base font-semibold text-sky-200 transition hover:bg-sky-400/20"
          >
            <Linkedin className="h-4 w-4" />
            <span>Perfionix AI</span>
            <ArrowUpRight className="h-4 w-4" />
          </a>
        </TiltCard>
      </div>

      <ScrollReveal className="mt-12">
        <div className="glass-panel flex flex-col items-center justify-between gap-6 rounded-3xl p-7 text-center sm:flex-row sm:p-9 sm:text-left">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-amber-300">
              <MessageSquare className="h-4 w-4" />
              <span>Ready to Join?</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              Proceed to Student Registration
            </h2>
            <p className="text-sm text-slate-300">
              Fill out your academic profile, scan the UPI QR code, and upload your screenshot.
            </p>
          </div>
          <div className="shrink-0">
            <MagneticButton href="/register">Register Now</MagneticButton>
          </div>
        </div>
      </ScrollReveal>
    </div>
  );
}
