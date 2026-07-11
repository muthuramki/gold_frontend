// ── Data lives here ──────────────────────────────────────────────────────────
const MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];

const GOLD_PATH   = "M0,90 C40,60 80,40 120,50 C160,60 200,80 240,60 C280,40 320,20 360,25 C400,30 440,25 480,35 C520,45 540,50 540,50";
const SILVER_PATH = "M0,130 C40,110 80,90 120,95 C160,100 200,105 240,95 C280,85 320,80 360,82 C400,85 440,75 480,80 C520,85 540,90 540,90";

const TIME_FILTERS = ["Week", "Month", "Year"];

// ── Export: renders full sales chart card ────────────────────────────────────
export default function SalesChart() {
  return (
    <div className="bg-white rounded-2xl border border-amber-100 px-6 py-6 shadow-sm h-full flex flex-col">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-base font-extrabold text-stone-800">Sales Overview</h2>
          <p className="text-xs font-medium text-stone-400 mt-1">Revenue across all branches</p>
        </div>
        <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 rounded-xl p-1">
          {TIME_FILTERS.map((t, i) => (
            <button
              key={t}
              className={`text-xs font-extrabold px-4 py-1.5 rounded-lg transition-all ${
                i === 1 ? "bg-yellow-600 text-white shadow-sm" : "text-stone-400 hover:text-stone-800"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex-1 min-h-[220px]">
        {/* Y Axis labels */}
        <div className="absolute left-0 top-0 h-full flex flex-col justify-between pb-8 text-[9px] font-medium text-stone-300">
          <span>60L</span>
          <span>45L</span>
          <span>30L</span>
          <span>15L</span>
        </div>

        {/* Chart SVG */}
        <div className="ml-7 h-full relative">
          <svg viewBox="0 0 540 180" className="w-full h-[190px] overflow-visible" preserveAspectRatio="none">
            {/* Grid Lines */}
            {[0, 45, 90, 135].map((y) => (
              <line key={y} x1="0" y1={y} x2="540" y2={y} stroke="#F2EDE4" strokeWidth="1" />
            ))}

            <defs>
              <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#D19B3D" stopOpacity="0.2" />
                <stop offset="100%" stopColor="#D19B3D" stopOpacity="0.0" />
              </linearGradient>
              <linearGradient id="silverGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%"   stopColor="#3B82F6" stopOpacity="0.15" />
                <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
              </linearGradient>
            </defs>

            {/* Area Fills */}
            <path d={`${GOLD_PATH} L540,180 L0,180 Z`} fill="url(#goldGrad)" />
            <path d={`${SILVER_PATH} L540,180 L0,180 Z`} fill="url(#silverGrad)" />

            {/* Lines */}
            <path d={GOLD_PATH} fill="none" stroke="#C49E48" strokeWidth="2.5" />
            <path d={SILVER_PATH} fill="none" stroke="#3B82F6" strokeWidth="2.5" strokeDasharray="4 4" />

            {/* Tooltip Elements */}
            <line x1="200" y1="0" x2="200" y2="180" stroke="#332D27" strokeWidth="1" strokeDasharray="4 4" />
            <circle cx="200" cy="80" r="4.5" fill="#C49E48" stroke="white" strokeWidth="2" />
            <circle cx="200" cy="105" r="4.5" fill="#3B82F6" stroke="white" strokeWidth="2" />

            {/* SVG Tooltip box */}
            <g transform="translate(210, 60)">
              <rect x="0" y="0" width="105" height="42" rx="8" fill="white" stroke="#F2EDE4" strokeWidth="1" filter="drop-shadow(0px 4px 12px rgba(0,0,0,0.05))" />
              <text x="10" y="16" fontSize="8" fill="#A69E92" fontWeight="500">Gold Items : <tspan fill="#332D27" fontWeight="800">₹52.4L</tspan></text>
              <text x="10" y="29" fontSize="8" fill="#A69E92" fontWeight="500">Silver Items : <tspan fill="#332D27" fontWeight="800">₹28.8L</tspan></text>
            </g>
          </svg>

          {/* X Axis labels */}
          <div className="flex justify-between mt-3 absolute w-full bottom-1">
            {MONTHS.map((m) => (
              <span key={m} className="text-[10px] font-medium text-stone-300">{m}</span>
            ))}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-center gap-6 mt-4 pb-1">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-yellow-600 rounded-full" />
          <span className="text-xs font-extrabold text-stone-400">Gold Items</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-blue-500 rounded-full" />
          <span className="text-xs font-extrabold text-stone-400">Silver Items</span>
        </div>
      </div>
    </div>
  );
}