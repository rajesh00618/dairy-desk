const tones = {
  default: { icon: "bg-cream-100 text-slate-900 dark:bg-slate-700 dark:text-slate-100", value: "text-slate-900 dark:text-white" },
  green: { icon: "bg-leaf-50 text-leaf-600 dark:bg-leaf-900/40 dark:text-leaf-300", value: "text-leaf-600 dark:text-leaf-400" },
  rose: { icon: "bg-rose-50 text-rose-500 dark:bg-rose-900/40 dark:text-rose-300", value: "text-rose-500 dark:text-rose-400" },
};

export default function StatCard({ label, value, sub, tone = "default", icon }) {
  const t = tones[tone] || tones.default;
  return (
    <div className="card card-lift flex items-start gap-3">
      {icon && (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${t.icon}`}>
          <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d={icon} />
          </svg>
        </div>
      )}
      <div className="min-w-0">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">{label}</p>
        <p className={`font-display mt-0.5 truncate text-xl font-bold tracking-tight ${t.value}`}>{value}</p>
        {sub && <p className="mt-0.5 text-xs text-slate-400 dark:text-slate-500">{sub}</p>}
      </div>
    </div>
  );
}
