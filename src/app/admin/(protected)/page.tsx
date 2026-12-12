import Link from "next/link";
import { ArrowRight, Clock } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { KpiCards } from "@/components/admin/KpiCards";
import { RegistrationsChart } from "@/components/admin/RegistrationsChart";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  const now = new Date();
  const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const last14Days = new Date(now.getTime() - 13 * 24 * 60 * 60 * 1000);
  last14Days.setHours(0, 0, 0, 0);

  const [
    totalStudents,
    verifiedPayments,
    pendingVerification,
    todaysRegistrations,
    recentRows,
    recentPending,
  ] = await Promise.all([
    prisma.student.count(),
    prisma.payment.aggregate({
      where: { status: "Verified" },
      _sum: { amount: true },
    }),
    prisma.payment.count({ where: { status: "Pending" } }),
    prisma.student.count({ where: { created_at: { gte: last24h } } }),
    prisma.student.findMany({
      where: { created_at: { gte: last14Days } },
      select: { created_at: true },
      orderBy: { created_at: "asc" },
    }),
    prisma.payment.findMany({
      where: { status: "Pending" },
      orderBy: { uploaded_at: "desc" },
      take: 5,
      include: {
        student: {
          select: { student_name: true, email: true, college_name: true },
        },
      },
    }),
  ]);

  const dailyMap = new Map<string, number>();
  for (let i = 0; i < 14; i++) {
    const d = new Date(last14Days.getTime() + i * 24 * 60 * 60 * 1000);
    dailyMap.set(d.toISOString().slice(0, 10), 0);
  }
  for (const row of recentRows) {
    const key = row.created_at.toISOString().slice(0, 10);
    if (dailyMap.has(key)) {
      dailyMap.set(key, (dailyMap.get(key) ?? 0) + 1);
    }
  }

  const dailyRegistrations = Array.from(dailyMap.entries()).map(([date, count]) => ({
    date,
    count,
  }));

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-sm text-slate-400">
            Track student registrations, verified payments, and pending proof checks.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/payments"
            className="inline-flex items-center gap-1.5 rounded-xl bg-amber-400 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-amber-300"
          >
            <span>Verify Payments</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/admin/students"
            className="rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-sm font-medium text-slate-200 transition hover:bg-white/[0.08]"
          >
            View All Students
          </Link>
        </div>
      </div>

      <KpiCards
        totalStudents={totalStudents}
        totalPaymentsReceived={verifiedPayments._sum.amount ?? 0}
        pendingPaymentVerification={pendingVerification}
        todaysRegistrations={todaysRegistrations}
      />

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <RegistrationsChart data={dailyRegistrations} />
        </div>

        {/* Pending Queue Summary */}
        <div className="rounded-2xl border border-white/10 bg-[#0e1118] p-6 lg:col-span-5">
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-amber-300" />
              <h3 className="text-base font-semibold text-white">
                Pending Payment Queue
              </h3>
            </div>
            <Link
              href="/admin/payments"
              className="text-xs font-medium text-amber-300 hover:underline"
            >
              View all
            </Link>
          </div>

          {recentPending.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-400">
              All uploaded payment proofs have been reviewed.
            </p>
          ) : (
            <ul className="divide-y divide-white/10">
              {recentPending.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-white">
                      {p.student.student_name}
                    </p>
                    <p className="truncate text-xs text-slate-400">
                      {p.student.email} · {p.student.college_name}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="text-sm font-semibold text-amber-300">
                      ₹{p.amount.toLocaleString("en-IN")}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      {new Date(p.uploaded_at).toLocaleDateString()}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
