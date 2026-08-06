import { useCallback, useEffect, useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { api } from "../api";
import { useApp } from "../AppContext";
import { useToast } from "../components/Toast";
import { fmtMoney, todayISO, monthAgoISO } from "../utils";
import { Field, PageHeader, Spinner, EmptyState } from "../ui";

export default function Analytics() {
  const toast = useToast();
  const { currency } = useApp();
  const [from, setFrom] = useState(monthAgoISO());
  const [to, setTo] = useState(todayISO());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await api.get(`/analytics?from=${from}&to=${to}`));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [from, to, toast]);

  useEffect(() => {
    load();
  }, [load]);

  const fmt = (n) => fmtMoney(n, currency);

  return (
    <div>
      <PageHeader
        title="Analytics"
        subtitle="Business insights and performance trends"
        actions={
          <div className="flex items-end gap-2">
            <Field label="From"><input type="date" className="input w-36" value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
            <Field label="To"><input type="date" className="input w-36" value={to} onChange={(e) => setTo(e.target.value)} /></Field>
          </div>
        }
      />

      {loading ? (
        <Spinner />
      ) : !data ? (
        <EmptyState message="No analytics available." />
      ) : (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <Metric label="Monthly Growth" value={`${data.monthly_growth}%`} tone={data.monthly_growth >= 0 ? "green" : "rose"} />
            <Metric label="Collection Value" value={fmt(data.collection_trend.reduce((s, t) => s + t.value, 0))} />
            <Metric label="Pending Payments" value={fmt(data.pending_payments_total)} tone="rose" />
            <Metric label="Top Supplier" value={data.top_suppliers[0]?.name || "—"} sub={data.top_suppliers[0] ? fmt(data.top_suppliers[0].amount) : ""} />
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <ChartCard title="Collection Trend">
              <ResponsiveContainer width="100%" height={240}>
                <AreaChart data={data.collection_trend}>
                  <defs>
                    <linearGradient id="trend" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => fmt(v)} />
                  <Area type="monotone" dataKey="value" name="Collection value" stroke="#0284c7" fill="url(#trend)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Income vs Expenses">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={data.income_vs_expense}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => fmt(v)} />
                  <Legend />
                  <Bar dataKey="income" name="Income" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="expenses" name="Expenses" fill="#f43f5e" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </ChartCard>

            <ChartCard title="Profit Trend">
              <ResponsiveContainer width="100%" height={240}>
                <LineChart data={data.profit_trend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                  <XAxis dataKey="period" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} />
                  <Tooltip formatter={(v) => fmt(v)} />
                  <Legend />
                  <Line type="monotone" dataKey="income" name="Income" stroke="#0ea5e9" strokeWidth={2} />
                  <Line type="monotone" dataKey="expenses" name="Expenses" stroke="#f43f5e" strokeWidth={2} />
                  <Line type="monotone" dataKey="profit" name="Profit" stroke="#10b981" strokeWidth={2.5} strokeDasharray="5 4" />
                </LineChart>
              </ResponsiveContainer>
            </ChartCard>

            <div className="card">
              <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">Suppliers</h3>
              <div className="grid grid-cols-2 gap-4">
                <SupplierList title="Highest" tone="green" list={data.top_suppliers} fmt={fmt} />
                <SupplierList title="Lowest" tone="rose" list={data.bottom_suppliers} fmt={fmt} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Metric({ label, value, sub, tone = "default" }) {
  const cls =
    tone === "green"
      ? "text-emerald-600 dark:text-emerald-400"
      : tone === "rose"
      ? "text-rose-500 dark:text-rose-400"
      : "text-slate-800 dark:text-white";
  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`mt-1 truncate text-lg font-bold ${cls}`}>{value}</p>
      {sub && <p className="mt-0.5 truncate text-xs text-slate-400 dark:text-slate-500">{sub}</p>}
    </div>
  );
}

function ChartCard({ title, children }) {
  return (
    <div className="card">
      <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">{title}</h3>
      {children}
    </div>
  );
}

function SupplierList({ title, tone, list, fmt }) {
  return (
    <div>
      <p className={`mb-2 text-xs font-semibold uppercase tracking-wide ${tone === "green" ? "text-emerald-600 dark:text-emerald-400" : "text-rose-500 dark:text-rose-400"}`}>{title}</p>
      {list.length === 0 ? (
        <p className="text-xs text-slate-400">No data</p>
      ) : (
        <ul className="space-y-2">
          {list.map((s) => (
            <li key={s.farmer_id} className="text-sm">
              <p className="font-medium text-slate-700 dark:text-slate-200">{s.name}</p>
              <p className="text-xs text-slate-400 dark:text-slate-500">{s.liters} L · {fmt(s.amount)}</p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
