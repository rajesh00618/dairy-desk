import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useState } from "react";
import { useApp } from "../AppContext";
import CowLogo from "./CowLogo";
import Aura from "./Scene";

const nav = [
  { to: "/", label: "Dashboard", icon: "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10" },
  { to: "/farmers", label: "Farmers", icon: "M17 20h5v-2a4 4 0 00-3-3.87M9 20H4v-2a4 4 0 013-3.87m6-1.13a4 4 0 10-4-4 4 4 0 004 4zm6-1a3 3 0 100-6 3 3 0 000 6z" },
  { to: "/collections", label: "Collection", icon: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" },
  { to: "/payments", label: "Payments", icon: "M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" },
  { to: "/expenses", label: "Expenses", icon: "M3 10h18M7 15h2m4 0h4M5 6h14a1 1 0 011 1v10a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1z" },
  { to: "/reports", label: "Reports", icon: "M9 17v-6m3 6V7m3 10v-3m3 6H5a2 2 0 01-2-2V5a2 2 0 012-2h14a2 2 0 012 2v14a2 2 0 01-2 2z" },
  { to: "/analytics", label: "Analytics", icon: "M4 4v16h16M7 14l4-4 3 3 5-6" },
  { to: "/settings", label: "Settings", icon: "M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065zM15 12a3 3 0 11-6 0 3 3 0 016 0z" },
];

function NavItems({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1">
      {nav.map((n) => (
        <NavLink
          key={n.to}
          to={n.to}
          end={n.to === "/"}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200 ${
              isActive
                ? "bg-brand-600 text-white shadow-md shadow-brand-600/25"
                : "text-slate-600 hover:bg-cream-100 hover:text-brand-700 hover:shadow-sm dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
            }`
          }
        >
          <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
            <path strokeLinecap="round" strokeLinejoin="round" d={n.icon} />
          </svg>
          {n.label}
        </NavLink>
      ))}
    </nav>
  );
}

export default function Layout() {
  const { dairyName } = useApp();
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="relative min-h-screen">
      <Aura />
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r border-white/60 bg-cream-50/60 px-4 py-5 backdrop-blur-2xl dark:border-slate-700/60 dark:bg-slate-900/50 lg:flex">
        <Brand name={dairyName} />
        <div className="mt-6 flex-1 overflow-y-auto">
          <NavItems />
        </div>
        <div className="mt-4 border-t border-cream-200/70 pt-4 text-xs text-slate-400 dark:border-slate-700 dark:text-slate-500">
          DairyDesk v1.0 · Local data
        </div>
      </aside>

      {open && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-slate-900/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 w-64 border-r border-white/60 bg-cream-50/70 p-4 shadow-xl backdrop-blur-2xl dark:border-slate-700/60 dark:bg-slate-800/80">
            <div className="mb-4 flex items-center justify-between">
              <Brand name={dairyName} />
              <button onClick={() => setOpen(false)} className="rounded-lg p-1 text-slate-400" aria-label="Close menu">
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <NavItems onNavigate={() => setOpen(false)} />
          </aside>
        </div>
      )}

      <div className="lg:pl-60">
        <header className="sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-white/60 bg-cream-50/55 px-4 backdrop-blur-2xl dark:border-slate-700/60 dark:bg-slate-900/50">
          <button
            onClick={() => setOpen(true)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-cream-100 dark:text-slate-300 dark:hover:bg-slate-700 lg:hidden"
            aria-label="Open menu"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
          <h2 className="text-sm font-semibold text-slate-800 dark:text-slate-200 lg:hidden">{dairyName}</h2>
          <div className="ml-auto hidden text-sm text-slate-500 dark:text-slate-400 sm:block">
            <span className="badge bg-brand-50 text-brand-700 ring-1 ring-brand-100 dark:bg-brand-900/40 dark:text-brand-200">
              Offline-ready local records
            </span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-6xl p-4 sm:p-6">
          <div key={location.pathname} className="page-enter">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}

function Brand({ name }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-b from-[#1a1e26] to-[#0a0c10] shadow-lg shadow-black/30 ring-1 ring-cream-300/40">
        <CowLogo className="h-9 w-9" />
      </div>
      <span className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">{name}</span>
    </div>
  );
}
