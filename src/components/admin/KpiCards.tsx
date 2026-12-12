import { CalendarClock, Clock, IndianRupee, Users } from "lucide-react";

interface KpiCardsProps {
  totalStudents: number;
  totalPaymentsReceived: number;
  pendingPaymentVerification: number;
  todaysRegistrations: number;
}

export function KpiCards({
  totalStudents,
  totalPaymentsReceived,
  pendingPaymentVerification,
  todaysRegistrations,
}: KpiCardsProps) {
  return (
    <div className="space-y-4">
      {/* Main Top Large Card (PRD 6.2) */}
      <div className="rounded-2xl border border-white/10 bg-gradient-to-br from-[#131722] via-[#0e1118] to-[#0b0d13] p-6 shadow-lg sm:p-8">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-300">
              Overview
            </p>
            <h2 className="mt-1 text-base font-medium text-slate-300 sm:text-lg">
              Total Registered Students
            </h2>
            <p className="mt-2.5 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              {totalStudents.toLocaleString("en-IN")}
            </p>
          </div>
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.04] text-amber-300 sm:h-16 sm:w-16">
            <Users className="h-7 w-7" strokeWidth={1.7} />
          </div>
        </div>
      </div>

      {/* 3 Additional KPIs (PRD 6.2) */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-[#0e1118] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400">
              Total Payments Received
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <IndianRupee className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            ₹{totalPaymentsReceived.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-slate-500">Verified payments only</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0e1118] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400">
              Pending Payment Verification
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/10 text-amber-300">
              <Clock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            {pendingPaymentVerification.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-slate-500">Waiting for admin approval</p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0e1118] p-5">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-400">
              Today&apos;s Registrations
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-sky-500/10 text-sky-400">
              <CalendarClock className="h-4 w-4" />
            </span>
          </div>
          <p className="mt-3 text-3xl font-bold tracking-tight text-white">
            {todaysRegistrations.toLocaleString("en-IN")}
          </p>
          <p className="mt-1 text-xs text-slate-500">New in the last 24 hours</p>
        </div>
      </div>
    </div>
  );
}
