// Inventory: branch x product stock valued at today's rate, movement history and inter-branch transfers.
import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import { ArrowLeftRight, Download, Plus, Search, Trash2 } from "lucide-react";
import { createTransfer, getMovements, getStock } from "../services/inventory";
import { getBranches } from "../services/branches";
import { getShop, getShops } from "../services/shops";
import { useDebounced, useLoad } from "../hooks/useLoad";
import { apiError, formatDateTime, formatINR, formatNumber, titleCase } from "../utils/format";
import { formatCompactINR, formatWeight } from "../utils/money";
import { downloadCsv } from "../utils/csv";
import { hasAnyRole } from "../utils/roleUtils";
import { isBranchLocked } from "../utils/staffScope";
import BranchSelect from "../Components/common/BranchSelect";
import { INPUT, TD } from "../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Field, Loading, Modal, PageHeader, Pager, StatCard, StatusBadge, Table } from "../Components/common/ui";

const STOCK_FILTERS = [
  { value: "", label: "All" },
  { value: "low_or_out", label: "Low / out of stock" },
  { value: "low_stock", label: "Low stock" },
  { value: "out_of_stock", label: "Out of stock" },
];
const STATUS_LABEL = { in_stock: "In stock", low_stock: "Low stock", out_of_stock: "Out of stock" };
const STATUS_TONE = { in_stock: "paid", low_stock: "partially_paid", out_of_stock: "failed" };
const MOVEMENT_TYPES = ["purchase", "sale", "transfer_in", "transfer_out", "adjustment", "return", "damage"];
const PAGE_SIZE = 50;

function TransferModal({ open, onClose, onDone, isSuperAdmin }) {
  const [shops, setShops] = useState([]);
  const [shopId, setShopId] = useState("");
  const [branches, setBranches] = useState([]);
  const [fromId, setFromId] = useState("");
  const [toId, setToId] = useState("");
  const [available, setAvailable] = useState([]);
  const [lines, setLines] = useState([{ product_id: "", quantity: 1 }]);
  const [notes, setNotes] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  // The modal is mounted only while open, so state starts fresh each time.
  useEffect(() => {
    if (isSuperAdmin) {
      getShops({ page_size: 100, status: "active" }).then((r) => setShops(r.items || [])).catch(() => setError("Unable to load shops"));
    } else {
      getBranches({ page: 1, page_size: 100 })
        .then((r) => setBranches((r.items || []).map((b) => ({ branch_id: b.id, branch_name: b.branch_name }))))
        .catch(() => setError("Unable to load branches"));
    }
  }, [isSuperAdmin]);

  function chooseShop(value) {
    setShopId(value);
    setFromId(""); setToId(""); setAvailable([]); setBranches([]);
    if (value) getShop(value).then((s) => setBranches(s?.branches || [])).catch(() => setError("Unable to load branches"));
  }

  function chooseFrom(value) {
    setFromId(value);
    setAvailable([]);
    setLines([{ product_id: "", quantity: 1 }]);
    if (value) {
      getStock({ branch_id: value, page_size: 500 })
        .then((r) => setAvailable((r.items || []).filter((i) => i.quantity > 0)))
        .catch((err) => setError(apiError(err, "Unable to load stock")));
    }
  }

  const byId = useMemo(() => Object.fromEntries(available.map((a) => [String(a.product_id), a])), [available]);
  const setLine = (i, patch) => setLines((ls) => ls.map((l, idx) => (idx === i ? { ...l, ...patch } : l)));

  async function submit() {
    setError("");
    const items = lines.filter((l) => l.product_id).map((l) => ({ product_id: Number(l.product_id), quantity: Number(l.quantity) }));
    if (!fromId || !toId) return setError("Choose both branches");
    if (fromId === toId) return setError("Source and destination must be different");
    if (!items.length) return setError("Add at least one product");
    for (const it of items) {
      const a = byId[String(it.product_id)];
      if (!Number.isInteger(it.quantity) || it.quantity < 1) return setError("Quantity must be a whole number of at least 1");
      if (a && it.quantity > a.quantity) return setError(`Only ${a.quantity} of ${a.product_name} available`);
    }
    setSaving(true);
    try {
      const r = await createTransfer({ from_branch_id: Number(fromId), to_branch_id: Number(toId), items, notes: notes.trim() || null });
      setResult(r);
      onDone();
    } catch (err) {
      setError(apiError(err, "Transfer failed"));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal open={open} title="Transfer stock between branches" onClose={onClose} width="max-w-2xl">
      {result ? (
        <div className="flex flex-col gap-3">
          <div className="rounded-xl bg-emerald-50 border border-emerald-100 px-4 py-3 text-sm text-emerald-700">
            Transfer {result.transfer_ref} done: {result.from_branch?.branch_name} → {result.to_branch?.branch_name}
          </div>
          <Table headers={["Product", "Qty", `Left at ${result.from_branch?.branch_name}`, `Now at ${result.to_branch?.branch_name}`]}>
            {(result.items || []).map((i) => (
              <tr key={i.product_id} className="border-b border-[#F2EEE8] last:border-0">
                <td className={TD}>{i.product_name}</td>
                <td className={TD}>{i.quantity}</td>
                <td className={TD}>{i.from_quantity_after}</td>
                <td className={TD}>{i.to_quantity_after}</td>
              </tr>
            ))}
          </Table>
          <div className="flex justify-end"><Button onClick={onClose}>Close</Button></div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <ErrorBox message={error} />
          {isSuperAdmin && (
            <Field label="Shop">
              <select className={INPUT} value={shopId} onChange={(e) => chooseShop(e.target.value)}>
                <option value="">Select shop</option>
                {shops.map((s) => <option key={s.shop_id} value={s.shop_id}>{s.name}</option>)}
              </select>
            </Field>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Field label="From branch">
              <select className={INPUT} value={fromId} onChange={(e) => chooseFrom(e.target.value)}>
                <option value="">Select</option>
                {branches.map((b) => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>)}
              </select>
            </Field>
            <Field label="To branch">
              <select className={INPUT} value={toId} onChange={(e) => setToId(e.target.value)}>
                <option value="">Select</option>
                {branches.filter((b) => String(b.branch_id) !== String(fromId)).map((b) => <option key={b.branch_id} value={b.branch_id}>{b.branch_name}</option>)}
              </select>
            </Field>
          </div>
          {fromId && (
            <div className="flex flex-col gap-2">
              <p className="text-[11px] font-semibold text-[#6F6F6F]">Products {available.length === 0 && <span className="text-red-500 font-normal">— nothing in stock at this branch</span>}</p>
              {lines.map((l, i) => {
                const a = byId[String(l.product_id)];
                return (
                  <div key={i} className="flex items-center gap-2">
                    <select className={INPUT} value={l.product_id} onChange={(e) => setLine(i, { product_id: e.target.value })}>
                      <option value="">Select product</option>
                      {available.map((p) => (
                        <option key={p.product_id} value={p.product_id}>{p.product_name} {p.sku ? `(${p.sku})` : ""} · {p.purity_label} · {p.quantity} in stock</option>
                      ))}
                    </select>
                    <input type="number" min={1} max={a?.quantity || undefined} className={`${INPUT} w-24`} value={l.quantity} onChange={(e) => setLine(i, { quantity: e.target.value })} />
                    <button type="button" disabled={lines.length === 1} onClick={() => setLines((ls) => ls.filter((_, idx) => idx !== i))} className="p-2 text-red-500 disabled:opacity-30"><Trash2 size={14} /></button>
                  </div>
                );
              })}
              <button type="button" onClick={() => setLines((ls) => [...ls, { product_id: "", quantity: 1 }])} className="self-start text-[11px] font-bold text-[#C58E18] inline-flex items-center gap-1"><Plus size={12} /> Add product</button>
            </div>
          )}
          <Field label="Notes"><input className={INPUT} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional (e.g. for exhibition)" maxLength={500} /></Field>
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="outline" onClick={onClose}>Cancel</Button>
            <Button onClick={submit} disabled={saving}><ArrowLeftRight size={14} /> {saving ? "Transferring..." : "Transfer"}</Button>
          </div>
        </div>
      )}
    </Modal>
  );
}

function StockTab({ locked, isSuperAdmin, refreshKey, onTransfer }) {
  const [branchId, setBranchId] = useState(null);
  const [shopId, setShopId] = useState("");
  const [shops, setShops] = useState([]);
  const [search, setSearch] = useState("");
  const [stockStatus, setStockStatus] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search.trim(), 350);
  const params = { branch_id: branchId || undefined, shop_id: shopId || undefined, search: debounced || undefined, stock_status: stockStatus || undefined };
  const { data, loading, error, reload } = useLoad(
    () => getStock({ ...params, page, page_size: PAGE_SIZE }),
    [branchId, shopId, debounced, stockStatus, page, refreshKey],
  );

  useEffect(() => {
    if (isSuperAdmin) getShops({ page_size: 100 }).then((r) => setShops(r.items || [])).catch(() => setShops([]));
  }, [isSuperAdmin]);

  const s = data?.summary || {};
  const items = data?.items || [];

  async function exportCsv() {
    const all = await getStock({ ...params, page: 1, page_size: 500 });
    downloadCsv(`stock-${new Date().toISOString().slice(0, 10)}`, all.items || [], [
      ...(isSuperAdmin ? [{ key: "shop_name", label: "Shop" }] : []),
      { key: "branch_name", label: "Branch" },
      { key: "product_name", label: "Product" },
      { key: "sku", label: "SKU" },
      { key: "huid", label: "HUID" },
      { key: "category", label: "Category" },
      { key: "purity_label", label: "Purity" },
      { key: "weight_per_piece", label: "Weight per piece (g)" },
      { key: "quantity", label: "Qty" },
      { key: "total_weight", label: "Total weight (g)" },
      { key: "rate_per_gram", label: "Rate per gram" },
      { key: "unit_price", label: "Price per piece (incl. GST)" },
      { key: "stock_value", label: "Stock value" },
      { key: "status", label: "Status", value: (r) => STATUS_LABEL[r.status] },
    ]);
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        <StatCard label="Stock value (live)" value={formatCompactINR(s.total_value)} hint={`Metal ${formatCompactINR(s.metal_value)}`} tone="gold" />
        <StatCard label="Pieces" value={formatNumber(s.total_quantity)} hint={`${formatNumber(s.rows)} stock lines`} tone="grey" />
        <StatCard label="Weight" value={formatWeight(s.total_weight, 2)} tone="blue" />
        <StatCard label="Low stock" value={formatNumber(s.low_stock)} hint={`≤ ${data?.low_stock_threshold ?? 2} pieces`} tone={s.low_stock ? "red" : "grey"} />
        <StatCard label="Out of stock" value={formatNumber(s.out_of_stock)} tone={s.out_of_stock ? "red" : "grey"} />
      </div>
      {(s.by_purity || []).length > 0 && (
        <div className="flex flex-wrap gap-2">
          {s.by_purity.map((p) => (
            <span key={p.purity} className="px-3 py-1.5 rounded-full bg-white border border-[#EDE8DF] text-[11px] text-stone-600">
              <b className="text-stone-800">{p.purity}</b> · {formatWeight(p.grams, 2)} · {formatNumber(p.quantity)} pcs · {formatINR(p.value)}
            </span>
          ))}
        </div>
      )}
      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-[#EFEAE0]">
          {isSuperAdmin && (
            <select className={`${INPUT} w-48`} value={shopId} onChange={(e) => { setShopId(e.target.value); setBranchId(null); setPage(1); }}>
              <option value="">All shops</option>
              {shops.map((sh) => <option key={sh.shop_id} value={sh.shop_id}>{sh.name}</option>)}
            </select>
          )}
          {!locked && (
            <BranchSelect value={branchId} onChange={(v) => { setBranchId(v); setPage(1); }} allowEmpty emptyLabel="All branches" className="w-52" />
          )}
          <select className={`${INPUT} w-48`} value={stockStatus} onChange={(e) => { setStockStatus(e.target.value); setPage(1); }}>
            {STOCK_FILTERS.map((f) => <option key={f.value} value={f.value}>{f.label}</option>)}
          </select>
          <div className="relative flex-1 min-w-[200px]">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Product, SKU, HUID, barcode" className={`${INPUT} pl-8`} />
          </div>
          <Button variant="outline" onClick={exportCsv} disabled={!items.length}><Download size={14} /> CSV</Button>
          {onTransfer && <Button onClick={onTransfer}><ArrowLeftRight size={14} /> Transfer</Button>}
        </div>
        {loading && !data ? (
          <Loading text="Loading stock..." />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text={stockStatus ? "Nothing low or out of stock" : "No stock found"} />
        ) : (
          <Table headers={[...(isSuperAdmin ? ["Shop"] : []), "Branch", "Product", "Purity", "Wt / pc", "Qty", "Total wt", "Price / pc", "Value", "Status"]}>
            {items.map((r) => (
              <tr key={r.inventory_id} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5]">
                {isSuperAdmin && <td className={TD}>{r.shop_name}</td>}
                <td className={TD}>{r.branch_name}</td>
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{r.product_name}</p>
                  <p className="text-[11px] text-stone-400">{[r.sku, r.huid && `HUID ${r.huid}`, r.category && titleCase(r.category)].filter(Boolean).join(" · ")}</p>
                </td>
                <td className={TD}>{r.purity_label}</td>
                <td className={TD}>{formatWeight(r.weight_per_piece)}</td>
                <td className={`${TD} font-bold`}>{r.quantity}</td>
                <td className={TD}>{formatWeight(r.total_weight)}</td>
                <td className={TD}>{formatINR(r.unit_price)}</td>
                <td className={`${TD} font-semibold text-[#C58E18]`}>{formatINR(r.stock_value)}</td>
                <td className={TD}><StatusBadge status={STATUS_TONE[r.status]} label={STATUS_LABEL[r.status]} /></td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />
      </Card>
    </div>
  );
}

function MovementsTab({ locked, refreshKey }) {
  const [branchId, setBranchId] = useState(null);
  const [type, setType] = useState("");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [page, setPage] = useState(1);
  const MV_PAGE = 30;
  const { data, loading, error, reload } = useLoad(
    () => getMovements({ branch_id: branchId || undefined, movement_type: type || undefined, date_from: from || undefined, date_to: to || undefined, page, page_size: MV_PAGE }),
    [branchId, type, from, to, page, refreshKey],
  );
  const items = data?.items || [];
  return (
    <Card bodyClassName="p-0">
      <div className="flex flex-wrap items-center gap-3 px-5 py-3 border-b border-[#EFEAE0]">
        {!locked && <BranchSelect value={branchId} onChange={(v) => { setBranchId(v); setPage(1); }} allowEmpty emptyLabel="All branches" className="w-52" />}
        <select className={`${INPUT} w-44`} value={type} onChange={(e) => { setType(e.target.value); setPage(1); }}>
          <option value="">All movements</option>
          {MOVEMENT_TYPES.map((m) => <option key={m} value={m}>{titleCase(m)}</option>)}
        </select>
        <input type="date" className={`${INPUT} w-40`} value={from} onChange={(e) => { setFrom(e.target.value); setPage(1); }} title="From" />
        <input type="date" className={`${INPUT} w-40`} value={to} onChange={(e) => { setTo(e.target.value); setPage(1); }} title="To" />
      </div>
      {loading && !data ? (
        <Loading text="Loading movements..." />
      ) : error ? (
        <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
      ) : items.length === 0 ? (
        <Empty text="No stock movements" />
      ) : (
        <Table headers={["Date", "Branch", "Product", "Type", "Qty", "Reference", "By"]}>
          {items.map((m) => (
            <tr key={m.movement_id} className="border-b border-[#F2EEE8] last:border-0">
              <td className={`${TD} whitespace-nowrap`}>{formatDateTime(m.date)}</td>
              <td className={TD}>{m.branch_name}</td>
              <td className={TD}>
                <p className="font-semibold text-stone-800">{m.product_name}</p>
                <p className="text-[11px] text-stone-400">{m.sku}</p>
              </td>
              <td className={TD}>{titleCase(m.movement_type)}</td>
              <td className={`${TD} font-bold ${m.quantity < 0 ? "text-red-600" : "text-emerald-600"}`}>{m.quantity > 0 ? `+${m.quantity}` : m.quantity}</td>
              <td className={`${TD} text-[11px] text-stone-500 max-w-xs`}>{m.notes || (m.reference_type ? `${titleCase(m.reference_type)} #${m.reference_id ?? ""}` : "-")}</td>
              <td className={TD}>{m.by || "-"}</td>
            </tr>
          ))}
        </Table>
      )}
      <Pager page={page} pageSize={MV_PAGE} total={data?.total || 0} onPage={setPage} />
    </Card>
  );
}

export default function InventoryPage() {
  const user = useSelector((state) => state.auth.user);
  const isSuperAdmin = hasAnyRole(user, ["SUPER_ADMIN"]);
  const locked = isBranchLocked(user);
  const canTransfer = hasAnyRole(user, ["SUPER_ADMIN", "SHOP_ADMIN"]) && !locked;
  const [tab, setTab] = useState("stock");
  const [transferOpen, setTransferOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Inventory"
        subtitle={locked ? "Stock at your branch, valued at today's gold rate (read-only)" : "Branch-wise stock valued at today's gold rate"}
      />
      <div className="flex gap-2">
        {[{ k: "stock", l: "Stock" }, { k: "movements", l: "Stock movements" }].map((t) => (
          <button
            key={t.k}
            type="button"
            onClick={() => setTab(t.k)}
            className={`px-4 py-2 text-[12px] font-bold rounded-xl transition ${tab === t.k ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-stone-600"}`}
          >
            {t.l}
          </button>
        ))}
      </div>
      {tab === "stock" ? (
        <StockTab locked={locked} isSuperAdmin={isSuperAdmin} refreshKey={refreshKey} onTransfer={canTransfer ? () => setTransferOpen(true) : null} />
      ) : (
        <MovementsTab locked={locked} refreshKey={refreshKey} />
      )}
      {canTransfer && transferOpen && (
        <TransferModal open={transferOpen} isSuperAdmin={isSuperAdmin} onClose={() => setTransferOpen(false)} onDone={() => setRefreshKey((k) => k + 1)} />
      )}
    </div>
  );
}
