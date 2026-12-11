import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, ShoppingBag } from "lucide-react";
import { toggleWishlist } from "../../services/customerPortal";
import { addToCart } from "../../utils/cart";
import { apiError, assetUrl, formatGrams, formatINR } from "../../utils/format";

/** Wishlist heart; calls onChange(in_wishlist) after the server confirms. */
export function WishlistButton({ productId, active, onChange, size = 16, className = "" }) {
  const [busy, setBusy] = useState(false);
  const click = async (e) => {
    e.stopPropagation();
    if (busy) return;
    try {
      setBusy(true);
      const res = await toggleWishlist(productId);
      onChange?.(Boolean(res.in_wishlist));
    } catch (err) {
      window.alert(apiError(err, "Could not update your wishlist"));
    } finally {
      setBusy(false);
    }
  };
  return (
    <button
      type="button"
      onClick={click}
      disabled={busy}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      title={active ? "Remove from wishlist" : "Add to wishlist"}
      className={`w-8 h-8 rounded-full bg-white/90 shadow flex items-center justify-center transition hover:scale-105 disabled:opacity-60 ${className}`}
    >
      <Heart size={size} className={active ? "fill-red-500 text-red-500" : "text-stone-500"} />
    </button>
  );
}

/** Catalogue card. `product` = ProductCard from /customer/products. */
export default function ProductTile({ product: p, onWishlistChange }) {
  const navigate = useNavigate();
  const [added, setAdded] = useState(false);
  const add = (e) => {
    e.stopPropagation();
    addToCart(p);
    setAdded(true);
    setTimeout(() => setAdded(false), 1500);
  };
  return (
    <div
      role="button"
      tabIndex={0}
      onClick={() => navigate(`/customer/products/${p.product_id}`)}
      onKeyDown={(e) => e.key === "Enter" && navigate(`/customer/products/${p.product_id}`)}
      className="text-left bg-white border border-[#E9E3D8] rounded-2xl overflow-hidden shadow-sm hover:shadow-md hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col"
    >
      <div className="relative h-36 bg-[#F5ECD8] flex items-center justify-center">
        {p.image_url ? <img src={assetUrl(p.image_url)} alt={p.name} className="w-full h-full object-cover" /> : <span className="text-3xl">💍</span>}
        <WishlistButton productId={p.product_id} active={p.in_wishlist} onChange={(v) => onWishlistChange?.(p.product_id, v)} className="absolute top-2 right-2" />
      </div>
      <div className="px-3 py-3 flex flex-col gap-1 flex-1">
        <p className="text-[12px] font-semibold text-stone-800 line-clamp-2">{p.name}</p>
        <p className="text-[10px] text-stone-400">{p.purity} · {formatGrams(p.weight_grams)}</p>
        <p className="text-[16px] font-bold text-[#C8942E]">{formatINR(p.price)}</p>
        <div className="flex items-center justify-between gap-2 mt-auto pt-1">
          {p.in_stock === null || p.in_stock === undefined ? <span /> : (
            <span className={`px-2 py-0.5 rounded-md text-[9px] font-semibold ${p.in_stock ? "bg-[#E9F8EF] text-[#2A9A58]" : "bg-[#FFF1D7] text-[#D18E00]"}`}>
              {p.in_stock ? "Available" : "On order"}
            </span>
          )}
          <button
            type="button"
            onClick={add}
            className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold transition ${added ? "bg-emerald-600 text-white" : "bg-[#fff8e8] border border-[#f5d683] text-[#6b3f00] hover:bg-[#fdeec4]"}`}
          >
            <ShoppingBag size={12} /> {added ? "Added" : "Add"}
          </button>
        </div>
      </div>
    </div>
  );
}
