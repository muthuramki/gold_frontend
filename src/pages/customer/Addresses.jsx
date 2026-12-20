import { useState } from "react";
import { Plus } from "lucide-react";
import { addAddress, deleteAddress, getAddresses, updateAddress } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { apiError, titleCase } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, StatusBadge } from "../../Components/common/ui";

const EMPTY_FORM = { address_type: "home", address: "", city: "", state: "Tamil Nadu", pincode: "", is_primary: false };

function AddressForm({ initial, onSaved, onCancel }) {
  const [form, setForm] = useState(initial ? { ...EMPTY_FORM, ...initial, city: initial.city || "", state: initial.state || "", pincode: initial.pincode || "" } : EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (e) => {
    setError("");
    const value = key === "is_primary" ? e.target.checked : key === "pincode" ? e.target.value.replace(/\D/g, "").slice(0, 6) : e.target.value;
    setForm({ ...form, [key]: value });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (form.address.trim().length < 5) return setError("Enter the full address (at least 5 characters)");
    if (form.pincode && !/^\d{6}$/.test(form.pincode)) return setError("Pincode must be 6 digits");
    const payload = {
      address_type: form.address_type,
      address: form.address.trim(),
      city: form.city.trim() || null,
      state: form.state.trim() || null,
      pincode: form.pincode || null,
      is_primary: form.is_primary,
    };
    try {
      setSaving(true);
      if (initial?.address_id) await updateAddress(initial.address_id, payload);
      else await addAddress(payload);
      onSaved();
    } catch (err) {
      setError(apiError(err, "Could not save the address"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="grid md:grid-cols-2 gap-3">
      <Field label="Type">
        <select className={INPUT} value={form.address_type} onChange={set("address_type")}>
          <option value="home">Home</option>
          <option value="office">Office</option>
          <option value="other">Other</option>
        </select>
      </Field>
      <Field label="Pincode"><input className={INPUT} inputMode="numeric" value={form.pincode} onChange={set("pincode")} /></Field>
      <Field label="Address *" className="md:col-span-2">
        <textarea className={`${INPUT} h-20 py-2`} value={form.address} onChange={set("address")} placeholder="Door no, street, area" />
      </Field>
      <Field label="City"><input className={INPUT} value={form.city} onChange={set("city")} /></Field>
      <Field label="State"><input className={INPUT} value={form.state} onChange={set("state")} /></Field>
      <label className="md:col-span-2 flex items-center gap-2 text-[12px] text-stone-600">
        <input type="checkbox" checked={form.is_primary} onChange={set("is_primary")} className="accent-[#C8942E]" /> Make this my primary address
      </label>
      <div className="md:col-span-2 flex flex-col gap-2">
        <ErrorBox message={error} />
        <div className="flex gap-2">
          <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save address"}</Button>
          <Button variant="outline" onClick={onCancel}>Cancel</Button>
        </div>
      </div>
    </form>
  );
}

export default function Addresses() {
  const { data: items, loading, error, reload } = useLoad(() => getAddresses(), []);
  const [editing, setEditing] = useState(null); // null | "new" | address
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState("");

  const remove = async (a) => {
    if (!window.confirm("Delete this address?")) return;
    try {
      setBusy(a.address_id);
      setActionError("");
      await deleteAddress(a.address_id);
      reload();
    } catch (err) {
      setActionError(apiError(err, "Could not delete the address"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="My addresses" subtitle="Saved addresses for your account" actions={<Button onClick={() => setEditing("new")}><Plus size={14} /> Add address</Button>} />
      <ErrorBox message={actionError} />
      {loading && !items ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (items || []).length === 0 ? (
        <Card><Empty text="No saved addresses yet" /></Card>
      ) : (
        <div className="grid md:grid-cols-2 gap-3">
          {items.map((a) => (
            <Card key={a.address_id} bodyClassName="p-5 flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <span className="text-[12px] font-bold text-stone-800">{titleCase(a.address_type)}</span>
                {a.is_primary && <StatusBadge status="active" label="Primary" />}
              </div>
              <p className="text-[12px] text-stone-600 whitespace-pre-line">{a.address}</p>
              <p className="text-[12px] text-stone-500">{[a.city, a.state, a.pincode].filter(Boolean).join(", ")}</p>
              <div className="flex gap-2 mt-1">
                <Button variant="outline" onClick={() => setEditing(a)}>Edit</Button>
                <Button variant="danger" onClick={() => remove(a)} disabled={busy === a.address_id}>{busy === a.address_id ? "Deleting..." : "Delete"}</Button>
              </div>
            </Card>
          ))}
        </div>
      )}
      <Modal open={Boolean(editing)} title={editing === "new" ? "Add address" : "Edit address"} onClose={() => setEditing(null)}>
        {editing && (
          <AddressForm
            key={editing === "new" ? "new" : editing.address_id}
            initial={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={() => { setEditing(null); reload(); }}
          />
        )}
      </Modal>
    </div>
  );
}
