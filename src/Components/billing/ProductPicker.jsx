import { useState } from "react";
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
export default function ProductPicker({ branchId, ready, onAdd }) {
  const [search, setSearch] = useState("");
  const debounced = useDebounced(search.trim(), 350);
  const { data, loading, error } = useLoad(
    () => (ready ? getPosProducts({ branch_id: branchId || undefined, search: debounced || undefined }) : Promise.resolve(null)),
    [branchId, ready, debounced],
  );
  const rates = data?.rates || {};
  const items = data?.items || [];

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
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, SKU, HUID or barcode" className={`${INPUT} pl-8`} />
      </div>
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
                  {[p.sku, p.price?.purity_label, `${Number(p.price?.weight_grams || 0).toFixed(3)} g`, p.huid && `HUID ${p.huid}`].filter(Boolean).join(" · ")}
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
