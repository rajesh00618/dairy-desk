import { useCallback, useEffect, useState } from "react";
import { api } from "../api";
import { useApp } from "../AppContext";
import { useToast } from "../components/Toast";
import { exportCSV, exportExcel, exportPDF } from "../export";
import { fmtDate, fmtLiters, fmtMoney, todayISO, monthAgoISO, titleCase, milkTypeColor } from "../utils";
import { Field, PageHeader, Spinner, EmptyState } from "../ui";

const TYPES = [
  { value: "collections", label: "Collection Report" },
  { value: "payments", label: "Payment Report" },
  { value: "expenses", label: "Expense Report" },
  { value: "farmer", label: "Farmer Report" },
  { value: "profit", label: "Profit Report" },
];

export default function Reports() {
  const toast = useToast();
  const { currency, dairyName } = useApp();

  const [type, setType] = useState("collections");
  const [from, setFrom] = useState(monthAgoISO());
  const [to, setTo] = useState(todayISO());
  const [farmerId, setFarmerId] = useState("");
  const [farmers, setFarmers] = useState([]);
  const [groupBy, setGroupBy] = useState("day");
  const [category, setCategory] = useState("");
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get("/farmers").then(setFarmers).catch(() => {});
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let res;
      if (type === "collections") {
        res = await api.get(`/reports/collections?from=${from}&to=${to}${farmerId ? `&farmer_id=${farmerId}` : ""}`);
      } else if (type === "payments") {
        res = await api.get(`/reports/payments?from=${from}&to=${to}${farmerId ? `&farmer_id=${farmerId}` : ""}`);
      } else if (type === "expenses") {
        res = await api.get(`/reports/expenses?from=${from}&to=${to}&category=${category}`);
      } else if (type === "farmer") {
        if (!farmerId) throw new Error("Select a farmer for the Farmer Report");
        res = await api.get(`/reports/farmer/${farmerId}?from=${from}&to=${to}`);
      } else {
        res = await api.get(`/reports/profit?from=${from}&to=${to}&group_by=${groupBy}`);
      }
      setData(res);
    } catch (e) {
      setError(e.message);
      setData(null);
    } finally {
      setLoading(false);
    }
  }, [type, from, to, farmerId, category, groupBy]);

  useEffect(() => {
    load();
  }, [load]);

  const rangeLabel = `${fmtDate(from)} — ${fmtDate(to)}`;
  const stamp = new Date().toISOString().slice(0, 10);

  function buildRows() {
    if (!data) return { header: [], rows: [], title: "", footer: "" };
    switch (type) {
      case "collections":
        return {
          header: ["Date", "Farmer", "Session", "Milk Type", "Qty (L)", "Fat %", "SNF %", "Rate", "Amount"],
          rows: data.items.map((r) => [fmtDate(r.date), r.farmer_name, titleCase(r.session), titleCase(r.milk_type), r.quantity, r.fat, r.snf, `${currency}${r.rate}`, `${currency}${r.total_amount}`]),
          title: `Collection Report`,
          footer: `${data.items.length} entries · ${fmtLiters(data.total_liters)} · ${fmtMoney(data.total_amount, currency)}`,
        };
      case "payments":
        return {
          header: ["Date", "Farmer", "Mode", "Notes", "Amount"],
          rows: data.items.map((r) => [fmtDate(r.date), r.farmer_name, titleCase(r.mode), r.notes || "", `${currency}${r.amount}`]),
          title: "Payment Report",
          footer: `${data.items.length} payments · ${fmtMoney(data.total_amount, currency)}`,
        };
      case "expenses":
        return {
          header: ["Date", "Category", "Description", "Amount"],
          rows: data.items.map((r) => [fmtDate(r.date), titleCase(r.category), r.description || "", `${currency}${r.amount}`]),
          title: "Expense Report",
          footer: `${data.items.length} expenses · ${fmtMoney(data.total_amount, currency)}`,
        };
      case "farmer": {
        const s = data.summary;
        const farmerName = data.farmer.name;
        return {
          header: ["Date", "Session", "Milk Type", "Qty (L)", "Fat %", "SNF %", "Rate", "Amount"],
          rows: [
            ...data.collections.map((r) => [fmtDate(r.date), titleCase(r.session), titleCase(r.milk_type), r.quantity, r.fat, r.snf, `${currency}${r.rate}`, `${currency}${r.total_amount}`]),
          ],
          title: `Farmer Report — ${farmerName}`,
          footer: `Advance ${fmtMoney(s.advance_amount || 0, currency)} · Supplied ${fmtLiters(s.total_liters)} · Earned ${fmtMoney(s.total_earnings, currency)} · Paid later ${fmtMoney(s.total_paid, currency)} · To pay ${fmtMoney(s.pending_balance, currency)}`,
        };
      }
      default:
        return {
          header: ["Period", "Collection Value", "Expenses", "Profit"],
          rows: data.rows.map((r) => [r.period, `${currency}${r.collection_value}`, `${currency}${r.expenses}`, `${currency}${r.profit}`]),
          title: "Profit Report",
          footer: `${fmtMoney(data.totals.collection_value, currency)} income − ${fmtMoney(data.totals.expenses, currency)} expenses = ${fmtMoney(data.totals.profit, currency)} profit`,
        };
    }
  }

  function exportTo(kind) {
    const { header, rows, title, footer } = buildRows();
    const base = `${dairyName.replace(/\s+/g, "-").toLowerCase()}-${type}-${stamp}`;
    const subtitle = `${rangeLabel}${type === "farmer" ? ` · ${data.farmer.name}` : ""}`;
    if (kind === "csv") exportCSV(`${base}.csv`, header, rows);
    else if (kind === "excel")
      exportExcel(`${base}.xlsx`, [{ name: title, header, rows }]);
    else exportPDF(`${base}.pdf`, `${dairyName} — ${title}`, header, rows, { subtitle, footer, orientation: "landscape" });
    toast.success(`${titleCase(kind)} exported`);
  }

  const needsFarmer = type === "farmer" || type === "collections" || type === "payments";

  return (
    <div>
      <PageHeader
        title="Reports"
        subtitle="Generate and export business reports"
        actions={
          data && (
            <>
              <button className="btn-secondary" onClick={() => exportTo("excel")}>Excel</button>
              <button className="btn-secondary" onClick={() => exportTo("pdf")}>PDF</button>
              <button className="btn-secondary" onClick={() => exportTo("csv")}>CSV</button>
            </>
          )
        }
      />

      <div className="card mb-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
          <Field label="Report Type">
            <select className="input" value={type} onChange={(e) => { setType(e.target.value); setData(null); }}>
              {TYPES.map((t) => (
                <option key={t.value} value={t.value}>{t.label}</option>
              ))}
            </select>
          </Field>
          <Field label="From">
            <input type="date" className="input" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field label="To">
            <input type="date" className="input" value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
          {needsFarmer && (
            <Field label="Farmer">
              <select className="input" value={farmerId} onChange={(e) => setFarmerId(e.target.value)}>
                <option value="">All farmers</option>
                {farmers.map((f) => (
                  <option key={f.id} value={f.id}>{f.name}</option>
                ))}
              </select>
            </Field>
          )}
          {type === "profit" && (
            <Field label="Group By">
              <select className="input" value={groupBy} onChange={(e) => setGroupBy(e.target.value)}>
                <option value="day">Day</option>
                <option value="week">Week</option>
                <option value="month">Month</option>
              </select>
            </Field>
          )}
          {type === "expenses" && (
            <Field label="Category">
              <select className="input" value={category} onChange={(e) => setCategory(e.target.value)}>
                <option value="">All categories</option>
                {["transport", "diesel", "electricity", "staff_salary", "maintenance", "miscellaneous"].map((c) => (
                  <option key={c} value={c}>{titleCase(c)}</option>
                ))}
              </select>
            </Field>
          )}
        </div>
        <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">{rangeLabel}</p>
      </div>

      {loading ? (
        <Spinner />
      ) : error ? (
        <div className="card text-sm text-rose-600">{error}</div>
      ) : !data ? (
        <EmptyState message="Select options and generate a report." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            {type === "farmer" ? (
              <FarmerReportTable data={data} currency={currency} />
            ) : (
              <table className="w-full min-w-[640px] text-left">
                <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
                  <tr>
                    {buildRows().header.map((h, i) => (
                      <th key={i} className="th">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {buildRows().rows.map((r, i) => (
                    <tr key={i}>
                      {r.map((cell, j) => (
                        <td key={j} className="td">{cell}</td>
                      ))}
                    </tr>
                  ))}
                  {buildRows().rows.length === 0 && (
                    <tr>
                      <td colSpan={buildRows().header.length} className="px-3 py-10 text-center text-sm text-slate-400">No records in this range.</td>
                    </tr>
                  )}
                </tbody>
                <tfoot>
                  <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold dark:border-slate-600 dark:bg-slate-800/70">
                    <td className="td" colSpan={buildRows().header.length}>{buildRows().footer}</td>
                  </tr>
                </tfoot>
              </table>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function FarmerReportTable({ data, currency }) {
  const s = data.summary;
  const fmt = (n) => fmtMoney(n, currency);
  return (
    <div className="p-4">
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        {[
          { label: "Advance", value: fmt(s.advance_amount || 0) },
          { label: "Supplied", value: fmtLiters(s.total_liters) },
          { label: "Earned", value: fmt(s.total_earnings), cls: "text-leaf-600 dark:text-leaf-400" },
          { label: "Paid Later", value: fmt(s.total_paid) },
        ].map((c) => (
          <div key={c.label} className="rounded-lg bg-slate-50 p-3 dark:bg-slate-700/40">
            <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{c.label}</p>
            <p className={`mt-1 text-lg font-bold ${c.cls || "text-slate-800 dark:text-white"}`}>{c.value}</p>
          </div>
        ))}
      </div>
      <div className={`mb-4 rounded-lg px-3 py-2 text-sm font-semibold ${s.pending_balance > 0 ? "bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300" : "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"}`}>
        {s.pending_balance > 0
          ? `Amount to pay: ${fmt(s.pending_balance)} (advance is fully used)`
          : `Advance remaining: ${fmt(Math.max(0, (s.advance_amount || 0) + s.total_paid - s.total_earnings))} — no payment due yet`}
      </div>
      <table className="w-full text-left">
        <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
          <tr>
            {["Date", "Session", "Milk Type", "Qty (L)", "Fat %", "SNF %", "Rate", "Amount"].map((h) => (
              <th key={h} className="th">{h}</th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
          {data.collections.map((r, i) => (
            <tr key={i}>
              <td className="td text-xs">{fmtDate(r.date)}</td>
              <td className="td">{titleCase(r.session)}</td>
              <td className="td"><span className={`badge ${milkTypeColor(r.milk_type)}`}>{titleCase(r.milk_type)}</span></td>
              <td className="td">{r.quantity}</td>
              <td className="td">{r.fat}</td>
              <td className="td">{r.snf}</td>
              <td className="td">{currency}{r.rate}</td>
              <td className="td font-semibold">{currency}{r.total_amount}</td>
            </tr>
          ))}
          {data.collections.length === 0 && (
            <tr>
              <td colSpan={8} className="px-3 py-10 text-center text-sm text-slate-400">No collections in this range.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
