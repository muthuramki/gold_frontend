import { Loader2 } from "lucide-react";
import { formatGrams, formatINR } from "../../utils/format";
import { Card } from "../common/ui";

function Row({ label, value, strong, negative, muted }) {
  return (
    <div className={`flex justify-between text-[12px] ${strong ? "font-bold text-stone-900" : muted ? "text-stone-400" : "text-stone-600"}`}>
      <span>{label}</span>
      <span>{negative && Number(value) > 0 ? "- " : ""}{formatINR(value)}</span>
    </div>
  );
}

/** Full bill breakdown returned by POST /billing/quote. */
export default function QuoteSummary({ quote, loading, error }) {
  return (
    <Card
      title="Bill breakdown"
      bodyClassName="p-4 flex flex-col gap-3"
      actions={loading ? <Loader2 size={14} className="animate-spin text-[#C8942E]" /> : null}
    >
      {error && <p className="text-[12px] text-red-600">{error}</p>}
      {!quote && !error && <p className="text-[12px] text-stone-400">Add products to see the price breakdown.</p>}
      {quote && (
        <>
          <div className="flex flex-col gap-2">
            {quote.items.map((it) => (
              <div key={it.product_id} className="rounded-xl border border-[#F2EDE4] p-3">
                <div className="flex justify-between gap-2">
                  <p className="text-[12px] font-semibold text-stone-800">
                    {it.name} <span className="text-stone-400">x {it.quantity}</span>
                  </p>
                  <p className="text-[12px] font-bold text-stone-900">{formatINR(it.total)}</p>
                </div>
                <p className="text-[10px] text-stone-400 mb-1">
                  {it.purity_label} · {formatGrams(it.weight_grams)} @ {formatINR(it.rate_per_gram)}/g{it.huid ? ` · HUID ${it.huid}` : ""}
                </p>
                {!it.in_stock && <p className="text-[10px] font-semibold text-red-600">Only {it.available_stock} in stock at this branch</p>}
                <Row label="Metal value" value={it.metal_value} muted />
                <Row label={`Wastage / VA (${it.wastage_percent}%)`} value={it.wastage_amount} muted />
                <Row label={Number(it.making_percent) >= 100 ? "Making (flat)" : `Making (${it.making_percent}%)`} value={it.making_charge_amount} muted />
                <Row label="CGST 1.5% + SGST 1.5%" value={it.gst_amount} muted />
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-1.5 border-t border-[#F2EDE4] pt-3">
            <Row label="Taxable value" value={quote.subtotal} />
            <Row label="CGST @ 1.5%" value={quote.cgst_amount} />
            <Row label="SGST @ 1.5%" value={quote.sgst_amount} />
            <Row label="Gross total" value={quote.gross_total} strong />
            {Number(quote.old_gold_value) > 0 && <Row label="Old gold value" value={quote.old_gold_value} negative />}
            {quote.old_gold?.map((og, i) => (
              <p key={i} className="text-[10px] text-stone-400 pl-2">
                {og.description}: {formatGrams(og.gross_weight)} - {og.deduction_percent}% = {formatGrams(og.net_weight)} {String(og.purity).toUpperCase()} @ {formatINR(og.rate)}
              </p>
            ))}
            {Number(quote.scheme_adjustment) > 0 && (
              <Row label={`Scheme ${quote.scheme?.enrollment_number || ""} used`} value={quote.scheme_adjustment} negative />
            )}
            {quote.scheme && (
              <p className="text-[11px] text-emerald-700 pl-2">
                Left in scheme after this bill: {formatINR(quote.scheme.balance_after_amount)}
                {quote.scheme.is_gold ? ` (${formatGrams(quote.scheme.balance_after_grams)})` : ""}
              </p>
            )}
            {Number(quote.discount_amount) > 0 && <Row label="Discount" value={quote.discount_amount} negative />}
            <Row label="Net payable" value={quote.net_payable} />
            <Row label="Round off" value={quote.round_off} muted />
          </div>
          {Number(quote.unused_credit) > 0 && (
            <p className="rounded-xl bg-red-50 border border-red-200 px-3 py-2 text-[12px] font-semibold text-red-700">
              Old gold value is {formatINR(quote.unused_credit)} more than this bill. Add more items so the customer does not
              lose it.
            </p>
          )}
          <div className="flex justify-between items-center rounded-xl bg-[#FFF8EC] border border-[#F0D9A0] px-3 py-2">
            <span className="text-[12px] font-bold text-[#8a6114]">Grand total</span>
            <span className="text-lg font-black text-[#8a6114]">{formatINR(quote.grand_total)}</span>
          </div>
        </>
      )}
    </Card>
  );
}
