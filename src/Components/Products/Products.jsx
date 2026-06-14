import { useState } from "react";
import { useNavigate } from "react-router-dom";
import FilterIcon from "../../assets/Icon/Hamburger.svg";

// ── Data ─────────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { id: "all",     label: "All (284)" },
  { id: "22kt",    label: "22KT Gold (120)" },
  { id: "18kt",    label: "18KT Gold (64)" },
  { id: "diamond", label: "Diamond (38)" },
  { id: "silver",  label: "Silver (62)" },
];

const PRODUCTS = [
  {
    id: 1,
    name: "Kundan Bridal Necklace",
    type: "22KT Gold Bridal",
    sku: "SKU-001",
    price: "₹1,24,000",
    sold: "42 sold this month",
    stock: "In Stock",
    weight: "48g",
    making: "12%",
    badge: "BEST SELLER",
    category: "22kt",
  },
  {
    id: 2,
    name: "Diamond Solitaire Ring",
    type: "18KT White Gold Ring",
    sku: "SKU-042",
    price: "₹86,500",
    sold: "34 sold this month",
    stock: "In Stock",
    weight: "8g",
    making: "0.5 carat diamond",
    category: "18kt",
  },
  {
    id: 3,
    name: "Temple Jewellery Set",
    type: "22KT Gold Set",
    sku: "SKU-015",
    price: "₹2,18,000",
    sold: "27 sold this month",
    stock: "In Stock",
    weight: "120g",
    making: "8%",
    category: "22kt",
  },
  {
    id: 4,
    name: "Pearl Drop Earrings",
    type: "Sterling Silver Earrings",
    sku: "SKU-077",
    price: "₹14,800",
    sold: "21 sold this month",
    stock: "Low Stock",
    weight: "12g",
    making: "N/A",
    category: "silver",
  },
  {
    id: 5,
    name: "Gold Kada Bangle",
    type: "22KT Gold Bangle",
    sku: "SKU-031",
    price: "₹68,200",
    sold: "19 sold this month",
    stock: "In Stock",
    weight: "13g",
    making: "10%",
    category: "22kt",
  },
];

// ── Page ──────────────────────────────────────────────────────────────────────
export default function ProductsPage() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState("all");
  const [search, setSearch] = useState("");

  const filtered = PRODUCTS.filter((p) => {
    const matchCat = activeCategory === "all" || p.category === activeCategory;
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.sku.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-5">

        {/* ── Header ── */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">Products</h1>
            <p className="text-xs font-medium text-stone-400 mt-1">
              All jewellery items and inventory
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors shadow-sm">
              <img src={FilterIcon} alt="Filter" className="w-4 h-4" />
              Filter
            </button>
            <button
              onClick={() => navigate("/products/add")}
              className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm"
            >
              + Add Product
            </button>
          </div>
        </div>

        {/* ── Category Pills ── */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveCategory(item.id)}
              className={`h-8 px-4 rounded-full text-[10px] font-semibold border transition ${
                activeCategory === item.id
                  ? "bg-[#C8942E] text-white border-[#C8942E]"
                  : "bg-white text-[#8A8A8A] border-[#E8E3D8] hover:border-[#C8942E] hover:text-[#C8942E]"
              }`}
            >
              {item.label}
            </button>
          ))}
        </div>

        {/* ── Search + Sort/Export toolbar ── */}
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
          {/* Search */}
          <div className="relative w-full lg:w-[340px]">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 text-[#B5B5B5]"
              width="14" height="14" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products..."
              className="w-full h-10 bg-white border border-[#E8E2D8] rounded-xl pl-9 pr-4 text-[12px] outline-none placeholder:text-[#B5B5B5] focus:border-[#C8942E] transition-colors"
            />
          </div>

          {/* Sort + Export */}
          <div className="flex items-center gap-2">
            <button className="h-10 px-4 rounded-xl bg-white border border-[#E5DED2] text-[11px] font-medium text-[#666] hover:bg-[#FAF8F3] transition">
              Sort By
            </button>
            <button className="h-10 px-4 rounded-xl bg-[#C8942E] text-white text-[11px] font-medium hover:bg-[#B78525] transition">
              Export
            </button>
          </div>
        </div>

        {/* ── Product Grid ── */}
        {filtered.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
            {filtered.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <p className="text-[#C8942E] text-4xl mb-3">💎</p>
            <p className="text-sm font-semibold text-stone-500">No products found</p>
            <p className="text-xs text-stone-400 mt-1">Try a different category or search term</p>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Product Card ──────────────────────────────────────────────────────────────
function ProductCard({ product }) {
  return (
    <div className="bg-white border border-[#E9E3D8] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
      {/* Image placeholder */}
      <div className="relative h-[130px] bg-[#F5ECD8]">
        {product.badge && (
          <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-[#C8942E] text-white text-[8px] font-bold tracking-wide">
            {product.badge}
          </span>
        )}
      </div>

      {/* Content */}
      <div className="px-3 py-3 flex flex-col gap-1.5">
        {/* Name */}
        <h3 className="text-[12px] font-semibold text-[#2C2C2C] leading-[16px]">
          {product.name}
        </h3>

        {/* Type · SKU */}
        <p className="text-[9px] text-[#A3A3A3]">
          {product.type} · {product.sku}
        </p>

        {/* Price */}
        <p className="text-[18px] font-bold text-[#C8942E] mt-1">
          {product.price}
        </p>

        {/* Sold + Stock badge */}
        <div className="flex items-center justify-between mt-1">
          <span className="text-[9px] text-[#A0A0A0]">{product.sold}</span>
          <span
            className={`px-2 py-0.5 rounded-md text-[8px] font-semibold ${
              product.stock === "In Stock"
                ? "bg-[#E9F8EF] text-[#2A9A58]"
                : "bg-[#FFF1D7] text-[#D18E00]"
            }`}
          >
            {product.stock}
          </span>
        </div>

        {/* Weight + Making */}
        <div className="border-t border-[#F0ECE3] pt-2 flex items-center justify-between">
          <span className="text-[9px] text-[#A0A0A0]">
            Weight: <span className="text-[10px] font-medium text-[#666]">{product.weight}</span>
          </span>
          <span className="text-[9px] text-[#A0A0A0]">
            Making: <span className="text-[10px] font-medium text-[#666]">{product.making}</span>
          </span>
        </div>
      </div>
    </div>
  );
}