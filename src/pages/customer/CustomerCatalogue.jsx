import { useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Search, ShoppingBag } from "lucide-react";
import { getCatalogue, getCustomerCategories } from "../../services/customerPortal";
import { useDebounced, useLoad } from "../../hooks/useLoad";
import { titleCase } from "../../utils/format";
import { useCart } from "../../utils/cart";
import { INPUT } from "../../Components/common/styles";
import { Button, Empty, ErrorBox, Loading, PageHeader, Pager } from "../../Components/common/ui";
import ProductTile from "../../Components/customer/ProductTile";

const PAGE_SIZE = 20;

export default function CustomerCatalogue() {
  const navigate = useNavigate();
  const [category, setCategory] = useState("");
  const [searchParams] = useSearchParams();
  const urlSearch = searchParams.get("search") || "";
  const [search, setSearch] = useState(urlSearch);
  const [lastUrlSearch, setLastUrlSearch] = useState(urlSearch);
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  // the header search box navigates here with ?search=
  if (urlSearch !== lastUrlSearch) {
    setLastUrlSearch(urlSearch);
    setSearch(urlSearch);
    setPage(1);
  }
  const debounced = useDebounced(search.trim(), 350);
  const { data: categories } = useLoad(() => getCustomerCategories(), []);
  const cart = useCart();
  const cartCount = cart.reduce((n, i) => n + i.quantity, 0);
  const { data, loading, error, reload, setData } = useLoad(
    () => getCatalogue({ category: category || undefined, search: debounced || undefined, sort, page, page_size: PAGE_SIZE }),
    [category, debounced, sort, page],
  );
  const items = data?.items || [];
  const onWishlistChange = (productId, inWishlist) =>
    setData({ ...data, items: items.map((p) => (p.product_id === productId ? { ...p, in_wishlist: inWishlist } : p)) });

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title="Jewellery catalogue"
        subtitle="Prices are live at today's rate, including VA, making and 3% GST"
        actions={<Button variant="outline" onClick={() => navigate("/customer/cart")}><ShoppingBag size={14} /> Cart{cartCount ? ` (${cartCount})` : ""}</Button>}
      />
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
            <ProductTile key={p.product_id} product={p} onWishlistChange={onWishlistChange} />
          ))}
        </div>
      )}
      <div className="bg-white rounded-2xl border border-[#EDE8DF]">
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />
      </div>
    </div>
  );
}
