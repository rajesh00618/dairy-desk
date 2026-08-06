import { Link } from "react-router-dom";

const actions = [
  { to: "/collections?new=1", label: "Add Collection", icon: "M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" },
  { to: "/farmers?new=1", label: "Add Farmer", icon: "M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" },
  { to: "/payments?new=1", label: "Record Payment", icon: "M12 6v6m0 0v6m0-6h6m-6 0H6" },
  { to: "/expenses?new=1", label: "Add Expense", icon: "M12 6v6m0 0v6m0-6h6m-6 0H6" },
];

export default function QuickActions() {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {actions.map((a) => (
        <Link
          key={a.label}
          to={a.to}
          className="group flex flex-col items-center gap-2 rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow dark:border-slate-700 dark:bg-slate-800 dark:hover:border-brand-600"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-brand-900/40 dark:text-brand-300 dark:group-hover:bg-brand-600 dark:group-hover:text-white">
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
              <path strokeLinecap="round" strokeLinejoin="round" d={a.icon} />
            </svg>
          </div>
          <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{a.label}</span>
        </Link>
      ))}
    </div>
  );
}
