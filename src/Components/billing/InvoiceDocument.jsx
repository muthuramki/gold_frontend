import { amountInWords, formatDateTime, formatGrams, formatINR, titleCase } from "../../utils/format";
import { StatusBadge } from "../common/ui";

const TH = "px-2 py-1.5 text-left text-[10px] font-bold uppercase text-stone-500 border-b border-stone-300";
const TD = "px-2 py-1.5 text-[11px] text-stone-800 border-b border-stone-100 align-top";
const NUM = "text-right whitespace-nowrap";

function Total({ label, value, strong, negative }) {
  return (
    <div className={`flex justify-between gap-6 py-0.5 text-[12px] ${strong ? "font-bold text-stone-900 text-[13px]" : "text-stone-700"}`}>
      <span>{label}</span>
      <span>{negative && Number(value) > 0 ? "- " : ""}{formatINR(value)}</span>
    </div>
  );
}

/** Printable GST tax invoice. `invoice` is the backend Invoice object. */
export default function InvoiceDocument({ invoice }) {
  const { shop = {}, branch = {}, customer = {} } = invoice;
  const items = invoice.items || [];
  const oldGold = invoice.old_gold || [];
  const payments = invoice.payments || [];

  return (
    <div id="invoice-print" className="bg-white rounded-2xl border border-[#EDE8DF] shadow-sm p-6 md:p-8 print:border-0 print:shadow-none print:p-0 text-stone-800">
      <div className="flex flex-col md:flex-row md:justify-between gap-4 border-b-2 border-[#C8942E] pb-4">
        <div>
          <h2 className="text-xl font-black text-[#8a6114]">{shop.name || "Jewellery Shop"}</h2>
          <p className="text-[11px] text-stone-600">{shop.address}</p>
          {shop.phone && <p className="text-[11px] text-stone-600">Phone: {shop.phone}</p>}
          {shop.gst_number && <p className="text-[11px] font-semibold">GSTIN: {shop.gst_number}</p>}
          {branch.name && (
            <p className="text-[11px] text-stone-600 mt-1">
              Branch: <strong>{branch.name}</strong>{branch.address ? `, ${branch.address}` : ""}{branch.phone ? ` · ${branch.phone}` : ""}
            </p>
          )}
        </div>
        <div className="md:text-right">
          <p className="text-sm font-black tracking-widest text-stone-900">TAX INVOICE</p>
          <p className="text-[12px] mt-1">Invoice No: <strong>{invoice.invoice_number}</strong></p>
          <p className="text-[12px]">Date: {formatDateTime(invoice.date)}</p>
          <div className="mt-1 print:hidden"><StatusBadge status={invoice.payment_status} /></div>
        </div>
      </div>

      <div className="py-3 border-b border-stone-200 text-[12px]">
        <p className="text-[10px] uppercase font-bold text-stone-500">Billed to</p>
        <p className="font-bold">{customer.name}</p>
        <p className="text-stone-600">{[customer.phone, customer.email, customer.customer_code].filter(Boolean).join(" · ")}</p>
      </div>

      <div className="overflow-x-auto mt-3">
        <table className="w-full">
          <thead>
            <tr>
              <th className={TH}>#</th>
              <th className={TH}>Item</th>
              <th className={TH}>HUID</th>
              <th className={TH}>Purity</th>
              <th className={`${TH} ${NUM}`}>Qty</th>
              <th className={`${TH} ${NUM}`}>Net wt</th>
              <th className={`${TH} ${NUM}`}>Rate/g</th>
              <th className={`${TH} ${NUM}`}>Metal value</th>
              <th className={`${TH} ${NUM}`}>VA</th>
              <th className={`${TH} ${NUM}`}>Making</th>
              <th className={`${TH} ${NUM}`}>Amount</th>
            </tr>
          </thead>
          <tbody>
            {items.map((it, i) => (
              <tr key={`${it.product_id}-${i}`}>
                <td className={TD}>{i + 1}</td>
                <td className={TD}>{it.name}</td>
                <td className={TD}>{it.huid || "-"}</td>
                <td className={TD}>{it.purity}</td>
                <td className={`${TD} ${NUM}`}>{it.quantity}</td>
                <td className={`${TD} ${NUM}`}>{formatGrams(it.weight_grams)}</td>
                <td className={`${TD} ${NUM}`}>{formatINR(it.metal_rate)}</td>
                <td className={`${TD} ${NUM}`}>{formatINR(it.metal_value)}</td>
                <td className={`${TD} ${NUM}`}>{formatINR(it.wastage_amount)}</td>
                <td className={`${TD} ${NUM}`}>{formatINR(it.making_charge_amount)}</td>
                <td className={`${TD} ${NUM} font-semibold`}>{formatINR(it.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {oldGold.length > 0 && (
        <div className="mt-4">
          <p className="text-[11px] font-bold uppercase text-stone-500 mb-1">Old gold received</p>
          <table className="w-full">
            <thead>
              <tr>
                <th className={TH}>Description</th>
                <th className={TH}>Purity</th>
                <th className={`${TH} ${NUM}`}>Gross wt</th>
                <th className={`${TH} ${NUM}`}>Deduction</th>
                <th className={`${TH} ${NUM}`}>Net wt</th>
                <th className={`${TH} ${NUM}`}>Rate/g</th>
                <th className={`${TH} ${NUM}`}>Value</th>
              </tr>
            </thead>
            <tbody>
              {oldGold.map((og, i) => (
                <tr key={i}>
                  <td className={TD}>{og.description}</td>
                  <td className={TD}>{String(og.purity || "").toUpperCase()}</td>
                  <td className={`${TD} ${NUM}`}>{formatGrams(og.gross_weight)}</td>
                  <td className={`${TD} ${NUM}`}>{Number(og.deduction_percent || 0)}%</td>
                  <td className={`${TD} ${NUM}`}>{formatGrams(og.net_weight)}</td>
                  <td className={`${TD} ${NUM}`}>{formatINR(og.rate)}</td>
                  <td className={`${TD} ${NUM}`}>{formatINR(og.value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 grid md:grid-cols-2 gap-6 print:grid-cols-2">
        <div className="text-[12px]">
          <p className="text-[11px] font-bold uppercase text-stone-500 mb-1">Payments</p>
          {payments.length === 0 ? (
            <p className="text-stone-500">No payments recorded</p>
          ) : (
            payments.map((p, i) => (
              <div key={i} className="flex justify-between gap-3 py-0.5">
                <span>{titleCase(p.payment_mode)}{p.reference ? ` (${p.reference})` : ""}</span>
                <span>{formatINR(p.amount)}</span>
              </div>
            ))
          )}
          <p className="mt-3 text-[11px] italic text-stone-600">{amountInWords(invoice.total_amount)}</p>
          {invoice.notes && <p className="mt-2 text-[11px] text-stone-600">Notes: {invoice.notes}</p>}
        </div>
        <div>
          <Total label="Taxable value" value={invoice.subtotal} />
          <Total label="CGST @ 1.5%" value={invoice.cgst_amount} />
          <Total label="SGST @ 1.5%" value={invoice.sgst_amount} />
          {Number(invoice.old_gold_value) > 0 && <Total label="Less: old gold" value={invoice.old_gold_value} negative />}
          {Number(invoice.scheme_adjustment) > 0 && <Total label="Less: scheme redemption" value={invoice.scheme_adjustment} negative />}
          {(invoice.scheme_redemptions || []).map((s) => (
            <p key={s.enrollment_number} className="text-[10px] text-stone-500 text-right">
              Scheme {s.enrollment_number}: used {formatINR(s.used_amount)}
              {s.is_gold && Number(s.used_grams) > 0 ? ` (${formatGrams(s.used_grams)})` : ""} · left{" "}
              {s.is_gold
                ? `${formatGrams(s.balance_after_grams)}${Number(s.balance_after_bonus) > 0 ? ` + ${formatINR(s.balance_after_bonus)} bonus` : ""}`
                : formatINR(s.balance_after_amount)}
            </p>
          ))}
          {Number(invoice.discount_amount) > 0 && <Total label="Less: discount" value={invoice.discount_amount} negative />}
          <div className="border-t border-stone-300 mt-1 pt-1">
            <Total label="Invoice total" value={invoice.total_amount} strong />
            <Total label="Paid" value={invoice.paid_amount} />
            <Total label="Balance due" value={invoice.balance_amount} strong={Number(invoice.balance_amount) > 0} />
          </div>
        </div>
      </div>

      <div className="mt-10 flex justify-between text-[10px] text-stone-500">
        <span>Customer signature</span>
        <span>For {shop.name || "the shop"} — Authorised signatory</span>
      </div>
    </div>
  );
}
