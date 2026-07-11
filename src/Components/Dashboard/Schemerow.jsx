// ── Data lives here ──────────────────────────────────────────────────────────
const SCHEMES = [
  { name: "Gold Savings Plan",       duration: "11 months · Ends Sep 2026",   enrolled: 142, status: "Active", dotColor: "bg-yellow-600" },
  { name: "Diamond Festival Offer",  duration: "30 days · Ends May 2026",     enrolled: 38,  status: "Ending", dotColor: "bg-red-500" },
  { name: "Bride's Gold Collection", duration: "6 months · Started Apr 2026", enrolled: 87,  status: "Active", dotColor: "bg-emerald-500" },
  { name: "Silver Loyalty Scheme",   duration: "12 months · New launch",      enrolled: 14,  status: "New",    dotColor: "bg-yellow-600" },
  { name: "Silver Loyalty Scheme",   duration: "12 months · New launch",      enrolled: 14,  status: "New",    dotColor: "bg-yellow-600" },
];

const STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-500",
  Ending: "bg-red-50 text-red-500",
  New:    "bg-amber-50 text-yellow-600",
};

// ── Sub-component ────────────────────────────────────────────────────────────
function SchemeItem({ name, duration, enrolled, status, dotColor }) {
  return (
    <div className="bg-amber-50 rounded-xl px-4 py-3.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
        <div>
          <p className="text-xs font-extrabold text-stone-800 whitespace-nowrap">{name}</p>
          <p className="text-[10px] font-medium text-stone-400 mt-0.5 whitespace-nowrap">{duration}</p>
        </div>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <div className="text-center">
          <p className="text-xs font-extrabold text-yellow-600 leading-none">{enrolled}</p>
          <p className="text-[9px] font-medium text-stone-400 mt-1">Enrolled</p>
        </div>
        <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLES[status]}`}>
          {status}
        </span>
      </div>
    </div>
  );
}

// ── Export: renders full schemes card ────────────────────────────────────────
export default function SchemeRow() {
  return (
    <div className="bg-white rounded-2xl border border-amber-100 px-6 py-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-extrabold text-stone-800">Active Schemes</h2>
          <p className="text-xs font-medium text-stone-400 mt-1">Currently running plans</p>
        </div>
        <button className="text-xs font-extrabold text-yellow-600 border border-amber-200 px-4 py-2 rounded-xl hover:bg-amber-50 transition-colors">
          + New Scheme
        </button>
      </div>
      <div className="flex flex-col gap-3">
        {SCHEMES.map((scheme, i) => (
          <SchemeItem key={i} {...scheme} />
        ))}
      </div>
    </div>
  );
}