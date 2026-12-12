interface DayCount {
  date: string;
  count: number;
}

export function RegistrationsChart({ data }: { data: DayCount[] }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const totalInPeriod = data.reduce((acc, d) => acc + d.count, 0);

  return (
    <div className="rounded-2xl border border-white/10 bg-[#0e1118] p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-base font-semibold text-white">
            Registrations Per Day (Last 14 Days)
          </h3>
          <p className="text-xs text-slate-400">Daily student registration trend</p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-xs font-medium text-slate-300">
          {totalInPeriod} in 14d
        </span>
      </div>

      <div className="overflow-x-auto pb-1">
        <div className="flex h-44 min-w-[420px] items-end gap-1.5 sm:gap-2.5">
          {data.map((item) => {
            const heightPct = item.count === 0 ? 3 : Math.max(12, Math.round((item.count / max) * 100));
            return (
              <div
                key={item.date}
                className="group flex flex-1 flex-col items-center gap-2"
                title={`${item.date}: ${item.count}`}
              >
                <span className="text-[11px] font-medium text-slate-300 opacity-0 transition group-hover:opacity-100">
                  {item.count}
                </span>
                <div className="flex h-32 w-full items-end rounded-t-md bg-white/[0.03]">
                  <div
                    style={{ height: `${heightPct}%` }}
                    className={`w-full rounded-t-md transition-all ${
                      item.count === 0
                        ? "bg-white/10"
                        : "bg-gradient-to-t from-amber-400 to-cyan-400"
                    }`}
                  />
                </div>
                <span className="text-[10px] text-slate-500">
                  {item.date.slice(5)}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
