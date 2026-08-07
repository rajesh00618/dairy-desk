import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import Modal from "../components/Modal";
import { useToast } from "../components/Toast";
import { useApp } from "../AppContext";
import { fmtDate, fmtMoney, todayISO, modeColor, titleCase } from "../utils";
import { Field, PageHeader, Spinner, EmptyState } from "../ui";

export default function Payments() {
  const toast = useToast();
  const { currency } = useApp();
  const [params, setParams] = useSearchParams();

  const [farmers, setFarmers] = useState([]);
  const [rows, setRows] = useState([]);
  const [farmerFilter, setFarmerFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // {mode, payment?}
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadFarmers = useCallback(async () => {
    setFarmers(await api.get("/farmers"));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = farmerFilter ? `?farmer_id=${farmerFilter}` : "";
      setRows(await api.get(`/payments${q}`));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [farmerFilter, toast]);

  useEffect(() => {
    loadFarmers();
  }, [loadFarmers]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (params.get("new") === "1") {
      setModal({ mode: "add", farmerId: params.get("farmer") || "" });
      params.delete("new");
      params.delete("farmer");
      setParams(params, { replace: true });
    }
  }, [params, setParams]);

  const total = useMemo(() => rows.reduce((s, r) => s + Number(r.amount), 0), [rows]);

  async function save(payload) {
    setSaving(true);
    try {
      if (modal.mode === "add") {
        await api.post("/payments", payload);
        toast.success("Payment recorded");
      } else {
        await api.put(`/payments/${modal.payment.id}`, payload);
        toast.success("Payment updated");
      }
      setModal(null);
      load();
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function confirmDelete() {
    try {
      await api.delete(`/payments/${deleting.id}`);
      toast.success("Payment deleted — balance recalculated");
      setDeleting(null);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Payments"
        subtitle="Record payments made to farmers"
        actions={
          <button className="btn-primary" onClick={() => setModal({ mode: "add" })}>
            + Record Payment
          </button>
        }
      />

      <div className="mb-4">
        <Field label="Farmer">
          <select className="input max-w-xs" value={farmerFilter} onChange={(e) => setFarmerFilter(e.target.value)}>
            <option value="">All farmers</option>
            {farmers.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </Field>
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState message="No payments recorded yet." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
                <tr>
                  <th className="th">Date</th>
                  <th className="th">Farmer</th>
                  <th className="th">Mode</th>
                  <th className="th">Notes</th>
                  <th className="th text-right">Amount</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {rows.map((p) => (
                  <tr key={p.id} className="transition hover:bg-brand-50/60 dark:hover:bg-slate-700/40">
                    <td className="td text-xs">{fmtDate(p.date)}</td>
                    <td className="td font-medium">{p.farmer_name}</td>
                    <td className="td"><span className={`badge ${modeColor(p.mode)}`}>{titleCase(p.mode)}</span></td>
                    <td className="td text-xs text-slate-500 dark:text-slate-400">{p.notes || "—"}</td>
                    <td className="td text-right font-semibold text-leaf-600 dark:text-leaf-400">{fmtMoney(p.amount, currency)}</td>
                    <td className="td">
                      <div className="flex justify-end gap-1">
                        <button className="btn-secondary !px-2 !py-1 text-xs" onClick={() => setModal({ mode: "edit", payment: p })}>Edit</button>
                        <button className="btn-danger !px-2 !py-1 text-xs" onClick={() => setDeleting(p)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold dark:border-slate-600 dark:bg-slate-800/70">
                  <td className="td" colSpan={4}>Total paid</td>
                  <td className="td text-right font-bold text-leaf-600 dark:text-leaf-400">{fmtMoney(total, currency)}</td>
                  <td className="td" />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <PaymentModal
          payment={modal.payment}
          farmerId={modal.farmerId}
          farmers={farmers}
          saving={saving}
          onClose={() => setModal(null)}
          onSave={save}
        />
      )}

      {deleting && (
        <Modal
          title="Delete payment?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setDeleting(null)}>Cancel</button>
              <button className="btn-danger" onClick={confirmDelete}>Delete</button>
            </>
          }
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete the {fmtMoney(deleting.amount, currency)} payment to <b>{deleting.farmer_name}</b> from {fmtDate(deleting.date)}? The farmer's pending balance will increase by this amount.
          </p>
        </Modal>
      )}
    </div>
  );
}

function PaymentModal({ payment, farmerId, farmers, saving, onClose, onSave }) {
  const { currency } = useApp();
  const [form, setForm] = useState(
    payment
      ? { farmer_id: String(payment.farmer_id), date: payment.date, amount: String(payment.amount), mode: payment.mode, notes: payment.notes || "" }
      : { farmer_id: farmerId || "", date: todayISO(), amount: "", mode: "cash", notes: "" }
  );
  const [pending, setPending] = useState(null);
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  useEffect(() => {
    if (!form.farmer_id) {
      setPending(null);
      return;
    }
    api
      .get(`/farmers/${form.farmer_id}/ledger`)
      .then((l) =>
        setPending({
          balance: l.balance,
          pending: l.pending_balance,
          advance: l.advance_remaining,
        })
      )
      .catch(() => setPending(null));
  }, [form.farmer_id]);

  return (
    <Modal
      title={payment ? "Edit Payment" : "Record Payment"}
      onClose={onClose}
      footer={
        <>
          {pending !== null && (
            <div
              className={`mr-auto self-center rounded-lg px-3 py-1.5 text-sm font-semibold ${
                pending.balance > 0.001
                  ? "bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-brand-300"
                  : pending.pending > 0.001
                  ? "bg-rose-50 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300"
                  : "bg-leaf-50 text-leaf-700 dark:bg-leaf-900/40 dark:text-leaf-300"
              }`}
            >
              {pending.balance > 0.001
                ? `Advance remaining: ${fmtMoney(pending.advance, currency)}`
                : pending.pending > 0.001
                ? `Pending to pay: ${fmtMoney(pending.pending, currency)}`
                : "Fully settled"}
            </div>
          )}
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={saving || !form.farmer_id || !form.amount || Number(form.amount) <= 0}
            onClick={() => onSave({ farmer_id: Number(form.farmer_id), date: form.date, amount: Number(form.amount), mode: form.mode, notes: form.notes.trim() })}
          >
            {saving ? "Saving…" : payment ? "Save Changes" : "Record Payment"}
          </button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (form.farmer_id && form.amount && Number(form.amount) > 0) onSave({ farmer_id: Number(form.farmer_id), date: form.date, amount: Number(form.amount), mode: form.mode, notes: form.notes.trim() });
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Field label="Farmer *" className="sm:col-span-2">
          <select className="input" value={form.farmer_id} onChange={set("farmer_id")} disabled={!!payment}>
            <option value="">Select farmer…</option>
            {farmers.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Date">
          <input type="date" className="input" value={form.date} onChange={set("date")} />
        </Field>
        <Field label="Amount *">
          <input type="number" step="0.01" min="0" className="input" value={form.amount} onChange={set("amount")} placeholder="0.00" />
        </Field>
        <Field label="Mode">
          <select className="input" value={form.mode} onChange={set("mode")}>
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="bank_transfer">Bank Transfer</option>
          </select>
        </Field>
        <Field label="Notes">
          <input className="input" value={form.notes} onChange={set("notes")} placeholder="Optional note" />
        </Field>
      </form>
    </Modal>
  );
}
