import { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { api } from "../api";
import Modal from "../components/Modal";
import { useToast } from "../components/Toast";
import { useApp } from "../AppContext";
import { fmtDate, fmtMoney, fmtLiters, todayISO, sessionColor, milkTypeColor } from "../utils";
import { Field, PageHeader, Spinner, EmptyState } from "../ui";

export default function Collections() {
  const toast = useToast();
  const { currency } = useApp();
  const [params, setParams] = useSearchParams();

  const [farmers, setFarmers] = useState([]);
  const [rows, setRows] = useState([]);
  const [filters, setFilters] = useState({ date: "", farmer: "", session: "", milkType: "" });
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // {mode, collection?}
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const loadFarmers = useCallback(async () => {
    const data = await api.get("/farmers?active=true");
    setFarmers(data);
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const q = new URLSearchParams();
      if (filters.date) q.set("date", filters.date);
      if (filters.farmer) q.set("farmer_id", filters.farmer);
      if (filters.session) q.set("session", filters.session);
      if (filters.milkType) q.set("milk_type", filters.milkType);
      setRows(await api.get(`/collections?${q.toString()}`));
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    loadFarmers();
  }, [loadFarmers]);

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

  const totals = useMemo(() => {
    const liters = rows.reduce((s, r) => s + Number(r.quantity), 0);
    const amount = rows.reduce((s, r) => s + Number(r.total_amount), 0);
    return { liters, amount };
  }, [rows]);

  async function save(payload) {
    setSaving(true);
    try {
      if (modal.mode === "add") {
        await api.post("/collections", payload);
        toast.success("Collection recorded");
      } else {
        await api.put(`/collections/${modal.collection.id}`, payload);
        toast.success("Collection updated");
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
      await api.delete(`/collections/${deleting.id}`);
      toast.success("Entry deleted");
      setDeleting(null);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Milk Collection"
        subtitle="Record and manage daily milk entries"
        actions={
          <button className="btn-primary" onClick={() => setModal({ mode: "add" })}>
            + Add Collection
          </button>
        }
      />

      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Field label="Date">
          <input type="date" className="input" value={filters.date} onChange={(e) => setFilters((f) => ({ ...f, date: e.target.value }))} />
        </Field>
        <Field label="Farmer">
          <select className="input" value={filters.farmer} onChange={(e) => setFilters((f) => ({ ...f, farmer: e.target.value }))}>
            <option value="">All farmers</option>
            {farmers.map((f) => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
        </Field>
        <Field label="Session">
          <select className="input" value={filters.session} onChange={(e) => setFilters((f) => ({ ...f, session: e.target.value }))}>
            <option value="">All</option>
            <option value="morning">Morning</option>
            <option value="evening">Evening</option>
          </select>
        </Field>
        <Field label="Milk Type">
          <select className="input" value={filters.milkType} onChange={(e) => setFilters((f) => ({ ...f, milkType: e.target.value }))}>
            <option value="">All</option>
            <option value="cow">Cow</option>
            <option value="buffalo">Buffalo</option>
          </select>
        </Field>
      </div>

      {loading ? (
        <Spinner />
      ) : rows.length === 0 ? (
        <EmptyState message="No collection entries match. Use “Add Collection” to record milk." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[720px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
                <tr>
                  <th className="th">Date</th>
                  <th className="th">Farmer</th>
                  <th className="th">Session</th>
                  <th className="th">Type</th>
                  <th className="th text-right">Qty (L)</th>
                  <th className="th text-right">Fat %</th>
                  <th className="th text-right">SNF %</th>
                  <th className="th text-right">Rate</th>
                  <th className="th text-right">Amount</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {rows.map((r) => (
                  <tr key={r.id} className="transition hover:bg-brand-50/60 dark:hover:bg-slate-700/40">
                    <td className="td text-xs">{fmtDate(r.date)}</td>
                    <td className="td font-medium">{r.farmer_name}</td>
                    <td className="td"><span className={`badge ${sessionColor(r.session)}`}>{r.session}</span></td>
                    <td className="td"><span className={`badge ${milkTypeColor(r.milk_type)}`}>{r.milk_type}</span></td>
                    <td className="td text-right">{fmtLiters(r.quantity)}</td>
                    <td className="td text-right">{r.fat}</td>
                    <td className="td text-right">{r.snf}</td>
                    <td className="td text-right">{currency}{r.rate}</td>
                    <td className="td text-right font-semibold text-emerald-600 dark:text-emerald-400">{fmtMoney(r.total_amount, currency)}</td>
                    <td className="td">
                      <div className="flex justify-end gap-1">
                        <button className="btn-secondary !px-2 !py-1 text-xs" onClick={() => setModal({ mode: "edit", collection: r })}>Edit</button>
                        <button className="btn-danger !px-2 !py-1 text-xs" onClick={() => setDeleting(r)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr className="border-t-2 border-slate-200 bg-slate-50 font-semibold dark:border-slate-600 dark:bg-slate-800/70">
                  <td className="td" colSpan={4}>Total ({rows.length} entries)</td>
                  <td className="td text-right">{fmtLiters(totals.liters)}</td>
                  <td className="td" colSpan={3} />
                  <td className="td text-right font-bold text-emerald-600 dark:text-emerald-400">{fmtMoney(totals.amount, currency)}</td>
                  <td className="td" />
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <CollectionModal
          collection={modal.collection}
          farmers={farmers}
          saving={saving}
          onClose={() => setModal(null)}
          onSave={save}
        />
      )}

      {deleting && (
        <Modal
          title="Delete collection entry?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setDeleting(null)}>Cancel</button>
              <button className="btn-danger" onClick={confirmDelete}>Delete</button>
            </>
          }
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Delete <b>{deleting.farmer_name}</b>'s {deleting.session} entry of {fmtLiters(deleting.quantity)} on {fmtDate(deleting.date)}?
            The farmer's ledger balance will update automatically.
          </p>
        </Modal>
      )}
    </div>
  );
}

function CollectionModal({ collection, farmers, saving, onClose, onSave }) {
  const { rates, currency } = useApp();
  const [form, setForm] = useState(
    collection
      ? { date: collection.date, farmer_id: String(collection.farmer_id), session: collection.session, milk_type: collection.milk_type, quantity: String(collection.quantity), fat: String(collection.fat), snf: String(collection.snf), notes: collection.notes || "" }
      : { date: todayISO(), farmer_id: "", session: "morning", milk_type: "cow", quantity: "", fat: "0", snf: "0", notes: "" }
  );

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const preview = useMemo(() => {
    const rateCfg = rates?.[form.milk_type];
    if (!rateCfg) return null;
    let rate = Number(rateCfg.base_rate) || 0;
    if (rateCfg.use_fat_pricing) rate += Number(form.fat || 0) * Number(rateCfg.fat_incentive || 0);
    if (rateCfg.use_snf_pricing) rate += Number(form.snf || 0) * Number(rateCfg.snf_incentive || 0);
    const qty = Number(form.quantity) || 0;
    return { rate: rate.toFixed(2), total: (rate * qty).toFixed(2) };
  }, [rates, form.milk_type, form.fat, form.snf, form.quantity]);

  return (
    <Modal
      title={collection ? "Edit Collection" : "Record Milk Collection"}
      onClose={onClose}
      wide
      footer={
        <>
          {preview && (
            <div className="mr-auto self-center rounded-lg bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
              Rate {currency}{preview.rate}/L · Total {currency}{preview.total}
            </div>
          )}
          <button className="btn-secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn-primary"
            disabled={saving || !form.farmer_id || !form.quantity || Number(form.quantity) <= 0}
            onClick={() => onSave({ ...form, farmer_id: Number(form.farmer_id), quantity: Number(form.quantity), fat: Number(form.fat || 0), snf: Number(form.snf || 0), notes: form.notes.trim() })}
          >
            {saving ? "Saving…" : collection ? "Save Changes" : "Record Entry"}
          </button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (form.farmer_id && form.quantity && Number(form.quantity) > 0) onSave({ ...form, farmer_id: Number(form.farmer_id), quantity: Number(form.quantity), fat: Number(form.fat || 0), snf: Number(form.snf || 0), notes: form.notes.trim() });
        }}
        className="grid grid-cols-2 gap-4 sm:grid-cols-3"
      >
        <Field label="Date *">
          <input type="date" className="input" value={form.date} onChange={set("date")} required />
        </Field>
        <Field label="Session *">
          <select className="input" value={form.session} onChange={set("session")}>
            <option value="morning">Morning</option>
            <option value="evening">Evening</option>
          </select>
        </Field>
        <Field label="Milk Type *">
          <select className="input" value={form.milk_type} onChange={set("milk_type")}>
            <option value="cow">Cow</option>
            <option value="buffalo">Buffalo</option>
          </select>
        </Field>
        <Field label="Farmer *" className="col-span-2 sm:col-span-3">
          <select className="input" value={form.farmer_id} onChange={set("farmer_id")}>
            <option value="">Select farmer…</option>
            {farmers.map((f) => (
              <option key={f.id} value={f.id}>{f.name} {f.village ? `(${f.village})` : ""}</option>
            ))}
          </select>
        </Field>
        <Field label="Quantity (Liters) *">
          <input type="number" step="0.01" min="0" className="input" value={form.quantity} onChange={set("quantity")} placeholder="0.00" />
        </Field>
        <Field label="Fat %">
          <input type="number" step="0.01" className="input" value={form.fat} onChange={set("fat")} />
        </Field>
        <Field label="SNF %">
          <input type="number" step="0.01" className="input" value={form.snf} onChange={set("snf")} />
        </Field>
        <Field label="Notes" className="col-span-2 sm:col-span-3">
          <input className="input" value={form.notes} onChange={set("notes")} placeholder="Optional note" />
        </Field>
      </form>
    </Modal>
  );
}
