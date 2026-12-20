import { useState } from "react";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { getPayoutAccounts, removePayoutAccount, savePayoutAccount } from "../../services/shops";
import { useLoad } from "../../hooks/useLoad";
import { apiError, formatDateTime } from "../../utils/format";
import { INPUT, TD } from "../common/styles";
import { Button, Card, Empty, ErrorBox, Field, Loading, Modal, StatusBadge, Table } from "../common/ui";

const STATUS_LABELS = { activated: "Activated", pending: "Pending", suspended: "Suspended" };
const STATUS_TONE = { activated: "success", pending: "pending", suspended: "failed" };

const EMPTY = { branch_id: "", razorpay_account_id: "", status: "activated", account_holder_name: "", bank_last4: "", ifsc: "", remarks: "" };

/**
 * Super admin: link a shop (or one branch that banks separately) to its Razorpay Route
 * linked account. Online scheme payments are enabled only while an account is "activated".
 */
export default function PayoutAccountsCard({ shopId, branches = [] }) {
  const { data: accounts, loading, error, reload } = useLoad(() => getPayoutAccounts(shopId), [shopId]);
  const [form, setForm] = useState(null); // null = modal closed
  const [isEdit, setIsEdit] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [toRemove, setToRemove] = useState(null);

  const list = accounts || [];
  const hasShopWide = list.some((a) => a.scope === "shop");
  const activeShopWide = list.some((a) => a.scope === "shop" && a.status === "activated");

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  function openNew() {
    setIsEdit(false);
    setFormError("");
    setForm({ ...EMPTY, branch_id: hasShopWide ? String(branches[0]?.branch_id || "") : "" });
  }

  function openEdit(a) {
    setIsEdit(true);
    setFormError("");
    setForm({
      branch_id: a.branch_id ? String(a.branch_id) : "",
      razorpay_account_id: a.razorpay_account_id,
      status: a.status,
      account_holder_name: a.account_holder_name || "",
      bank_last4: a.bank_last4 || "",
      ifsc: a.ifsc || "",
      remarks: a.remarks || "",
    });
  }

  async function submit(e) {
    e.preventDefault();
    const accId = form.razorpay_account_id.trim();
    if (!/^acc_[A-Za-z0-9]{6,40}$/.test(accId)) {
      setFormError("Linked account id looks like acc_XXXXXXXXXXXXXX (copy it from Razorpay Dashboard → Route).");
      return;
    }
    setSaving(true);
    setFormError("");
    try {
      await savePayoutAccount(shopId, {
        razorpay_account_id: accId,
        branch_id: form.branch_id ? Number(form.branch_id) : null,
        status: form.status,
        account_holder_name: form.account_holder_name.trim() || null,
        bank_last4: form.bank_last4.trim() || null,
        ifsc: form.ifsc.trim().toUpperCase() || null,
        remarks: form.remarks.trim() || null,
      });
      setForm(null);
      reload();
    } catch (err) {
      setFormError(apiError(err, "Unable to save payout account"));
    } finally {
      setSaving(false);
    }
  }

  async function confirmRemove() {
    setSaving(true);
    try {
      await removePayoutAccount(shopId, toRemove.id);
      setToRemove(null);
      reload();
    } catch (err) {
      setFormError(apiError(err, "Unable to remove"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card
      title="Online payments · Razorpay linked account"
      bodyClassName="p-0"
      actions={<Button variant="outline" onClick={openNew}><Plus size={14} /> Add account</Button>}
    >
      <div className="px-5 py-3 border-b border-[#F2EEE8] text-[12px] text-stone-500">
        {activeShopWide
          ? "Online scheme payments are ON. Customer payments are split automatically to this shop's bank account."
          : "Online scheme payments are OFF for this shop until a linked account is added and marked Activated. Create the linked account in Razorpay Dashboard → Route → Linked Accounts, then paste its acc_ id here."}
      </div>
      {loading && !accounts ? (
        <Loading text="Loading payout accounts..." />
      ) : error ? (
        <div className="p-4"><ErrorBox message={error} onRetry={reload} /></div>
      ) : list.length === 0 ? (
        <Empty text="No linked account yet" />
      ) : (
        <Table headers={["Applies to", "Linked account", "Bank", "Status", "Updated", ""]}>
          {list.map((a) => (
            <tr key={a.id} className="border-b border-[#F2EEE8] last:border-0">
              <td className={TD}>
                <span className="font-semibold text-stone-800">{a.scope === "shop" ? "All branches" : a.branch_name || `Branch #${a.branch_id}`}</span>
                {a.scope === "branch" && <span className="ml-2 text-[9px] font-bold uppercase text-[#C58E18]">Branch override</span>}
              </td>
              <td className={`${TD} font-mono`}>{a.razorpay_account_id}</td>
              <td className={TD}>
                {a.account_holder_name || "-"}
                {(a.bank_last4 || a.ifsc) && <span className="block text-[10px] text-stone-400">{[a.bank_last4 && `xx${a.bank_last4}`, a.ifsc].filter(Boolean).join(" · ")}</span>}
              </td>
              <td className={TD}><StatusBadge status={STATUS_TONE[a.status]} label={STATUS_LABELS[a.status] || a.status} /></td>
              <td className={TD}>{formatDateTime(a.updated_at)}</td>
              <td className={`${TD} text-right whitespace-nowrap`}>
                <button type="button" onClick={() => openEdit(a)} className="p-1.5 text-stone-500 hover:text-[#C58E18]" aria-label="Edit"><Pencil size={14} /></button>
                <button type="button" onClick={() => setToRemove(a)} className="p-1.5 text-stone-500 hover:text-red-600" aria-label="Remove"><Trash2 size={14} /></button>
              </td>
            </tr>
          ))}
        </Table>
      )}

      <Modal open={Boolean(form)} title={isEdit ? "Edit linked account" : "Add linked account"} onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={submit} className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="Applies to" className="md:col-span-2">
              <select className={INPUT} value={form.branch_id} onChange={set("branch_id")} disabled={isEdit}>
                <option value="">All branches (shop-wide)</option>
                {branches.map((b) => (
                  <option key={b.branch_id} value={b.branch_id}>{b.branch_name} only (separate bank account)</option>
                ))}
              </select>
            </Field>
            <Field label="Razorpay linked account id *" className="md:col-span-2">
              <input className={`${INPUT} font-mono`} value={form.razorpay_account_id} onChange={set("razorpay_account_id")} placeholder="acc_XXXXXXXXXXXXXX" required />
            </Field>
            <Field label="Status">
              <select className={INPUT} value={form.status} onChange={set("status")}>
                <option value="activated">Activated (accept payments)</option>
                <option value="pending">Pending (penny test / KYC)</option>
                <option value="suspended">Suspended</option>
              </select>
            </Field>
            <Field label="Account holder name">
              <input className={INPUT} value={form.account_holder_name} onChange={set("account_holder_name")} />
            </Field>
            <Field label="Bank a/c last 4 digits">
              <input className={INPUT} value={form.bank_last4} onChange={set("bank_last4")} maxLength={4} inputMode="numeric" pattern="\d{4}" />
            </Field>
            <Field label="IFSC">
              <input className={`${INPUT} uppercase`} value={form.ifsc} onChange={set("ifsc")} maxLength={11} placeholder="SBIN0001234" />
            </Field>
            <Field label="Remarks" className="md:col-span-2">
              <input className={INPUT} value={form.remarks} onChange={set("remarks")} />
            </Field>
            <p className="md:col-span-2 text-[11px] text-stone-400">
              Mark Activated only after Razorpay shows the linked account as activated (penny test passed). Bank details here are for reference; payouts use the bank saved in Razorpay.
            </p>
            <div className="md:col-span-2"><ErrorBox message={formError} /></div>
            <div className="md:col-span-2 flex justify-end gap-2">
              <Button variant="outline" onClick={() => setForm(null)}>Cancel</Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</Button>
            </div>
          </form>
        )}
      </Modal>

      <Modal open={Boolean(toRemove)} title="Remove linked account" onClose={() => setToRemove(null)}>
        <p className="text-sm text-stone-600">
          Remove {toRemove?.razorpay_account_id}? {toRemove?.scope === "shop" ? "Online payments will stop for this shop" : "This branch will fall back to the shop-wide account"} until another account is added.
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="outline" onClick={() => setToRemove(null)}>Cancel</Button>
          <Button variant="danger" disabled={saving} onClick={confirmRemove}>{saving ? "Please wait..." : "Remove"}</Button>
        </div>
      </Modal>
    </Card>
  );
}
