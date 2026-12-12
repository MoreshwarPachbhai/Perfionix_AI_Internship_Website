"use client";

import { AlertTriangle, Loader2, Trash2 } from "lucide-react";

export interface DeleteTargetSummary {
  count: number;
  studentName?: string;
  email?: string;
  mobile?: string;
  college?: string;
}

export function DeleteStudentModal({
  target,
  deleting,
  onCancel,
  onConfirm,
}: {
  target: DeleteTargetSummary | null;
  deleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}) {
  if (!target) return null;

  const isBulk = target.count > 1;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Confirm Permanent Student Deletion"
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
    >
      <div className="w-full max-w-md rounded-2xl border border-rose-500/30 bg-[#0e1118] p-6 shadow-2xl">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-white">
              {isBulk
                ? `Unenroll & Delete ${target.count} Students?`
                : "Unenroll & Delete Student?"}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-400">
              This permanently removes the student{isBulk ? "s" : ""}, all linked payment records, uploaded resume{isBulk ? "s" : ""}, and payment screenshot{isBulk ? "s" : ""} from the database. This action cannot be undone.
            </p>
          </div>
        </div>

        {!isBulk && target.studentName ? (
          <div className="mt-4 rounded-xl border border-white/10 bg-[#090a0f] p-3.5 text-xs text-slate-300 space-y-1">
            <p className="font-semibold text-white">{target.studentName}</p>
            {target.email ? <p>{target.email}</p> : null}
            {target.mobile || target.college ? (
              <p className="text-slate-400">
                {[target.mobile, target.college].filter(Boolean).join(" · ")}
              </p>
            ) : null}
          </div>
        ) : null}

        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            disabled={deleting}
            onClick={onCancel}
            className="rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-300 hover:bg-white/[0.08] disabled:opacity-40"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={deleting}
            onClick={onConfirm}
            className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-400 disabled:opacity-50"
          >
            {deleting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-4 w-4" />
                <span>Delete Permanently</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
