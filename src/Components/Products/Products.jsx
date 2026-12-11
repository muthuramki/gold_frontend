import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import FilterIcon from "../../assets/Icon/Hamburger.svg"
import { getProductCategories, getProducts } from "../../services/products"
import { assetUrl } from "../../utils/format"

export default function ProductsPage() {
  const navigate = useNavigate()
  const [activeCategory, setActiveCategory] = useState("all")
  const [search, setSearch] = useState("")
  const [categories, setCategories] = useState([{ id: "all", label: "All (0)" }])
  const [products, setProducts] = useState([])
  const [pagination, setPagination] = useState({ total: 0, page: 1, page_size: 20, total_pages: 0 })
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")


  useEffect(() => {
    const loadProductsPage = async () => {
      try {
        setLoading(true)
        setError("")
        const [categoryRows, productPayload] = await Promise.all([
          getProductCategories(),
          getProducts({
            category: activeCategory,
            search,
            page: pagination.page,
            page_size: pagination.page_size,
          }),
        ])

        const dynamicCategories = [
          { id: "all", label: `All (${(categoryRows || []).reduce((sum, row) => sum + Number(row.count || 0), 0)})` },
          ...(categoryRows || []).map((row) => ({ id: String(row.name || "other").toLowerCase(), label: `${row.name} (${row.count})` })),
        ]
        setCategories(dynamicCategories)

        setProducts((productPayload?.products || []).map((item) => ({
          id: item.product_id,
          name: item.name,
          type: item.category,
          sku: item.sku_code || "-",
          price: new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" }).format(Number(item.price || 0)),
          image: item.image_url ? assetUrl(item.image_url) : "",
          sold: `${item.units_sold_month || 0} sold this month`,
          stock: item.stock_status === "LOW_STOCK" ? "Low Stock" : "In Stock",
          weight: `${item.weight || 0}g`,
          making: `${item.making_charge_percent || 0}%`,
          badge: item.is_best_seller ? "BEST SELLER" : null,
        })))

        setPagination((prev) => ({
          ...prev,
          total: Number(productPayload?.total || 0),
          page: Number(productPayload?.page || prev.page),
          page_size: Number(productPayload?.page_size || prev.page_size),
          total_pages: Number(productPayload?.total_pages || 0),
        }))
      } catch {
        setError("Unable to load products")
      } finally {
        setLoading(false)
      }
    }
    loadProductsPage()
  }, [activeCategory, search, pagination.page, pagination.page_size])

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-7xl mx-auto flex flex-col gap-5">
        <div className="flex items-start justify-between">
          <div><h1 className="text-xl font-extrabold text-stone-800">Products</h1><p className="text-xs font-medium text-stone-400 mt-1">All jewellery items and inventory</p></div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors shadow-sm"><img src={FilterIcon} alt="Filter" className="w-4 h-4" />Filter</button>
            <button onClick={() => navigate("/products/add")} className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm">+ Add Product</button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button key={item.id} onClick={() => { setActiveCategory(item.id); setPagination((p) => ({ ...p, page: 1 })) }} className={`h-8 px-4 rounded-full text-[10px] font-semibold border transition ${activeCategory === item.id ? "bg-[#C8942E] text-white border-[#C8942E]" : "bg-white text-[#8A8A8A] border-[#E8E3D8] hover:border-[#C8942E] hover:text-[#C8942E]"}`}>{item.label}</button>
          ))}
        </div>

        <div className="relative w-full lg:w-[340px]">
          <input type="text" value={search} onChange={(e) => { setSearch(e.target.value); setPagination((p) => ({ ...p, page: 1 })) }} placeholder="Search products..." className="w-full h-10 bg-white border border-[#E8E2D8] rounded-xl pl-4 pr-4 text-[12px] outline-none placeholder:text-[#B5B5B5] focus:border-[#C8942E] transition-colors" />
        </div>

        {error && <p className="text-sm text-red-600">{error}</p>}
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">{Array.from({ length: 5 }).map((_, idx) => <div key={idx} className="h-64 rounded-2xl bg-amber-50 animate-pulse" />)}</div>
        ) : products.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">{products.map((product) => <ProductCard key={product.id} product={product} onOpen={() => navigate(`/products/${product.id}`)} />)}</div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center"><p className="text-[#C8942E] text-4xl mb-3">💎</p><p className="text-sm font-semibold text-stone-500">No products found</p></div>
        )}

        <div className="flex items-center justify-between px-1">
          <p className="text-[10px] text-[#A5A5A5]">
            Showing {products.length === 0 ? 0 : (pagination.page - 1) * pagination.page_size + 1}
            {" - "}
            {(pagination.page - 1) * pagination.page_size + products.length} of {pagination.total} products
          </p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPagination((p) => ({ ...p, page: Math.max(1, p.page - 1) }))} disabled={pagination.page <= 1} className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40">‹</button>
            <span className="px-2 text-[11px] font-bold text-[#808080]">{pagination.page} / {pagination.total_pages || 1}</span>
            <button onClick={() => setPagination((p) => ({ ...p, page: Math.min(p.total_pages || 1, p.page + 1) }))} disabled={pagination.page >= (pagination.total_pages || 1)} className="w-7 h-7 rounded-lg border border-[#E7E0D3] text-[#A0A0A0] text-sm hover:bg-amber-50 disabled:opacity-40">›</button>
          </div>
        </div>
      </div>
    </div>
  )
}

function ProductCard({ product, onOpen }) {
  return (
    <div role="button" tabIndex={0} onClick={onOpen} onKeyDown={(e) => e.key === "Enter" && onOpen()} className="bg-white border border-[#E9E3D8] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer">
      <div className="relative h-[130px] bg-[#F5ECD8]">{product.image && <img src={product.image} alt={product.name} className="w-full h-full object-cover" />}{product.badge && <span className="absolute top-2 left-2 px-2 py-1 rounded-md bg-[#C8942E] text-white text-[8px] font-bold tracking-wide">{product.badge}</span>}</div>
      <div className="px-3 py-3 flex flex-col gap-1.5">
        <h3 className="text-[12px] font-semibold text-[#2C2C2C] leading-[16px]">{product.name}</h3>
        <p className="text-[9px] text-[#A3A3A3]">{product.type} · {product.sku}</p>
        <p className="text-[18px] font-bold text-[#C8942E] mt-1">{product.price}</p>
        <div className="flex items-center justify-between mt-1">
          <span className="text-[9px] text-[#A0A0A0]">{product.sold}</span>
          <span className={`px-2 py-0.5 rounded-md text-[8px] font-semibold ${product.stock === "In Stock" ? "bg-[#E9F8EF] text-[#2A9A58]" : "bg-[#FFF1D7] text-[#D18E00]"}`}>{product.stock}</span>
        </div>
        <div className="border-t border-[#F0ECE3] pt-2 flex items-center justify-between">
          <span className="text-[9px] text-[#A0A0A0]">Weight: <span className="text-[10px] font-medium text-[#666]">{product.weight}</span></span>
          <span className="text-[9px] text-[#A0A0A0]">Making: <span className="text-[10px] font-medium text-[#666]">{product.making}</span></span>
        </div>
      </div>
    </div>
  )
}
