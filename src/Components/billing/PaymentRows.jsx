import { Plus, Trash2 } from "lucide-react";
import { formatINR, PAYMENT_MODES } from "../../utils/format";
import { INPUT } from "../common/styles";
import { Card } from "../common/ui";

const EMPTY_ROW = { payment_mode: "cash", amount: "", reference: "" };

export const RAZORPAY_MODE = "razorpay";

/** Split / partial payment rows. `total` is the grand total to pay.
 * `allowRazorpay` adds a "Razorpay QR / link" mode: that part is collected after the invoice is saved. */
export default function PaymentRows({ rows, onChange, total, allowRazorpay = false }) {
  const modes = allowRazorpay ? [...PAYMENT_MODES, { value: RAZORPAY_MODE, label: "Razorpay QR / Link" }] : PAYMENT_MODES;
  const update = (i, key, value) => onChange(rows.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));
  const paid = rows.reduce((sum, r) => sum + Number(r.amount || 0), 0);
  const balance = Math.round((Number(total || 0) - paid) * 100) / 100;

  const fillBalance = (i) => {
    const others = rows.reduce((sum, r, idx) => (idx === i ? sum : sum + Number(r.amount || 0)), 0);
    update(i, "amount", String(Math.max(0, Math.round((Number(total || 0) - others) * 100) / 100)));
  };

  return (
    <Card
      title="Payments"
      bodyClassName="p-4 flex flex-col gap-2"
      actions={
        <button type="button" onClick={() => onChange([...rows, { ...EMPTY_ROW }])} className="text-[11px] font-bold text-[#C8942E] flex items-center gap-1">
          <Plus size={13} /> Split payment
        </button>
      }
    >
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-12 gap-2 items-center">
          <select className={`${INPUT} col-span-4 md:col-span-3`} value={r.payment_mode} onChange={(e) => update(i, "payment_mode", e.target.value)}>
            {modes.map((m) => (
              <option key={m.value} value={m.value}>{m.label}</option>
            ))}
          </select>
          <div className="col-span-8 md:col-span-4 flex gap-1">
            <input className={INPUT} type="number" min="0" step="0.01" placeholder="Amount" value={r.amount} onChange={(e) => update(i, "amount", e.target.value)} />
            <button type="button" onClick={() => fillBalance(i)} title="Fill remaining balance" className="px-2 text-[10px] font-bold text-[#C8942E] border border-[#F0D9A0] rounded-lg whitespace-nowrap">Full</button>
          </div>
          {r.payment_mode === RAZORPAY_MODE ? (
            <p className="col-span-10 md:col-span-4 text-[11px] text-[#9A6B12] leading-tight">QR / link opens after you generate the invoice</p>
          ) : (
            <input className={`${INPUT} col-span-10 md:col-span-4`} placeholder="Reference / UTR / cheque no." value={r.reference} onChange={(e) => update(i, "reference", e.target.value)} />
          )}
          <button type="button" disabled={rows.length <= 1} onClick={() => onChange(rows.filter((_, idx) => idx !== i))} className="col-span-2 md:col-span-1 text-stone-400 hover:text-red-500 disabled:opacity-30 flex justify-center">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
      <div className="flex justify-between text-[12px] pt-2 border-t border-[#F2EDE4]">
        <span className="text-stone-500">Paid now: <strong className="text-stone-800">{formatINR(paid)}</strong></span>
        <span className={balance > 0 ? "text-orange-600 font-semibold" : balance < 0 ? "text-red-600 font-semibold" : "text-emerald-600 font-semibold"}>
          {balance > 0 ? `Balance due ${formatINR(balance)}` : balance < 0 ? `Excess ${formatINR(-balance)}` : "Fully paid"}
        </span>
      </div>
    </Card>
  );
}
