"use client";

import { Download, ExternalLink, FileText, X } from "lucide-react";

export interface ResumeStudentSummary {
  id: string;
  student_name: string;
  email: string;
  mobile: string;
  college_name: string;
  branch: string;
  resume_url: string;
  resume_filename: string | null;
}

export function ResumeModal({
  student,
  onClose,
}: {
  student: ResumeStudentSummary | null;
  onClose: () => void;
}) {
  if (!student) return null;

  const viewUrl = `/api/admin/students/${student.id}/resume`;
  const downloadUrl = `/api/admin/students/${student.id}/resume?download=1`;
  const filename = student.resume_filename || "resume";
  const isPdf = filename.toLowerCase().endsWith(".pdf");

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Student Resume Viewer"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-white/15 bg-[#0e1118] shadow-2xl">
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="truncate text-base font-bold text-white">
              Resume — {student.student_name}
            </h2>
            <p className="truncate text-xs text-slate-400">
              {filename} · {student.email} · {student.mobile}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <a
              href={viewUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-slate-200 hover:bg-white/[0.08]"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              <span>Open in New Tab</span>
            </a>
            <a
              href={downloadUrl}
              className="inline-flex items-center gap-1.5 rounded-lg bg-amber-400 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-300"
            >
              <Download className="h-3.5 w-3.5" />
              <span>Download</span>
            </a>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume modal"
              className="rounded-lg border border-white/15 bg-white/[0.04] p-2 text-slate-300 hover:bg-white/[0.08]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto bg-[#07080d] p-4 sm:p-6">
          {isPdf ? (
            <iframe
              src={viewUrl}
              title={`Resume preview for ${student.student_name}`}
              className="h-[68vh] w-full rounded-xl border border-white/10 bg-white"
            />
          ) : (
            <div className="flex min-h-[280px] flex-col items-center justify-center rounded-xl border border-white/10 bg-[#0e1118] p-8 text-center">
              <FileText className="h-12 w-12 text-cyan-400" />
              <p className="mt-3 text-base font-semibold text-white">{filename}</p>
              <p className="mt-1 max-w-md text-xs text-slate-400">
                Browser inline preview is available for PDF files. Download this{" "}
                {filename.split(".").pop()?.toUpperCase()} document to view it locally.
              </p>
              <a
                href={downloadUrl}
                className="mt-5 inline-flex items-center gap-2 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-amber-300"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
