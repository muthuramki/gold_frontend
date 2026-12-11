import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search } from "lucide-react";
import { getCatalogue, getCustomerCategories } from "../../services/customerPortal";
import { useDebounced, useLoad } from "../../hooks/useLoad";
import { assetUrl, formatGrams, formatINR, titleCase } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Empty, ErrorBox, Loading, PageHeader, Pager } from "../../Components/common/ui";

const PAGE_SIZE = 20;

export default function CustomerCatalogue() {
  const navigate = useNavigate();
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search.trim(), 350);
  const { data: categories } = useLoad(() => getCustomerCategories(), []);
  const { data, loading, error, reload } = useLoad(
    () => getCatalogue({ category: category || undefined, search: debounced || undefined, sort, page, page_size: PAGE_SIZE }),
    [category, debounced, sort, page],
  );
  const items = data?.items || [];

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="Jewellery catalogue" subtitle="Prices are live at today's rate, including VA, making and 3% GST" />
      <div className="flex flex-wrap gap-2">
        {[{ name: "", count: null }, ...(categories || [])].map((c) => (
          <button
            key={c.name || "all"}
            type="button"
            onClick={() => { setCategory(c.name); setPage(1); }}
            className={`h-8 px-4 rounded-full text-[11px] font-semibold border transition ${category === c.name ? "bg-[#C8942E] text-white border-[#C8942E]" : "bg-white text-[#8A8A8A] border-[#E8E3D8] hover:border-[#C8942E]"}`}
          >
            {c.name ? `${titleCase(c.name)} (${c.count})` : "All"}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <div className="relative w-full md:w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
          <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Search jewellery" className={`${INPUT} pl-8`} />
        </div>
        <select value={sort} onChange={(e) => { setSort(e.target.value); setPage(1); }} className={`${INPUT} w-44`}>
          <option value="newest">Newest</option>
          <option value="price_asc">Price: low to high</option>
          <option value="price_desc">Price: high to low</option>
        </select>
      </div>

      {loading && !data ? (
        <Loading text="Loading products..." />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <Empty text="No products found" />
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {items.map((p) => (
            <button type="button" key={p.product_id} onClick={() => navigate(`/customer/products/${p.product_id}`)} className="text-left bg-white border border-[#E9E3D8] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all">
              <div className="h-36 bg-[#F5ECD8] flex items-center justify-center">
                {p.image_url ? <img src={assetUrl(p.image_url)} alt={p.name} className="w-full h-full object-cover" /> : <span className="text-3xl">💍</span>}
              </div>
              <div className="px-3 py-3 flex flex-col gap-1">
                <p className="text-[12px] font-semibold text-stone-800 line-clamp-2">{p.name}</p>
                <p className="text-[10px] text-stone-400">{p.purity} · {formatGrams(p.weight_grams)}</p>
                <p className="text-[16px] font-bold text-[#C8942E]">{formatINR(p.price)}</p>
                <span className={`self-start px-2 py-0.5 rounded-md text-[9px] font-semibold ${p.in_stock ? "bg-[#E9F8EF] text-[#2A9A58]" : "bg-[#FFF1D7] text-[#D18E00]"}`}>
                  {p.in_stock ? "Available" : "On order"}
                </span>
              </div>
            </button>
          ))}
        </div>
      )}
      <div className="bg-white rounded-2xl border border-[#EDE8DF]">
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />
      </div>
    </div>
  );
}
