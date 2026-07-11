// ── Data lives here ──────────────────────────────────────────────────────────
const PRODUCTS = [
  { name: "Kundan Bridal Necklace", sub: "22KT Gold · Bridal",        price: "₹1,24,000", sold: "42 sold" },
  { name: "Diamond Solitaire Ring", sub: "18KT White Gold · Ring",    price: "₹86,500",   sold: "31 sold" },
  { name: "Temple Jewellery Set",   sub: "22KT Gold · Set",           price: "₹2,18,000", sold: "27 sold" },
  { name: "Pearl Drop Earrings",    sub: "Sterling Silver · Earring", price: "₹14,800",   sold: "21 sold" },
];

// ── Sub-component ────────────────────────────────────────────────────────────
function ProductItem({ name, sub, price, sold }) {
  return (
    <div className="bg-amber-50 rounded-xl px-4 py-3.5 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-xs font-extrabold text-stone-800 whitespace-nowrap">{name}</p>
        <p className="text-[10px] font-medium text-stone-400 mt-0.5 whitespace-nowrap">{sub}</p>
      </div>
      <div className="text-right shrink-0">
        <p className="text-xs font-extrabold text-yellow-600 leading-none whitespace-nowrap">{price}</p>
        <p className="text-[10px] font-medium text-stone-400 mt-1.5 whitespace-nowrap">{sold}</p>
      </div>
    </div>
  );
}

// ── Export: renders full products card ───────────────────────────────────────
export default function ProductRow() {
  return (
    <div className="bg-white rounded-2xl border border-amber-100 px-6 py-6 shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-base font-extrabold text-stone-800">Top Selling Products</h2>
          <p className="text-xs font-medium text-stone-400 mt-1">Best performers this month</p>
        </div>
        <button className="text-xs font-extrabold text-yellow-600 border border-amber-200 px-4 py-2 rounded-xl hover:bg-amber-50 transition-colors">
          + New Product
        </button>
      </div>
      <div className="flex flex-col gap-3">
        {PRODUCTS.map((product, i) => (
          <ProductItem key={i} {...product} />
        ))}
      </div>
    </div>
  );
}