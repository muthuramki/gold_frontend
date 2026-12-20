// Offers / promotions shown in the customer app. SUPER_ADMIN + SHOP_ADMIN manage them.
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Eye, EyeOff, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { createOffer, deleteOffer, getOffers, setOfferStatus, updateOffer } from "../services/offers";
import { getShops } from "../services/shops";
import { useDebounced, useLoad } from "../hooks/useLoad";
import { apiError, formatDate } from "../utils/format";
import { hasAnyRole } from "../utils/roleUtils";
import { INPUT, TD } from "../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Pager, StatusBadge, Table } from "../Components/common/ui";

const TABS = [
  { value: "", label: "All", key: "all" },
  { value: "live", label: "Live", key: "live" },
  { value: "draft", label: "Draft", key: "draft" },
  { value: "expired", label: "Expired", key: "expired" },
];
const PAGE_SIZE = 20;
const EMPTY = { title: "", description: "", valid_from: "", valid_until: "", status: "draft", shop_id: "" };

function OfferForm({ initial, isSuperAdmin, shops, onCancel, onSaved }) {
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  async function submit(e) {
    e.preventDefault();
    if (form.title.trim().length < 2) { setError("Enter an offer title"); return; }
    if (form.valid_from && form.valid_until && form.valid_until < form.valid_from) { setError("'Valid until' must be on or after 'Valid from'"); return; }
    setSaving(true);
    setError("");
    const payload = {
      title: form.title.trim(),
      description: form.description.trim() || null,
      valid_from: form.valid_from || null,
      valid_until: form.valid_until || null,
      status: form.status,
    };
    if (isSuperAdmin) payload.shop_id = form.shop_id ? Number(form.shop_id) : null;
    try {
      if (initial.id) await updateOffer(initial.id, payload);
      else await createOffer(payload);
      onSaved();
    } catch (err) {
      setError(apiError(err, "Unable to save offer"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-3">
      <ErrorBox message={error} />
      <Field label="Title *"><input className={INPUT} value={form.title} onChange={set("title")} maxLength={255} placeholder="e.g. Flat 50% off on making charges" required /></Field>
      <Field label="Description (shown to customers)">
        <textarea className={`${INPUT} h-24 py-2`} value={form.description} onChange={set("description")} placeholder="Terms, eligible items, etc." />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Valid from"><input type="date" className={INPUT} value={form.valid_from} onChange={set("valid_from")} /></Field>
        <Field label="Valid until"><input type="date" className={INPUT} value={form.valid_until} onChange={set("valid_until")} /></Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Status">
          <select className={INPUT} value={form.status} onChange={set("status")}>
            <option value="draft">Draft (hidden)</option>
            <option value="live">Live (visible in app)</option>
            <option value="expired">Expired</option>
          </select>
        </Field>
        {isSuperAdmin && (
          <Field label="Shop">
            <select className={INPUT} value={form.shop_id} onChange={set("shop_id")}>
              <option value="">All shops (platform-wide)</option>
              {shops.map((s) => <option key={s.shop_id} value={s.shop_id}>{s.name}</option>)}
            </select>
          </Field>
        )}
      </div>
      <div className="flex justify-end gap-2 pt-2">
        <Button variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : initial.id ? "Save offer" : "Create offer"}</Button>
      </div>
    </form>
  );
}

export default function OffersPage() {
  const user = useSelector((state) => state.auth.user);
  const isSuperAdmin = hasAnyRole(user, ["SUPER_ADMIN"]);
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState(null);
  const [toDelete, setToDelete] = useState(null);
  const [busyId, setBusyId] = useState(null);
  const [actionError, setActionError] = useState("");
  const [shops, setShops] = useState([]);
  const debounced = useDebounced(search.trim(), 350);
  const { data, loading, error, reload } = useLoad(
    () => getOffers({ status: status || undefined, search: debounced || undefined, page, page_size: PAGE_SIZE }),
    [status, debounced, page],
  );

  useEffect(() => {
    if (!isSuperAdmin) return;
    getShops({ page_size: 100 }).then((r) => setShops(r.items || [])).catch(() => setShops([]));
  }, [isSuperAdmin]);

  const offers = data?.offers || [];
  const counts = data?.status_counts || {};
  const canManage = data?.can_manage !== false;

  async function toggle(offer) {
    setBusyId(offer.id);
    setActionError("");
    try {
      await setOfferStatus(offer.id, offer.status === "live" ? "draft" : "live");
      reload();
    } catch (err) {
      setActionError(apiError(err, "Unable to change status"));
    } finally {
      setBusyId(null);
    }
  }

  async function confirmDelete() {
    setBusyId(toDelete.id);
    setActionError("");
    try {
      await deleteOffer(toDelete.id);
      setToDelete(null);
      reload();
    } catch (err) {
      setActionError(apiError(err, "Unable to delete offer"));
    } finally {
      setBusyId(null);
    }
  }

  const canEdit = (o) => canManage && (isSuperAdmin || o.shop_id !== null);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Offers"
        subtitle="Promotions shown to customers in the mobile app. Only live offers within their dates are visible."
        actions={canManage && <Button onClick={() => setEditing(EMPTY)}><Plus size={14} /> New offer</Button>}
      />
      <ErrorBox message={actionError} />
      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#EFEAE0]">
          <div className="flex flex-wrap gap-2">
            {TABS.map((t) => (
              <button
                key={t.value}
                type="button"
                onClick={() => { setStatus(t.value); setPage(1); }}
                className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${status === t.value ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}
              >
                {t.label} {counts[t.key] !== undefined ? `(${counts[t.key]})` : ""}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search offers" className={`${INPUT} pl-8`} />
          </div>
        </div>
        {loading && !data ? (
          <Loading text="Loading offers..." />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : offers.length === 0 ? (
          <Empty text={status || debounced ? "No offers match the filter" : "No offers yet — create one to show it in the customer app"} />
        ) : (
          <Table headers={["Offer", ...(isSuperAdmin ? ["Shop"] : []), "Valid", "Status", "In app", ""]}>
            {offers.map((o) => (
              <tr key={o.id} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5]">
                <td className={`${TD} max-w-md`}>
                  <p className="font-semibold text-stone-800">{o.title}</p>
                  {o.description && <p className="text-[11px] text-stone-400 line-clamp-2">{o.description}</p>}
                </td>
                {isSuperAdmin && <td className={TD}>{o.shop_name}</td>}
                <td className={`${TD} whitespace-nowrap`}>
                  {o.valid_from || o.valid_until ? `${o.valid_from ? formatDate(o.valid_from) : "…"} – ${o.valid_until ? formatDate(o.valid_until) : "…"}` : "No end date"}
                </td>
                <td className={TD}>
                  <StatusBadge status={o.status === "live" ? "active" : o.status === "expired" ? "cancelled" : "pending"} label={o.status === "live" ? "Live" : o.status === "expired" ? "Expired" : "Draft"} />
                  {o.status === "live" && o.is_expired && <p className="text-[10px] text-red-500 mt-1">End date passed</p>}
                </td>
                <td className={TD}>{o.is_visible_to_customers ? <span className="text-emerald-600 font-semibold">Visible</span> : <span className="text-stone-400">Hidden</span>}</td>
                <td className={`${TD} whitespace-nowrap text-right`}>
                  {canEdit(o) && (
                    <div className="inline-flex gap-1">
                      <button type="button" title={o.status === "live" ? "Unpublish" : "Publish"} disabled={busyId === o.id} onClick={() => toggle(o)} className="p-1.5 rounded-lg hover:bg-amber-50 text-stone-500 disabled:opacity-40">
                        {o.status === "live" ? <EyeOff size={14} /> : <Eye size={14} />}
                      </button>
                      <button
                        type="button"
                        title="Edit"
                        onClick={() => setEditing({ id: o.id, title: o.title || "", description: o.description || "", valid_from: o.valid_from || "", valid_until: o.valid_until || "", status: o.status, shop_id: o.shop_id ?? "" })}
                        className="p-1.5 rounded-lg hover:bg-amber-50 text-stone-500"
                      >
                        <Pencil size={14} />
                      </button>
                      <button type="button" title="Delete" onClick={() => setToDelete(o)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-500"><Trash2 size={14} /></button>
                    </div>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />
      </Card>

      <Modal open={Boolean(editing)} title={editing?.id ? "Edit offer" : "New offer"} onClose={() => setEditing(null)}>
        {editing && (
          <OfferForm
            key={editing.id || "new"}
            initial={editing}
            isSuperAdmin={isSuperAdmin}
            shops={shops}
            onCancel={() => setEditing(null)}
            onSaved={() => { setEditing(null); reload(); }}
          />
        )}
      </Modal>

      <Modal open={Boolean(toDelete)} title="Delete offer" onClose={() => setToDelete(null)}>
        <p className="text-sm text-stone-600">Delete “{toDelete?.title}”? It will be removed from the customer app.</p>
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="outline" onClick={() => setToDelete(null)}>Cancel</Button>
          <Button variant="danger" disabled={busyId === toDelete?.id} onClick={confirmDelete}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
}
