import { useCallback, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { api } from "../api";
import Modal from "../components/Modal";
import { useToast } from "../components/Toast";
import { fmtDate } from "../utils";
import { Field, PageHeader, Spinner, EmptyState } from "../ui";

const empty = { name: "", mobile: "", village: "", address: "", notes: "", advance: "" };

export default function Farmers() {
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const toast = useToast();

  const [farmers, setFarmers] = useState([]);
  const [search, setSearch] = useState("");
  const [showInactive, setShowInactive] = useState(false);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null); // {mode:'add'|'edit', farmer?}
  const [deleting, setDeleting] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      const q = new URLSearchParams();
      if (search) q.set("search", search);
      if (!showInactive) q.set("active", "true");
      const data = await api.get(`/farmers?${q.toString()}`);
      setFarmers(data);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setLoading(false);
    }
  }, [search, showInactive, toast]);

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

  async function save(payload) {
    setSaving(true);
    try {
      if (modal.mode === "add") {
        await api.post("/farmers", payload);
        toast.success("Farmer added");
      } else {
        await api.put(`/farmers/${modal.farmer.id}`, payload);
        toast.success("Farmer updated");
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
      await api.delete(`/farmers/${deleting.id}`);
      toast.success("Farmer deleted");
      setDeleting(null);
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function toggleActive(f) {
    try {
      await api.put(`/farmers/${f.id}`, { is_active: !f.is_active });
      load();
    } catch (e) {
      toast.error(e.message);
    }
  }

  return (
    <div>
      <PageHeader
        title="Farmers"
        subtitle={`${farmers.length} farmers`}
        actions={
          <button className="btn-primary" onClick={() => setModal({ mode: "add" })}>
            + Add Farmer
          </button>
        }
      />

      <div className="mb-4 flex flex-col gap-3 sm:flex-row">
        <input
          className="input max-w-xs"
          placeholder="Search name, mobile, village…"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setLoading(true);
          }}
        />
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-300"
            checked={showInactive}
            onChange={(e) => {
              setShowInactive(e.target.checked);
              setLoading(true);
            }}
          />
          Show deleted farmers
        </label>
      </div>

      {loading ? (
        <Spinner />
      ) : farmers.length === 0 ? (
        <EmptyState message="No farmers found. Add your first farmer to get started." />
      ) : (
        <div className="card overflow-hidden p-0">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left">
              <thead className="border-b border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-800/70">
                <tr>
                  <th className="th">ID</th>
                  <th className="th">Name</th>
                  <th className="th">Mobile</th>
                  <th className="th">Village</th>
                  <th className="th text-right">Advance</th>
                  <th className="th">Added</th>
                  <th className="th">Status</th>
                  <th className="th text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-700">
                {farmers.map((f) => (
                  <tr key={f.id} className="cursor-pointer transition hover:bg-brand-50/60 dark:hover:bg-slate-700/40" onClick={() => navigate(`/farmers/${f.id}`)}>
                    <td className="td font-mono text-xs">#{f.id}</td>
                    <td className="td font-semibold">{f.name}</td>
                    <td className="td">{f.mobile}</td>
                    <td className="td">{f.village || "—"}</td>
                    <td className="td text-right font-semibold text-slate-700 dark:text-slate-200">{f.advance ? `₹${Number(f.advance).toLocaleString("en-IN")}` : "—"}</td>
                    <td className="td text-xs">{fmtDate(f.date_added)}</td>
                    <td className="td">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleActive(f);
                        }}
                        className={`badge cursor-pointer ${
                          f.is_active
                            ? "bg-leaf-100 text-leaf-700 dark:bg-leaf-900 dark:text-leaf-300"
                            : "bg-slate-200 text-slate-500 dark:bg-slate-700 dark:text-slate-400"
                        }`}
                      >
                        {f.is_active ? "Active" : "Inactive"}
                      </button>
                    </td>
                    <td className="td">
                      <div className="flex justify-end gap-1">
                        <button
                          className="btn-secondary !px-2 !py-1 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            setModal({ mode: "edit", farmer: f });
                          }}
                        >
                          Edit
                        </button>
                        <button
                          className="btn-danger !px-2 !py-1 text-xs"
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleting(f);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {modal && (
        <FarmerModal
          farmer={modal.farmer}
          saving={saving}
          onClose={() => setModal(null)}
          onSave={(payload) => save(payload)}
        />
      )}

      {deleting && (
        <Modal
          title="Delete farmer?"
          onClose={() => setDeleting(null)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setDeleting(null)}>
                Cancel
              </button>
              <button className="btn-danger" onClick={confirmDelete}>
                Delete
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            <b>{deleting.name}</b> will be removed from your list. Their collection and payment history is kept
            for reports and ledgers. Tick "Show deleted farmers" to bring them back if you ever need to.
          </p>
        </Modal>
      )}
    </div>
  );
}

function FarmerModal({ farmer, saving, onClose, onSave }) {
  const [form, setForm] = useState(farmer ? { ...farmer } : { ...empty });

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  return (
    <Modal
      title={farmer ? "Edit Farmer" : "Add Farmer"}
      onClose={onClose}
      footer={
        <>
          <button className="btn-secondary" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn-primary"
            disabled={saving || !form.name.trim() || !form.mobile.trim()}
            onClick={() => onSave({ name: form.name.trim(), mobile: form.mobile.trim(), village: form.village.trim(), address: form.address.trim(), notes: form.notes.trim(), advance: Number(form.advance) || 0 })}
          >
            {saving ? "Saving…" : farmer ? "Save Changes" : "Add Farmer"}
          </button>
        </>
      }
    >
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (form.name.trim() && form.mobile.trim()) onSave({ name: form.name.trim(), mobile: form.mobile.trim(), village: form.village.trim(), address: form.address.trim(), notes: form.notes.trim(), advance: Number(form.advance) || 0 });
        }}
        className="grid grid-cols-1 gap-4 sm:grid-cols-2"
      >
        <Field label="Name *">
          <input className="input" value={form.name} onChange={set("name")} autoFocus />
        </Field>
        <Field label="Mobile Number *">
          <input className="input" value={form.mobile} onChange={set("mobile")} />
        </Field>
        <Field label="Advance Amount (₹)">
          <input className="input" type="number" min="0" step="0.01" placeholder="e.g. 5000" value={form.advance} onChange={set("advance")} />
        </Field>
        <Field label="Village">
          <input className="input" value={form.village} onChange={set("village")} />
        </Field>
        <Field label="Address">
          <input className="input" value={form.address} onChange={set("address")} />
        </Field>
        <Field label="Notes" className="sm:col-span-2">
          <textarea className="input" rows={2} value={form.notes} onChange={set("notes")} />
        </Field>
      </form>
    </Modal>
  );
}
