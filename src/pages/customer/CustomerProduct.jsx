import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { getCatalogueProduct } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { assetUrl, formatGrams, formatINR, titleCase } from "../../utils/format";
import { Button, Card, ErrorBox, Loading, PageHeader } from "../../Components/common/ui";
import { WishlistButton } from "../../Components/customer/ProductTile";
import { addToCart, useCart } from "../../utils/cart";

function Row({ label, value, strong }) {
  return (
    <div className={`flex justify-between text-[12px] py-0.5 ${strong ? "font-bold text-stone-900 border-t border-[#F2EDE4] pt-2 mt-1 text-[14px]" : "text-stone-600"}`}>
      <span>{label}</span>
      <span>{formatINR(value)}</span>
    </div>
  );
}

export default function CustomerProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: p, loading, error, reload, setData } = useLoad(() => getCatalogueProduct(id), [id]);
  const b = p?.price_breakdown || {};
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);
  const cart = useCart();
  const inCart = cart.find((i) => String(i.product_id) === String(id));
  const add = () => {
    addToCart(p, qty);
    setAdded(true);
  };

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title={p?.name || "Product"}
        subtitle={p ? `${titleCase(p.category)} · ${p.purity}${p.huid ? ` · HUID ${p.huid}` : ""}` : ""}
        actions={<Button variant="outline" onClick={() => navigate("/customer/products")}><ArrowLeft size={14} /> Catalogue</Button>}
      />
      {loading && !p ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : p ? (
        <div className="grid lg:grid-cols-2 gap-4 items-start">
          <Card bodyClassName="p-4">
            <div className="h-80 rounded-xl bg-[#F5ECD8] overflow-hidden flex items-center justify-center">
              {p.image_url ? <img src={assetUrl(p.image_url)} alt={p.name} className="w-full h-full object-cover" /> : <span className="text-6xl">💍</span>}
            </div>
            {p.description && <p className="mt-3 text-[12px] text-stone-600">{p.description}</p>}
          </Card>
          <div className="flex flex-col gap-4">
            <Card bodyClassName="p-5 flex flex-col gap-3">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-stone-400">Today's price</p>
                  <p className="text-2xl font-black text-[#C8942E]">{formatINR(b.total ?? p.price)}</p>
                  <p className="text-[11px] text-stone-500">{p.purity} · {formatGrams(p.weight_grams)}{p.sku ? ` · ${p.sku}` : ""}</p>
                </div>
                <WishlistButton productId={p.product_id} active={p.in_wishlist} onChange={(v) => setData({ ...p, in_wishlist: v })} size={18} className="border border-[#EDE8DF]" />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <select value={qty} onChange={(e) => { setQty(Number(e.target.value)); setAdded(false); }} className="h-9 border border-[#ECECEC] rounded-[10px] px-2 text-[12px]" aria-label="Quantity">
                  {[1, 2, 3, 4, 5].map((n) => <option key={n} value={n}>Qty {n}</option>)}
                </select>
                <Button onClick={add}><ShoppingBag size={14} /> Add to cart</Button>
                {(added || inCart) && (
                  <Button variant="outline" onClick={() => navigate("/customer/cart")}>Go to cart{inCart ? ` (${inCart.quantity})` : ""}</Button>
                )}
              </div>
              <p className="text-[11px] text-stone-400">Reserve online and pay at the branch when you pick it up. The final bill uses the rate on the day of purchase.</p>
            </Card>
            <Card title="Price breakdown (today)">
              <Row label={`Metal value (${formatGrams(b.weight_grams)} @ ${formatINR(b.rate_per_gram)}/g)`} value={b.metal_value} />
              <Row label={`Wastage / VA (${b.wastage_percent ?? 0}%)`} value={b.wastage_amount} />
              <Row label="Making charges" value={b.making_charge_amount} />
              <Row label="CGST 1.5%" value={b.cgst_amount} />
              <Row label="SGST 1.5%" value={b.sgst_amount} />
              <Row label="Total" value={b.total ?? p.price} strong />
            </Card>
            <Card title="Available at">
              {(p.available_at || []).length === 0 ? (
                <p className="text-[12px] text-stone-400">Currently not in stock at any branch. Please contact the shop to order.</p>
              ) : (
                p.available_at.map((a) => (
                  <div key={a.branch_id} className="flex justify-between text-[12px] py-1">
                    <span>{a.name}</span>
                    <span className="font-semibold text-emerald-700">{a.quantity} available</span>
                  </div>
                ))
              )}
            </Card>
          </div>
        </div>
      ) : null}
    </div>
  );
}
