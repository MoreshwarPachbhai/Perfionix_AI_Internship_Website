import type { Metadata } from "next";
import "./globals.css";
import { PROGRAM_CONFIG } from "@/config/program";

export const metadata: Metadata = {
  title: `${PROGRAM_CONFIG.title} | Perfionix AI`,
  description: PROGRAM_CONFIG.tagline,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#090a0f] text-slate-100 antialiased selection:bg-amber-400/30 selection:text-amber-100">
        {children}
      </body>
    </html>
  );
}
