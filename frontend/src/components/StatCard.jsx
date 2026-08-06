const tones = {
  default: { icon: "bg-brand-50 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300", value: "text-slate-800 dark:text-white" },
  green: { icon: "bg-emerald-50 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300", value: "text-emerald-600 dark:text-emerald-400" },
  rose: { icon: "bg-rose-50 text-rose-500 dark:bg-rose-900/40 dark:text-rose-300", value: "text-rose-500 dark:text-rose-400" },
};

export default function StatCard({ label, value, sub, tone = "default", icon }) {
  const t = tones[tone] || tones.default;
  return (
    <div className="card flex items-start gap-3">
      {icon && (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${t.icon}`}>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
          </svg>
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
        <p className={`mt-0.5 truncate text-xl font-bold ${t.value}`}>{value}</p>
        {sub && <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{sub}</p>}
      </div>
    </div>
  );
}
