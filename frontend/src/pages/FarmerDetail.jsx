import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { api } from "../api";
import { useApp } from "../AppContext";
import { fmtDate, fmtLiters, fmtMoney } from "../utils";
import { Spinner, EmptyState } from "../ui";

export default function FarmerDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currency } = useApp();
  const [ledger, setLedger] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    api
      .get(`/farmers/${id}/ledger`)
      .then(setLedger)
      .catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="card text-sm text-rose-600">{error}</div>;
  if (!ledger) return <Spinner />;

  const pending = ledger.pending_balance;

  return (
    <div>
      <Link to="/farmers" className="mb-3 inline-block text-sm font-semibold text-brand-600 hover:text-brand-700">
        ← Back to farmers
      </Link>

      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">{ledger.farmer_name}</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">Farmer ledger &amp; passbook</p>
        </div>
        <button
          className="btn-green"
          onClick={() => navigate(`/payments?new=1&farmer=${id}`)}
        >
          Record Payment
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <SummaryCard label="Total Milk Supplied" value={fmtLiters(ledger.total_supplied_liters)} />
        <SummaryCard label="Total Earnings" value={fmtMoney(ledger.total_earnings, currency)} tone="green" />
        <SummaryCard label="Payments Received" value={fmtMoney(ledger.total_paid, currency)} />
        <SummaryCard
          label="Pending Balance"
          value={fmtMoney(pending, currency)}
          tone={pending > 0 ? "rose" : pending < 0 ? "green" : "default"}
        />
      </div>

      <div className="mt-6">
        <h2 className="mb-2 text-sm font-bold uppercase tracking-wide text-slate-400">Transaction History</h2>
        {ledger.history.length === 0 ? (
          <div className="card"><EmptyState message="No transactions yet." /></div>
        ) : (
          <div className="card overflow-hidden p-0">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[640px] text-left">
                <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
                  <tr>
                    <th className="th">Date</th>
                    <th className="th">Type</th>
                    <th className="th">Description</th>
                    <th className="th">Detail</th>
                    <th className="th text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                  {ledger.history.map((h) => (
                    <tr key={`${h.type}-${h.id}`}>
                      <td className="td text-xs">{fmtDate(h.date)}</td>
                      <td className="td">
                        {h.type === "collection" ? (
                          <span className={`badge ${h.description.startsWith("Morning") ? "bg-amber-100 text-amber-700 dark:bg-amber-900 dark:text-amber-300" : "bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-300"}`}>
                            {h.description.split(" · ")[0]}
                          </span>
                        ) : (
                          <span className="badge bg-leaf-100 text-leaf-700 dark:bg-leaf-900 dark:text-leaf-300">Payment</span>
                        )}
                      </td>
                      <td className="td">
                        <span className="font-medium">{h.type === "collection" ? "Milk collection" : h.description}</span>
                      </td>
                      <td className="td text-xs text-slate-500 dark:text-slate-400">{h.detail}</td>
                      <td className={`td text-right font-semibold ${h.type === "payment" ? "text-leaf-600 dark:text-leaf-400" : "text-slate-800 dark:text-slate-100"}`}>
                        {h.type === "payment" ? "+" : ""}
                        {fmtMoney(h.amount, currency)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function SummaryCard({ label, value, tone = "default" }) {
  const color =
    tone === "green"
      ? "text-leaf-600 dark:text-leaf-400"
      : tone === "rose"
      ? "text-rose-500 dark:text-rose-400"
      : "text-slate-800 dark:text-white";
  return (
    <div className="card">
      <p className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
      <p className={`mt-1 text-lg font-bold ${color}`}>{value}</p>
    </div>
  );
}
