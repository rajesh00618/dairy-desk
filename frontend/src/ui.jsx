export function Field({ label, children, className = "" }) {
  return (
    <div className={className}>
      {label && <label className="label">{label}</label>}
      {children}
    </div>
  );
}

export function Spinner({ className = "h-5 w-5" }) {
  return (
    <div className={`flex justify-center py-10`}>
      <div
        className={`${className} animate-spin rounded-full border-2 border-brand-200 border-t-brand-600`}
      />
    </div>
  );
}

export function EmptyState({ message }) {
  return (
    <div className="py-10 text-center text-sm text-slate-400 dark:text-slate-500">{message}</div>
  );
}

export function PageHeader({ title, subtitle, actions }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}
