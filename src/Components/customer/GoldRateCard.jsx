import { formatDate, formatINR } from "../../utils/format";
import { Card } from "../common/ui";

const RATES = [
  ["gold_24k", "Gold 24K"],
  ["gold_22k", "Gold 22K"],
  ["gold_18k", "Gold 18K"],
  ["silver", "Silver"],
];

/** Today's rate card (per gram). `rates` = /customer/gold-rate data. */
export default function GoldRateCard({ rates }) {
  return (
    <Card title="Today's rate (per gram)" actions={rates?.effective_date ? <span className="text-[10px] text-stone-400">as of {formatDate(rates.effective_date)}</span> : null}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {RATES.map(([key, label]) => (
          <div key={key} className={`rounded-xl border p-3 ${key === "silver" ? "bg-[#f8f8f6] border-[#ddd8cf]" : "bg-[#fff8e8] border-[#f5d683]"}`}>
            <p className="text-[10px] uppercase tracking-wider text-stone-500 font-semibold">{label}</p>
            <p className="text-lg font-black text-stone-800 mt-1">{rates?.[key] ? formatINR(rates[key]) : "-"}</p>
          </div>
        ))}
      </div>
    </Card>
  );
}
