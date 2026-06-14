// ── Data lives here ──────────────────────────────────────────────────────────
const RATES = [
  {
    label: "GOLD RATE (24KT)",
    price: "₹9,450",
    unit: "/ gram",
    change: "+₹120 vs yesterday",
    bg: "bg-yellow-500",
  },
  {
    label: "SILVER RATE",
    price: "₹1,450",
    unit: "/ 10 gram",
    change: "+₹120 vs yesterday",
    bg: "bg-neutral-400",
  },
];

// ── Export: renders gold + silver rate cards ─────────────────────────────────
export default function GoldSilverRate() {
  return (
    <div className="grid grid-cols-2 gap-4">
      {RATES.map((rate) => (
        <div key={rate.label} className={`${rate.bg} rounded-2xl px-5 py-5 text-white`}>
          <p className="text-xs font-semibold tracking-wide text-white/90 uppercase mb-2 whitespace-nowrap">
            {rate.label}
          </p>
          <div className="flex items-baseline gap-1 mb-2 whitespace-nowrap flex-nowrap">
            <span className="text-lg font-extrabold leading-none">{rate.price}</span>
            <span className="text-base font-extrabold leading-none">{rate.unit}</span>
          </div>
          <div className="flex items-center gap-1.5 mt-1.5 opacity-90 whitespace-nowrap flex-nowrap">
            <svg width="8" height="6" viewBox="0 0 8 6" fill="none" xmlns="http://www.w3.org/2000/svg" className="text-white mt-px shrink-0">
              <path d="M1 5L4 2L7 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="text-xs font-medium tracking-wide">
              {rate.change}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}