import { useRef, useState } from "react";
import { Plus, Search } from "lucide-react";
import { getPosProducts } from "../../services/billing";
import { useDebounced, useLoad } from "../../hooks/useLoad";
import { formatINR } from "../../utils/format";
import { INPUT } from "../common/styles";
import { Card, ErrorBox, Loading, Empty } from "../common/ui";

const RATE_LABELS = [
  ["gold_24k", "24K"],
  ["gold_22k", "22K"],
  ["gold_18k", "18K"],
  ["gold_14k", "14K"],
  ["silver", "Silver"],
];

/** Live-priced product search for the POS. `ready` = a branch is known. */
const same = (a, b) => a != null && b != null && String(a).trim().toLowerCase() === String(b).trim().toLowerCase();

export default function ProductPicker({ branchId, ready, onAdd, billItems = [] }) {
  const [search, setSearch] = useState("");
  const [scanMsg, setScanMsg] = useState(null); // { ok, text }
  const [scanning, setScanning] = useState(false);
  const inputRef = useRef(null);
  const debounced = useDebounced(search.trim(), 350);
  const { data, loading, error } = useLoad(
    () => (ready ? getPosProducts({ branch_id: branchId || undefined, search: debounced || undefined }) : Promise.resolve(null)),
    [branchId, ready, debounced],
  );
  const rates = data?.rates || {};
  const items = data?.items || [];

  const inBill = (id) => billItems.find((i) => i.product_id === id)?.quantity || 0;

  // Barcode scanners type the code and then press Enter. On Enter: an exact SKU / barcode / HUID
  // match (or the only result) goes straight into the bill and the box clears for the next scan.
  const onKeyDown = async (e) => {
    if (e.key !== "Enter" || !ready) return;
    e.preventDefault();
    const code = search.trim();
    if (!code || scanning) return;
    setScanning(true);
    try {
      const res = await getPosProducts({ branch_id: branchId || undefined, search: code });
      const list = res?.items || [];
      const exact = list.filter((p) => same(p.sku, code) || same(p.barcode, code) || same(p.huid, code));
      const pick = exact.length === 1 ? exact[0] : exact.length === 0 && list.length === 1 ? list[0] : null;
      if (!pick) {
        setScanMsg({ ok: false, text: list.length ? `${list.length} products match "${code}" — pick one below` : `No product for "${code}"` });
        return;
      }
      if (pick.stock <= 0) {
        setScanMsg({ ok: false, text: `${pick.name} is out of stock in this branch` });
        return;
      }
      if (inBill(pick.product_id) >= pick.stock) {
        setScanMsg({ ok: false, text: `Only ${pick.stock} of ${pick.name} in stock — all already in the bill` });
        return;
      }
      onAdd(pick);
      setSearch("");
      setScanMsg({ ok: true, text: `Added ${pick.name}` });
    } catch {
      setScanMsg({ ok: false, text: "Could not look up that code. Try again." });
    } finally {
      setScanning(false);
      inputRef.current?.focus();
    }
  };

  return (
    <Card
      title="Products"
      bodyClassName="p-4 flex flex-col gap-3"
      actions={
        <div className="hidden md:flex flex-wrap gap-1.5">
          {RATE_LABELS.map(([key, label]) =>
            rates[key] ? (
              <span key={key} className="px-2 py-0.5 rounded-md bg-[#FFF8EC] border border-[#F0D9A0] text-[10px] font-semibold text-[#8a6114]">
                {label} {formatINR(rates[key])}/g
              </span>
            ) : null,
          )}
        </div>
      }
    >
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          ref={inputRef}
          value={search}
          onChange={(e) => { setSearch(e.target.value); setScanMsg(null); }}
          onKeyDown={onKeyDown}
          placeholder="Search name, SKU, HUID or scan barcode (Enter adds to bill)"
          className={`${INPUT} pl-8`}
        />
      </div>
      {scanMsg && (
        <p className={`-mt-1 text-[11px] font-medium ${scanMsg.ok ? "text-emerald-600" : "text-red-500"}`}>{scanMsg.text}</p>
      )}
      {!ready ? (
        <Empty text="Select a branch to see products and stock" />
      ) : loading && !data ? (
        <Loading text="Loading products..." />
      ) : error ? (
        <ErrorBox message={error} />
      ) : items.length === 0 ? (
        <Empty text="No products found" />
      ) : (
        <div className="max-h-[420px] overflow-y-auto divide-y divide-[#F5F1EA] -mx-1">
          {items.map((p) => (
            <div key={p.product_id} className="flex items-center gap-3 px-1 py-2">
              <div className="flex-1 min-w-0">
                <p className="text-[12px] font-semibold text-stone-800 truncate">{p.name}</p>
                <p className="text-[10px] text-stone-400">
                  {[p.sku, p.price?.purity_label, `${Number(p.price?.weight_grams || 0).toFixed(3)} g`, p.huid && `HUID ${p.huid}`, p.barcode && `Barcode ${p.barcode}`].filter(Boolean).join(" · ")}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[12px] font-bold text-[#C8942E]">{formatINR(p.price?.total)}</p>
                <p className={`text-[10px] font-semibold ${p.stock > 0 ? "text-emerald-600" : "text-red-500"}`}>
                  {p.stock > 0 ? `${p.stock} in stock` : "Out of stock"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onAdd(p)}
                disabled={p.stock <= 0}
                title={p.stock <= 0 ? "No stock in this branch" : "Add to bill"}
                className="w-8 h-8 rounded-lg bg-yellow-600 hover:bg-yellow-700 text-white flex items-center justify-center disabled:opacity-40"
              >
                <Plus size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </Card>
  );
}
