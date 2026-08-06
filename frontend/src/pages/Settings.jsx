import { useEffect, useState } from "react";
import { api } from "../api";
import { useApp } from "../AppContext";
import Modal from "../components/Modal";
import { useToast } from "../components/Toast";
import { downloadBlob } from "../export";
import { Field, PageHeader, Spinner } from "../ui";

export default function Settings() {
  const toast = useToast();
  const { settings, rates, refreshSettings } = useApp();

  const [info, setInfo] = useState(null);
  const [rateForm, setRateForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [confirmRestore, setConfirmRestore] = useState(false);
  const [restoring, setRestoring] = useState(false);

  useEffect(() => {
    if (settings && rates) {
      setInfo({
        dairy_name: settings.dairy_name,
        owner_name: settings.owner_name,
        address: settings.address || "",
        currency_symbol: settings.currency_symbol,
        language: settings.language,
        theme: settings.theme,
      });
      setRateForm({
        cow: { ...rates.cow },
        buffalo: { ...rates.buffalo },
      });
    }
  }, [settings, rates]);

  if (!settings || !rates || !info || !rateForm) return <Spinner />;

  const setInfoField = (k) => (e) => setInfo((f) => ({ ...f, [k]: e.target.value }));
  const setRate = (type) => (k) => (e) =>
    setRateForm((f) => ({
      ...f,
      [type]: { ...f[type], [k]: k.includes("use_") ? e.target.checked : e.target.value },
    }));

  async function saveInfo() {
    setSaving(true);
    try {
      const updated = await api.put("/settings", {
        dairy_name: info.dairy_name,
        owner_name: info.owner_name,
        address: info.address,
        currency_symbol: info.currency_symbol,
        language: info.language,
        theme: info.theme,
      });
      await refreshSettings();
      setInfo((f) => ({ ...f, theme: updated.theme }));
      toast.success("Settings saved");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function saveRates() {
    setSaving(true);
    try {
      for (const type of ["cow", "buffalo"]) {
        const r = rateForm[type];
        await api.put(`/rates/${type}`, {
          base_rate: Number(r.base_rate),
          fat_incentive: Number(r.fat_incentive || 0),
          snf_incentive: Number(r.snf_incentive || 0),
          use_fat_pricing: !!r.use_fat_pricing,
          use_snf_pricing: !!r.use_snf_pricing,
        });
      }
      await refreshSettings();
      toast.success("Milk rates updated — applies to new entries");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  }

  async function exportBackup() {
    try {
      const blob = await api.blob("/backup/export");
      downloadBlob(blob, `dairydesk-backup-${new Date().toISOString().slice(0, 10)}.json`);
      toast.success("Backup downloaded");
    } catch (e) {
      toast.error(e.message);
    }
  }

  async function doRestore(file) {
    setRestoring(true);
    try {
      const res = await api.upload("/backup/import", file);
      await refreshSettings();
      toast.success(`Backup restored (${res.counts.farmers} farmers, ${res.counts.milk_collections} collections)`);
      setConfirmRestore(false);
    } catch (e) {
      toast.error(e.message);
    } finally {
      setRestoring(false);
    }
  }

  return (
    <div>
      <PageHeader title="Settings" subtitle="Configure your dairy and business preferences" />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <section className="card">
          <h3 className="mb-3 text-sm font-bold uppercase tracking-wide text-slate-400">Dairy Information</h3>
          <div className="space-y-4">
            <Field label="Dairy Name">
              <input className="input" value={info.dairy_name} onChange={setInfoField("dairy_name")} />
            </Field>
            <Field label="Owner Name">
              <input className="input" value={info.owner_name} onChange={setInfoField("owner_name")} />
            </Field>
            <Field label="Address">
              <textarea className="input" rows={2} value={info.address} onChange={setInfoField("address")} />
            </Field>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <Field label="Currency Symbol">
                <input className="input" value={info.currency_symbol} onChange={setInfoField("currency_symbol")} />
              </Field>
              <Field label="Language">
                <input className="input" value={info.language} onChange={setInfoField("language")} />
              </Field>
              <Field label="Theme">
                <select className="input" value={info.theme} onChange={setInfoField("theme")}>
                  <option value="light">Light</option>
                  <option value="dark">Dark</option>
                </select>
              </Field>
            </div>
            <div className="flex justify-end">
              <button className="btn-primary" disabled={saving} onClick={saveInfo}>
                {saving ? "Saving…" : "Save Settings"}
              </button>
            </div>
          </div>
        </section>

        <section className="card">
          <h3 className="mb-1 text-sm font-bold uppercase tracking-wide text-slate-400">Milk Rates</h3>
          <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
            New rates apply to collections entered from now on. Past entries are never recalculated.
          </p>
          <div className="space-y-5">
            <RateBlock
              title="Cow Milk"
              type="cow"
              form={rateForm.cow}
              set={setRate("cow")}
            />
            <RateBlock
              title="Buffalo Milk"
              type="buffalo"
              form={rateForm.buffalo}
              set={setRate("buffalo")}
            />
            <div className="flex justify-end">
              <button className="btn-green" disabled={saving} onClick={saveRates}>
                {saving ? "Saving…" : "Save Milk Rates"}
              </button>
            </div>
          </div>
        </section>
      </div>

      <section className="card mt-4">
        <h3 className="mb-1 text-sm font-bold uppercase tracking-wide text-slate-400">Backup &amp; Restore</h3>
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          Download a complete JSON copy of all your data, or restore from a previous backup. Restoring replaces all current data.
        </p>
        <div className="flex flex-wrap gap-2">
          <button className="btn-primary" onClick={exportBackup}>Download Backup</button>
          <label className="btn-secondary cursor-pointer">
            Restore from Backup
            <input
              type="file"
              accept=".json,application/json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setConfirmRestore(f);
                e.target.value = "";
              }}
            />
          </label>
        </div>
        <p className="mt-3 text-xs text-slate-400 dark:text-slate-500">
          Backups are downloaded as JSON files — keep them somewhere safe (e.g. Google Drive or pen drive).
        </p>
      </section>

      {confirmRestore && (
        <Modal
          title="Restore backup?"
          onClose={() => setConfirmRestore(false)}
          footer={
            <>
              <button className="btn-secondary" onClick={() => setConfirmRestore(false)} disabled={restoring}>
                Cancel
              </button>
              <button className="btn-danger" disabled={restoring} onClick={() => doRestore(confirmRestore)}>
                {restoring ? "Restoring…" : "Replace All Data"}
              </button>
            </>
          }
        >
          <p className="text-sm text-slate-600 dark:text-slate-300">
            Restoring <b>{confirmRestore.name}</b> will <b className="text-rose-600">replace all current data</b> —
            farmers, collections, payments, expenses, rates and settings — with the contents of this backup.
            This cannot be undone.
          </p>
        </Modal>
      )}
    </div>
  );
}

function RateBlock({ title, form, set }) {
  return (
    <div className="rounded-lg border border-slate-100 p-3 dark:border-slate-700">
      <h4 className="mb-2 text-sm font-semibold text-slate-700 dark:text-slate-200">{title}</h4>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Field label="Base Rate (₹/L)">
          <input type="number" step="0.01" min="0" className="input" value={form.base_rate} onChange={set("base_rate")} />
        </Field>
        <Field label="Fat Incentive (₹/point)">
          <input type="number" step="0.01" className="input" value={form.fat_incentive} onChange={set("fat_incentive")} disabled={!form.use_fat_pricing} />
        </Field>
        <Field label="SNF Incentive (₹/point)">
          <input type="number" step="0.01" className="input" value={form.snf_incentive} onChange={set("snf_incentive")} disabled={!form.use_snf_pricing} />
        </Field>
        <div className="flex items-end gap-4 pb-1">
          <label className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
            <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-300" checked={form.use_fat_pricing} onChange={set("use_fat_pricing")} />
            Fat-based pricing
          </label>
          <label className="flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-300">
            <input type="checkbox" className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-300" checked={form.use_snf_pricing} onChange={set("use_snf_pricing")} />
            SNF-based pricing
          </label>
        </div>
      </div>
    </div>
  );
}
