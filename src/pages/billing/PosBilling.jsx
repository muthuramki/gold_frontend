import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { Minus, Plus, Trash2 } from "lucide-react";
import { createInvoice, getQuote } from "../../services/billing";
import { getEnrollments } from "../../services/enrollments";
import { useDebounced, useLoad } from "../../hooks/useLoad";
import { apiError, formatINR } from "../../utils/format";
import { isBranchLocked } from "../../utils/staffScope";
import { INPUT } from "../../Components/common/styles";
import { Button, Card, ErrorBox, Field, PageHeader } from "../../Components/common/ui";
import BranchSelect from "../../Components/common/BranchSelect";
import CustomerPicker from "../../Components/billing/CustomerPicker";
import ProductPicker from "../../Components/billing/ProductPicker";
import OldGoldRows from "../../Components/billing/OldGoldRows";
import PaymentRows, { RAZORPAY_MODE } from "../../Components/billing/PaymentRows";
import QuoteSummary from "../../Components/billing/QuoteSummary";

/** Prefill from a mobile-app booking passed via navigate("/billing", { state: { booking } }). */
function initialFromBooking(booking) {
  if (!booking) return { customer: null, branchId: null, items: [], bookingId: null };
  return {
    customer: booking.customer_id ? { customer_id: booking.customer_id, customer_name: booking.customer_name, phone: booking.customer_phone } : null,
    branchId: booking.branch_id || null,
    items: (booking.items || []).map((i) => ({ product_id: i.product_id, name: i.name, quantity: Number(i.quantity || 1), stock: null })),
    bookingId: booking.booking_id,
  };
}

export default function PosBilling() {
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((s) => s.auth.user);
  const locked = isBranchLocked(user);
  const booking = location.state?.booking;
  const [init] = useState(() => initialFromBooking(booking));

  const [branchId, setBranchId] = useState(init.branchId);
  const [customer, setCustomer] = useState(init.customer);
  const [items, setItems] = useState(init.items);
  const [oldGold, setOldGold] = useState([]);
  const [discount, setDiscount] = useState("");
  const [redeemId, setRedeemId] = useState("");
  const [payments, setPayments] = useState([{ payment_mode: "cash", amount: "", reference: "" }]);
  const [notes, setNotes] = useState(booking ? `Booking ${booking.booking_number}` : "");
  const [quote, setQuote] = useState(null);
  const [quoteState, setQuoteState] = useState({ loading: false, error: "" });
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");

  const branchReady = locked || Boolean(branchId);

  // Completed (matured) schemes of the selected customer, for redemption.
  const { data: matured } = useLoad(
    () => (customer ? getEnrollments({ customer_id: customer.customer_id, status: "completed", page_size: 50 }) : Promise.resolve(null)),
    [customer?.customer_id],
  );

  const bill = useMemo(
    () => ({
      branch_id: locked ? undefined : branchId,
      items: items.map((i) => ({ product_id: i.product_id, quantity: Number(i.quantity) || 1 })),
      old_gold: oldGold
        .filter((o) => Number(o.gross_weight) > 0)
        .map((o) => ({
          description: o.description || "Old gold",
          gross_weight: Number(o.gross_weight),
          deduction_percent: Number(o.deduction_percent || 0),
          purity: o.purity,
        })),
      discount_amount: Number(discount || 0),
      redeem_enrollment_id: redeemId ? Number(redeemId) : undefined,
    }),
    [locked, branchId, items, oldGold, discount, redeemId],
  );
  const debouncedBill = useDebounced(bill, 450);

  useEffect(() => {
    if (!branchReady || debouncedBill.items.length === 0) return undefined;
    let alive = true;
    Promise.resolve()
      .then(() => {
        if (alive) setQuoteState({ loading: true, error: "" });
        return getQuote(debouncedBill);
      })
      .then((q) => {
        if (!alive) return;
        setQuote(q);
        setQuoteState({ loading: false, error: "" });
      })
      .catch((err) => alive && setQuoteState({ loading: false, error: apiError(err, "Unable to price the bill") }));
    return () => {
      alive = false;
    };
  }, [debouncedBill, branchReady]);

  const hasItems = items.length > 0;
  const visibleQuote = hasItems ? quote : null;

  const addItem = (p) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.product_id === p.product_id);
      if (existing) return prev.map((i) => (i.product_id === p.product_id ? { ...i, quantity: i.quantity + 1 } : i));
      return [...prev, { product_id: p.product_id, name: p.name, quantity: 1, stock: p.stock }];
    });
  };
  const setQty = (id, qty) => setItems((prev) => prev.map((i) => (i.product_id === id ? { ...i, quantity: Math.max(1, qty) } : i)));

  const changeBranch = (id) => {
    setBranchId(id);
    if (!booking) setItems([]);
  };

  const changeCustomer = (c) => {
    setCustomer(c);
    setRedeemId("");
  };

  const generate = async () => {
    setSaveError("");
    if (!customer) return setSaveError("Select a customer");
    if (!hasItems) return setSaveError("Add at least one product");
    if (!branchReady) return setSaveError("Select the billing branch");
    try {
      setSaving(true);
      const invoice = await createInvoice({
        ...bill,
        customer_id: customer.customer_id,
        payments: payments
          .filter((p) => Number(p.amount) > 0 && p.payment_mode !== RAZORPAY_MODE)
          .map((p) => ({ payment_mode: p.payment_mode, amount: Number(p.amount), reference: p.reference || null })),
        notes: notes || null,
        booking_id: init.bookingId || undefined,
      });
      const viaRazorpay = payments.filter((p) => p.payment_mode === RAZORPAY_MODE).reduce((s, p) => s + Number(p.amount || 0), 0);
      const collect = Math.min(Math.round(viaRazorpay * 100) / 100, Number(invoice.balance_amount || 0));
      navigate(`/billing/invoices/${invoice.invoice_id}${collect >= 1 ? `?razorpay=${collect}` : ""}`, { replace: true });
    } catch (err) {
      setSaveError(apiError(err, "Unable to create invoice"));
    } finally {
      setSaving(false);
    }
  };

  const maturedItems = matured?.items || [];

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title="POS Billing"
        subtitle={booking ? `Billing booking ${booking.booking_number}` : "Create a GST tax invoice at today's rate"}
        actions={<Button variant="outline" onClick={() => navigate("/billing/invoices")}>View invoices</Button>}
      />

      <div className="grid xl:grid-cols-[1fr_400px] gap-4 items-start">
        <div className="flex flex-col gap-4 min-w-0">
          <Card bodyClassName="p-4 grid md:grid-cols-2 gap-4">
            {!locked && (
              <Field label="Billing branch">
                <BranchSelect value={branchId} onChange={changeBranch} />
              </Field>
            )}
            <div className={locked ? "md:col-span-2" : ""}>
              <Field label="Customer">
                <div><CustomerPicker value={customer} onChange={changeCustomer} /></div>
              </Field>
            </div>
          </Card>

          <ProductPicker branchId={branchId} ready={branchReady} onAdd={addItem} />

          <Card title={`Bill items (${items.length})`} bodyClassName="p-4">
            {items.length === 0 ? (
              <p className="text-[12px] text-stone-400">No items yet. Add products from the list above.</p>
            ) : (
              <div className="divide-y divide-[#F5F1EA]">
                {items.map((i) => {
                  const line = quote?.items?.find((q) => q.product_id === i.product_id);
                  return (
                    <div key={i.product_id} className="flex items-center gap-3 py-2">
                      <div className="flex-1 min-w-0">
                        <p className="text-[12px] font-semibold text-stone-800 truncate">{i.name || line?.name}</p>
                        <p className="text-[10px] text-stone-400">
                          {line ? `${line.purity_label} · ${formatINR(line.total / (line.quantity || 1))} each` : "Pricing..."}
                        </p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => setQty(i.product_id, i.quantity - 1)} className="w-7 h-7 rounded-lg border border-[#E7E0D3] flex items-center justify-center"><Minus size={12} /></button>
                        <span className="w-8 text-center text-[12px] font-bold">{i.quantity}</span>
                        <button type="button" onClick={() => setQty(i.product_id, i.quantity + 1)} className="w-7 h-7 rounded-lg border border-[#E7E0D3] flex items-center justify-center"><Plus size={12} /></button>
                      </div>
                      <p className="w-28 text-right text-[12px] font-bold text-stone-900">{line ? formatINR(line.total) : "-"}</p>
                      <button type="button" onClick={() => setItems((prev) => prev.filter((x) => x.product_id !== i.product_id))} className="text-stone-400 hover:text-red-500"><Trash2 size={15} /></button>
                    </div>
                  );
                })}
              </div>
            )}
          </Card>

          <OldGoldRows rows={oldGold} onChange={setOldGold} />

          <Card title="Discount & scheme" bodyClassName="p-4 grid md:grid-cols-2 gap-4">
            <Field label="Discount (₹)">
              <input type="number" min="0" step="0.01" value={discount} onChange={(e) => setDiscount(e.target.value)} placeholder="0.00" className={INPUT} />
            </Field>
            <Field label="Redeem matured scheme">
              <select value={redeemId} onChange={(e) => setRedeemId(e.target.value)} className={INPUT} disabled={!customer}>
                <option value="">{!customer ? "Select a customer first" : maturedItems.length ? "Do not redeem" : "No matured schemes"}</option>
                {maturedItems.map((e) => (
                  <option key={e.enrollment_id} value={e.enrollment_id}>
                    {e.enrollment_number} · {e.scheme_name} · {formatINR(e.total_paid_amount)}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Notes" className="md:col-span-2">
              <input value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Optional notes on the invoice" className={INPUT} />
            </Field>
          </Card>
        </div>

        <div className="flex flex-col gap-4 xl:sticky xl:top-20">
          <QuoteSummary quote={visibleQuote} loading={quoteState.loading} error={hasItems ? quoteState.error : ""} />
          <PaymentRows rows={payments} onChange={setPayments} total={visibleQuote?.grand_total || 0} allowRazorpay />
          <ErrorBox message={saveError} />
          <Button onClick={generate} disabled={saving || !hasItems || !customer || quoteState.loading || Boolean(quoteState.error)} className="py-3 text-sm">
            {saving ? "Generating invoice..." : "Generate invoice"}
          </Button>
        </div>
      </div>
    </div>
  );
}
