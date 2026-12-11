// Cart (localStorage) -> reserve for pickup at a branch (POST /customer/bookings).
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Minus, Plus, Trash2 } from "lucide-react";
import { createBooking, getCustomerBranches } from "../../services/customerPortal";
import { clearCart, removeFromCart, setCartQuantity, useCart } from "../../utils/cart";
import { useLoad } from "../../hooks/useLoad";
import { apiError, assetUrl, formatGrams, formatINR } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Field, PageHeader } from "../../Components/common/ui";

export default function Cart() {
  const navigate = useNavigate();
  const items = useCart();
  const { data: branches, loading: branchesLoading, error: branchesError, reload: reloadBranches } = useLoad(() => getCustomerBranches(), []);
  const [branchId, setBranchId] = useState("");
  const [notes, setNotes] = useState("");
  const [placing, setPlacing] = useState(false);
  const [error, setError] = useState("");

  const primary = (branches || []).find((b) => b.is_primary) || (branches || [])[0];
  const selectedBranch = branchId || (primary ? String(primary.branch_id) : "");
  const total = items.reduce((sum, i) => sum + Number(i.price || 0) * i.quantity, 0);
  const count = items.reduce((n, i) => n + i.quantity, 0);

  const place = async () => {
    if (!selectedBranch) return setError("Choose the branch where you will pick up the jewellery");
    try {
      setPlacing(true);
      setError("");
      await createBooking({
        branch_id: Number(selectedBranch),
        items: items.map((i) => ({ product_id: i.product_id, quantity: i.quantity })),
        notes: notes.trim() || undefined,
      });
      clearCart();
      navigate("/customer/bookings", { replace: true, state: { placed: true } });
    } catch (err) {
      setError(apiError(err, "Could not place the booking"));
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="My cart" subtitle="Reserve jewellery online and pay at the branch when you pick it up" />
      {items.length === 0 ? (
        <Card>
          <Empty text="Your cart is empty" />
          <div className="flex justify-center pb-4"><Button onClick={() => navigate("/customer/products")}>Browse jewellery</Button></div>
        </Card>
      ) : (
        <div className="grid xl:grid-cols-[1fr_360px] gap-4 items-start">
          <Card title={`${count} item${count === 1 ? "" : "s"}`} actions={<button type="button" onClick={() => window.confirm("Remove all items from the cart?") && clearCart()} className="text-[11px] font-bold text-red-600">Clear cart</button>} bodyClassName="p-0">
            {items.map((i) => (
              <div key={i.product_id} className="flex items-center gap-4 px-5 py-4 border-b border-[#F5F1EA] last:border-0">
                <button type="button" onClick={() => navigate(`/customer/products/${i.product_id}`)} className="w-16 h-16 rounded-xl bg-[#F5ECD8] overflow-hidden flex items-center justify-center shrink-0">
                  {i.image_url ? <img src={assetUrl(i.image_url)} alt={i.name} className="w-full h-full object-cover" /> : <span className="text-2xl">💍</span>}
                </button>
                <div className="flex-1 min-w-0">
                  <p className="text-[13px] font-semibold text-stone-800 truncate">{i.name}</p>
                  <p className="text-[11px] text-stone-400">{i.purity} · {formatGrams(i.weight_grams)} · {formatINR(i.price)} each</p>
                </div>
                <div className="flex items-center gap-1">
                  <button type="button" onClick={() => setCartQuantity(i.product_id, i.quantity - 1)} className="w-7 h-7 rounded-lg border border-[#E7E0D3] flex items-center justify-center hover:bg-amber-50" aria-label="Decrease"><Minus size={12} /></button>
                  <span className="w-8 text-center text-[13px] font-bold">{i.quantity}</span>
                  <button type="button" onClick={() => setCartQuantity(i.product_id, i.quantity + 1)} disabled={i.quantity >= 10} className="w-7 h-7 rounded-lg border border-[#E7E0D3] flex items-center justify-center hover:bg-amber-50 disabled:opacity-40" aria-label="Increase"><Plus size={12} /></button>
                </div>
                <p className="w-28 text-right text-[13px] font-bold">{formatINR(Number(i.price || 0) * i.quantity)}</p>
                <button type="button" onClick={() => removeFromCart(i.product_id)} className="text-stone-400 hover:text-red-600" aria-label="Remove"><Trash2 size={15} /></button>
              </div>
            ))}
          </Card>

          <Card title="Reserve for pickup">
            <div className="flex flex-col gap-4">
              <Field label="Pickup branch">
                {branchesError ? (
                  <ErrorBox message={branchesError} onRetry={reloadBranches} />
                ) : (
                  <select className={INPUT} value={selectedBranch} onChange={(e) => setBranchId(e.target.value)} disabled={branchesLoading}>
                    {branchesLoading && <option value="">Loading branches…</option>}
                    {(branches || []).map((b) => (
                      <option key={b.branch_id} value={b.branch_id}>{b.name}{b.is_primary ? " (your branch)" : ""}</option>
                    ))}
                  </select>
                )}
              </Field>
              {(() => {
                const b = (branches || []).find((x) => String(x.branch_id) === selectedBranch);
                return b ? (
                  <p className="text-[11px] text-stone-500 flex gap-1.5"><MapPin size={13} className="shrink-0 mt-0.5 text-[#C8942E]" />{[b.address, b.phone].filter(Boolean).join(" · ") || b.name}</p>
                ) : null;
              })()}
              <Field label="Notes for the shop (optional)">
                <textarea className={`${INPUT} h-20 py-2`} maxLength={500} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Size, preferred pickup time…" />
              </Field>
              <div className="border-t border-[#F2EDE4] pt-3 flex justify-between text-[14px] font-bold">
                <span>Estimated total</span>
                <span>{formatINR(total)}</span>
              </div>
              <p className="text-[11px] text-stone-400 -mt-2">Includes VA, making and 3% GST at today's rate. Final price is billed at the counter on pickup day.</p>
              <ErrorBox message={error} />
              <Button onClick={place} disabled={placing || !selectedBranch}>{placing ? "Placing booking..." : "Reserve for pickup"}</Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
