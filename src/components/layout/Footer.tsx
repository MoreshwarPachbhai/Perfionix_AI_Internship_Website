import Image from "next/image";
import Link from "next/link";
import { Linkedin, Mail, Phone } from "lucide-react";
import { PROGRAM_CONFIG } from "@/config/program";

export function Footer() {
  const configuredSocials = PROGRAM_CONFIG.socials.filter((s) => Boolean(s.href));

  return (
    <footer className="relative z-10 border-t border-white/10 bg-[#07080c]/95 backdrop-blur-md">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 md:grid-cols-3">
          {/* Brand */}
          <div className="space-y-3">
            <Link href="/" className="inline-flex items-center gap-2.5">
              <Image
                src="/images/perfionix-logo.svg"
                alt="Perfionix AI logo"
                width={32}
                height={32}
                className="h-8 w-8 object-contain"
              />
              <span className="text-lg font-bold text-white">
                Perfionix <span className="text-cyan-400">AI</span>
              </span>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-slate-400">
              {PROGRAM_CONFIG.title} — practical AI and Machine Learning training designed for college students.
            </p>
          </div>

          {/* Quick Navigation */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300/90">
              Program Pages
            </h3>
            <ul className="space-y-2 text-sm text-slate-300">
              <li>
                <Link href="/" className="hover:text-amber-300 transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-amber-300 transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/modules" className="hover:text-amber-300 transition-colors">
                  AI Training Module
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-amber-300 transition-colors">
                  Register
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-amber-300 transition-colors">
                  Contact Us
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact & Socials */}
          <div className="space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-amber-300/90">
              Contact &amp; Socials
            </h3>
            <div className="space-y-2 text-sm text-slate-300">
              <a
                href={PROGRAM_CONFIG.contact.phoneHref}
                className="flex items-center gap-2 hover:text-amber-300 transition-colors"
              >
                <Phone className="h-4 w-4 text-amber-400" />
                <span>{PROGRAM_CONFIG.contact.phone}</span>
              </a>
              <a
                href={PROGRAM_CONFIG.contact.emailHref}
                className="flex items-center gap-2 hover:text-amber-300 transition-colors"
              >
                <Mail className="h-4 w-4 text-amber-400" />
                <span>{PROGRAM_CONFIG.contact.email}</span>
              </a>
            </div>

            <div className="pt-2">
              {configuredSocials.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {configuredSocials.map((social) => (
                    <a
                      key={social.label}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Perfionix AI on ${social.label}`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-xs font-medium text-slate-200 transition hover:border-amber-300/50 hover:bg-amber-300/10 hover:text-amber-200"
                    >
                      {social.label === "LinkedIn" ? (
                        <Linkedin className="h-3.5 w-3.5 text-sky-400" />
                      ) : null}
                      <span>{social.label}</span>
                    </a>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  Social Links: [Placeholder — configure via NEXT_PUBLIC_SOCIAL_* in .env]
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-2 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row sm:items-center">
          <p>{PROGRAM_CONFIG.copyright}</p>
          <p>Built for aspiring AI engineers.</p>
        </div>
      </div>
    </footer>
  );
}
