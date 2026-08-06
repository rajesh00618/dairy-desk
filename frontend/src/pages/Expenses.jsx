import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import Modal from "../components/Modal";
import { useToast } from "../components/Toast";
import { useApp } from "../AppContext";
import { fmtDate, fmtMoney, todayISO, monthStartISO, categoryColor, titleCase } from "../utils";
import { Field, PageHeader, Spinner, EmptyState } from "../ui";

const CATEGORIES = ["transport", "diesel", "electricity", "staff_salary", "maintenance", "miscellaneous"];

export default function Expenses() {
  const toast = useToast();
  const { currency } = useApp();
  const [params, setParams] = useSearchParams();

  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({ category: "", from: monthStartISO(), to: todayISO() });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (filters.category) q.set("category", filters.category);
      if (filters.from) q.set("date_from", filters.from);
      if (filters.to) q.set("date_to", filters.to);
      const data = await api.get(`/expenses?${q.toString()}`);
      setRows(data.items);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    if (params.get("new") === "1") {
      setModal({ mode: "add" });
      params.delete("new");
      setParams(params, { replace: true });
    }
  }, [params, setParams]);

  const total = useMemo(() => rows.reduce((s, r) => s + Number(r.amount), 0), [rows]);

  async function save(payload) {
    setSaving(true);
    try {
      if (modal.mode === "add") {
        await api.post("/expenses", payload);
        toast.success("Expense added");
      } else {
        await api.put(`/expenses/${modal.expense.id}`, payload);
        toast.success("Expense updated");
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
      await api.delete(`/expenses/${deleting.id}`);
      toast.success("Expense deleted");
      setDeleting(null);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Expenses"
        subtitle="Track all business expenses"
        actions={
          <button className="btn-primary" onClick={() => setModal({ mode: "add" })}>
            + Add Expense
          </button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Category">
          <select className="input" value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}>
            <option value="">All categories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{titleCase(c)}</option>
            ))}
          </select>
        </Field>
        <Field label="From">
          <input type="date" className="input" value={filters.from} onChange={(e) => setFilters((f) => ({ ...f, from: e.target.value }))} />
        </Field>
        <Field label="To">
          <input type="date" className="input" value={filters.to} onChange={(e) => setFilters((f) => ({ ...f, to: e.target.value }))} />
        </Field>
        <div className="flex items-end pb-1">
          <button className="btn-secondary" onClick={() => setFilters({ category: "", from: monthStartISO(), to: todayISO() })}>
            Reset
          </button>
        </div>
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState message="No expenses in this range." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
                <tr>
                  <th className="th">Date</th>
                  <th className="th">Category</th>
                  <th className="th">Description</th>
                  <th className="th text-right">Amount</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {rows.map((e) => (
                  <tr key={e.id} className="transition hover:bg-brand-50/60 dark:hover:bg-slate-700/40">
                    <td className="td text-xs">{fmtDate(e.date)}</td>
                    <td className="td"><span className={`badge ${categoryColor(e.category)}`}>{titleCase(e.category)}</span></td>
                    <td className="td text-sm">{e.description || "—"}</td>
                    <td className="td text-right font-semibold text-rose-500 dark:text-rose-400">−{fmtMoney(e.amount, currency)}</td>
                    <td className="td">
                      <div className="flex justify-end gap-1">
                        <button className="btn-secondary !px-2 !py-1 text-xs" onClick={() => setModal({ mode: "edit", expense: e })}>Edit</button>
                        <button className="btn-danger !px-2 !py-1 text-xs" onClick={() => setDeleting(e)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold dark:border-slate-600 dark:bg-slate-800/70">
                  <td className="td" colSpan={3}>Total expenses ({rows.length})</td>
                  <td className="td text-right font-bold text-rose-500">{fmtMoney(total, currency)}</td>
                  <td className="td" />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <ExpenseModal
          expense={modal.expense}
          saving={saving}
          onClose={() => setModal(null)}
          onSave={save}
        />
      )}

      {deleting && (
        <Modal
          title="Delete expense?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setDeleting(null)}>Cancel</button>
              <button className="btn-danger" onClick={confirmDelete}>Delete</button>
            </>
          }
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete the {fmtMoney(deleting.amount, currency)} expense “{deleting.description || titleCase(deleting.category)}”? This will affect profit calculations.
          </p>
        </Modal>
      )}
    </div>
  );
}

function ExpenseModal({ expense, saving, onClose, onSave }) {
  const [form, setForm] = useState(
    expense
      ? { date: expense.date, category: expense.category, description: expense.description || "", amount: String(expense.amount) }
      : { date: todayISO(), category: "transport", description: "", amount: "" }
  );
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <Modal
      title={expense ? "Edit Expense" : "Add Expense"}
      onClose={onClose}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={saving || !form.amount || Number(form.amount) <= 0}
            onClick={() => onSave({ date: form.date, category: form.category, description: form.description.trim(), amount: Number(form.amount) })}
          >
            {saving ? "Saving…" : expense ? "Save Changes" : "Add Expense"}
          </button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (form.amount && Number(form.amount) > 0) onSave({ date: form.date, category: form.category, description: form.description.trim(), amount: Number(form.amount) });
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Field label="Date *">
          <input type="date" className="input" value={form.date} onChange={set("date")} />
        </Field>
        <Field label="Category *">
          <select className="input" value={form.category} onChange={set("category")}>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>{titleCase(c)}</option>
            ))}
          </select>
        </Field>
        <Field label="Description" className="sm:col-span-2">
          <input className="input" value={form.description} onChange={set("description")} placeholder="e.g. tanker fuel, pump repair" />
        </Field>
        <Field label="Amount *" className="sm:col-span-2">
          <input type="number" step="0.01" min="0" className="input" value={form.amount} onChange={set("amount")} placeholder="0.00" />
        </Field>
      </form>
    </Modal>
  );
}
