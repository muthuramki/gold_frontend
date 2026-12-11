import { useEffect, useMemo, useState } from "react";
import { getReportTrend } from "../../services/reports";

const TIME_FILTERS = [
  { label: "Week", period: "weekly" },
  { label: "Month", period: "monthly" },
];

const CURRENT_YEAR = new Date().getFullYear();
const YEARS = Array.from({ length: 6 }, (_, i) => CURRENT_YEAR - i);
const BASELINE = 170;

function formatLakh(value) {
  const num = Number(value) || 0;
  if (num >= 100000) return `${(num / 100000).toFixed(1)}L`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return num.toFixed(0);
}

function buildSmoothPath(values, maxValue) {
  if (!values.length) return "";
  const stepX = 540 / (values.length - 1 || 1);
  const pts = values.map((v, i) => ({
    x: i * stepX,
    y: maxValue > 0 ? 180 - (v / maxValue) * 160 - 10 : BASELINE,
  }));

  if (pts.length < 3) {
    return `M${pts.map((p) => `${p.x},${p.y}`).join(" L")}`;
  }

  const clampY = (y) => Math.min(y, BASELINE);

  let d = `M${pts[0].x},${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i - 1] || pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] || p2;

    const cp1x = p1.x + (p2.x - p0.x) / 6;
    const cp1y = clampY(p1.y + (p2.y - p0.y) / 6);
    const cp2x = p2.x - (p3.x - p1.x) / 6;
    const cp2y = clampY(p2.y - (p3.y - p1.y) / 6);

    d += ` C${cp1x},${cp1y} ${cp2x},${cp2y} ${p2.x},${p2.y}`;
  }
  return d;
}

export default function SalesChart() {
  const [activeIndex, setActiveIndex] = useState(1);
  const [selectedYear, setSelectedYear] = useState(CURRENT_YEAR);
  const [trend, setTrend] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [hoverIndex, setHoverIndex] = useState(null);
  const [animKey, setAnimKey] = useState(0);

  useEffect(() => {
    const period = TIME_FILTERS[activeIndex].period;
    setLoading(true);
    setError("");
    getReportTrend({ period, year: selectedYear })
      .then((data) => {
        setTrend(data || []);
        setAnimKey((k) => k + 1);
      })
      .catch(() => setError("Unable to load sales trend"))
      .finally(() => setLoading(false));
  }, [activeIndex, selectedYear]);

  const { goldPath, silverPath, maxValue, labels, points, peakIndex } = useMemo(() => {
    const goldValues = trend.map((t) => Number(t.gold) || 0);
    const silverValues = trend.map((t) => Number(t.silver) || 0);
    const totalValues = trend.map((t) => Number(t.total) || 0);
    const max = Math.max(...goldValues, ...silverValues, 1);

    let peak = 0;
    totalValues.forEach((v, i) => {
      if (v > totalValues[peak]) peak = i;
    });

    const stepX = 540 / (trend.length - 1 || 1);
    const pointCoords = goldValues.map((_, i) => i * stepX);

    return {
      goldPath: buildSmoothPath(goldValues, max),
      silverPath: buildSmoothPath(silverValues, max),
      maxValue: max,
      labels: trend.map((t) => t.month),
      points: pointCoords,
      peakIndex: peak,
    };
  }, [trend]);

  const yAxisLabels = [1, 0.75, 0.5, 0.25].map((frac) => formatLakh(maxValue * frac));
  const activePointIndex = hoverIndex ?? peakIndex;
  const activePoint = trend[activePointIndex];
  const hasAnyData = trend.some((t) => Number(t.total) > 0);

  return (
    <div className="bg-white rounded-2xl border border-amber-100 px-6 py-6 shadow-sm h-full flex flex-col overflow-hidden">
      <style>{`
        @keyframes drawLine {
          from { stroke-dashoffset: var(--path-length); }
          to { stroke-dashoffset: 0; }
        }
        @keyframes fadeInArea {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        .chart-line {
          stroke-dasharray: var(--path-length);
          stroke-dashoffset: var(--path-length);
          animation: drawLine 1.1s ease-out forwards;
        }
        .chart-area {
          opacity: 0;
          animation: fadeInArea 1s ease-out 0.6s forwards;
        }
      `}</style>

      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h2 className="text-base font-extrabold text-stone-800">Sales Overview</h2>
          <p className="text-xs font-medium text-stone-400 mt-1">Revenue across all branches</p>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(Number(e.target.value))}
            className="text-xs font-extrabold text-stone-600 bg-amber-50 border border-amber-100 rounded-xl px-3 py-1.5 outline-none"
          >
            {YEARS.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>

          <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 rounded-xl p-1">
            {TIME_FILTERS.map((t, i) => (
              <button
                key={t.label}
                onClick={() => setActiveIndex(i)}
                className={`text-xs font-extrabold px-4 py-1.5 rounded-lg transition-all ${
                  i === activeIndex ? "bg-yellow-600 text-white shadow-sm" : "text-stone-400 hover:text-stone-800"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading && <p className="text-xs text-stone-400">Loading...</p>}
      {!loading && error && <p className="text-xs text-red-500">{error}</p>}
      {!loading && !error && !hasAnyData && (
        <p className="text-xs text-stone-400">No sales data for {selectedYear}.</p>
      )}

      {!loading && !error && hasAnyData && (
        <div className="relative flex-1 min-h-[220px] flex flex-col">
          <div className="flex-1 flex">
            <div className="flex flex-col justify-between pb-2 pr-2 text-[9px] font-medium text-stone-300">
              {yAxisLabels.map((l) => (
                <span key={l}>{l}</span>
              ))}
            </div>

            <svg
              key={animKey}
              viewBox="0 0 540 180"
              className="flex-1 h-full"
              preserveAspectRatio="none"
            >
              {[0, 45, 90, 135].map((y) => (
                <line key={y} x1="0" y1={y} x2="540" y2={y} stroke="#F2EDE4" strokeWidth="1" />
              ))}

              <defs>
                <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D19B3D" stopOpacity="0.2" />
                  <stop offset="100%" stopColor="#D19B3D" stopOpacity="0.0" />
                </linearGradient>
                <linearGradient id="silverGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#3B82F6" stopOpacity="0.15" />
                  <stop offset="100%" stopColor="#3B82F6" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              <path className="chart-area" d={`${goldPath} L540,180 L0,180 Z`} fill="url(#goldGrad)" />
              <path className="chart-area" d={`${silverPath} L540,180 L0,180 Z`} fill="url(#silverGrad)" />

              <path
                className="chart-line"
                d={goldPath}
                fill="none"
                stroke="#C49E48"
                strokeWidth="2.5"
                strokeLinecap="round"
                vectorEffect="non-scaling-stroke"
                style={{ "--path-length": 1200 }}
              />
              <path
                className="chart-line"
                d={silverPath}
                fill="none"
                stroke="#3B82F6"
                strokeWidth="2.5"
                strokeDasharray="4 4"
                vectorEffect="non-scaling-stroke"
                style={{ animation: "none" }}
              />

              {points.map((x, i) => (
                <rect
                  key={i}
                  x={Math.max(0, x - 540 / (points.length * 2))}
                  y="0"
                  width={540 / points.length}
                  height="180"
                  fill="transparent"
                  onMouseEnter={() => setHoverIndex(i)}
                  onMouseLeave={() => setHoverIndex(null)}
                />
              ))}

              {activePoint && (
                <g transform="translate(360, 10)">
                  <rect x="0" y="0" width="120" height="52" rx="8" fill="white" stroke="#F2EDE4" strokeWidth="1" filter="drop-shadow(0px 4px 12px rgba(0,0,0,0.05))" />
                  <text x="10" y="14" fontSize="8" fill="#A69E92" fontWeight="700">{activePoint.month}</text>
                  <text x="10" y="27" fontSize="8" fill="#A69E92" fontWeight="500">
                    Gold : <tspan fill="#332D27" fontWeight="800">₹{formatLakh(activePoint.gold)}</tspan>
                  </text>
                  <text x="10" y="40" fontSize="8" fill="#A69E92" fontWeight="500">
                    Silver : <tspan fill="#332D27" fontWeight="800">₹{formatLakh(activePoint.silver)}</tspan>
                  </text>
                </g>
              )}
            </svg>
          </div>

          <div className="flex justify-between mt-4 pl-7">
            {labels.map((m) => (
              <span key={m} className="text-[10px] font-semibold text-stone-400">{m}</span>
            ))}
          </div>
        </div>
      )}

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