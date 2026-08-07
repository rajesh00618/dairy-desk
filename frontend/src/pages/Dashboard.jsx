import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../api";
import StatCard from "../components/StatCard";
import QuickActions from "../components/QuickActions";
import { useApp } from "../AppContext";
import { fmtMoney, fmtLiters, fmtDate, fmtDateTime, titleCase } from "../utils";
import { Spinner, EmptyState } from "../ui";

export default function Dashboard() {
  const { currency } = useApp();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get("/dashboard")
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="card text-sm text-rose-600">{error}</div>;
  if (!data) return <Spinner />;

  const d = data;

  return (
    <div>
      <div className="mb-5 flex items-end justify-between">
        <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">Dashboard</h1>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {new Date().toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" })}
        </span>
      </div>

      <QuickActions />

      <h2 className="mb-2 mt-6 text-sm font-bold uppercase tracking-wide text-slate-400">Today</h2>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Morning Collection"
          value={fmtLiters(d.morning_liters)}
          icon="M12 3v18m0-18a5 5 0 015 5c0 1.5-.7 2.8-1.8 3.6A5 5 0 017 8a5 5 0 015-5zm0 18c0-4 3-7 7-7"
        />
        <StatCard
          label="Evening Collection"
          value={fmtLiters(d.evening_liters)}
          icon="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z"
        />
        <StatCard
          label="Today's Amount"
          value={fmtMoney(d.today_amount, currency)}
          tone="green"
          icon="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
        />
        <StatCard
          label="Pending Payments"
          value={fmtMoney(d.pending_payments_total, currency)}
          tone="rose"
          icon="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4-.88L3 20l1.19-3.06A8.97 8.97 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
        />
      </div>

      <h2 className="mb-2 mt-6 text-sm font-bold uppercase tracking-wide text-slate-400">This Month</h2>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="Monthly Collection" value={fmtLiters(d.monthly_liters)} sub="Total milk supplied" icon="M4 7v10m4-10v10m4-10v10m4-10v10M2 7h20" />
        <StatCard label="Monthly Expenses" value={fmtMoney(d.monthly_expenses, currency)} sub="All business expenses" icon="M3 10h18M7 15h2m4 0h4M5 6h14a1 1 0 011 1v10a1 1 0 01-1 1H5a1 1 0 01-1-1V7a1 1 0 011-1z" />
        <StatCard label="Estimated Profit" value={fmtMoney(d.estimated_profit, currency)} tone={d.estimated_profit >= 0 ? "green" : "rose"} sub="Collection value − expenses" icon="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400">Daily Collection — Last 14 Days</h2>
          <Link to="/analytics" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            Full analytics →
          </Link>
        </div>
        <div className="card p-4">
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={d.daily_collections}>
              <defs>
                <linearGradient id="dailyColl" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#0b6bd6" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#0b6bd6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e9dfc8" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(d) => fmtDate(d)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip
                labelFormatter={(d) => fmtDate(d)}
                formatter={(value, name) =>
                  name === "amount" ? [fmtMoney(value, currency), "Collection value"] : [fmtLiters(value), "Milk collected"]
                }
              />
              <Area type="monotone" dataKey="liters" name="liters" stroke="#0b6bd6" fill="url(#dailyColl)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6">
        <div className="mb-2 flex items-center justify-between">
          <h2 className="text-sm font-bold uppercase tracking-wide text-slate-400">Recent Activity</h2>
          <Link to="/reports" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
            View reports →
          </Link>
        </div>
        <div className="card overflow-hidden p-0">
          {d.recent_activities.length === 0 ? (
            <EmptyState message="No activity yet. Add your first collection to get started." />
          ) : (
            <ul className="divide-y divide-slate-100 dark:divide-slate-700">
              {d.recent_activities.map((a) => (
                <li key={`${a.type}-${a.id}`} className="flex items-center gap-3 px-4 py-3">
                  <span
                    className={`badge shrink-0 ${
                      a.type === "collection"
                        ? "bg-brand-100 text-brand-700 dark:bg-brand-900 dark:text-brand-300"
                        : a.type === "payment"
                        ? "bg-leaf-100 text-leaf-700 dark:bg-leaf-900 dark:text-leaf-300"
                        : "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300"
                    }`}
                  >
                    {a.type === "collection" ? "Milk" : titleCase(a.type)}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-sm text-slate-700 dark:text-slate-200">
                    {a.description}
                  </span>
                  <span className={`shrink-0 text-sm font-semibold ${a.type === "expense" ? "text-rose-500" : "text-leaf-600 dark:text-leaf-400"}`}>
                    {a.type === "expense" ? "−" : "+"}{fmtMoney(a.amount, currency)}
                  </span>
                  <span className="hidden w-24 shrink-0 text-right text-xs text-slate-400 sm:block">{fmtDateTime(a.when)}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
