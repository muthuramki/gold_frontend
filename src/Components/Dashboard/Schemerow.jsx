import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getSchemes } from "../../services/schemes";
import { formatDate } from "../../utils/formatDate"; 

// ── Status → style mapping (API status values are lowercase: active/ending/new) ──
const STATUS_STYLES = {
  active: "bg-emerald-50 text-emerald-500",
  ending: "bg-red-50 text-red-500",
  new:    "bg-amber-50 text-yellow-600",
};
const DOT_COLOR = {
  active: "bg-emerald-500",
  ending: "bg-red-500",
  new:    "bg-yellow-600",
};
const STATUS_LABEL = {
  active: "Active",
  ending: "Ending",
  new:    "New",
};

// ── Sub-component ────────────────────────────────────────────────────────────
function SchemeItem({ name, duration, enrolled, status }) {
  return (
    <div className="bg-amber-50 rounded-xl px-4 py-3.5 flex items-center justify-between gap-2">
      <div className="flex items-center gap-2.5 min-w-0">
        <div className={`w-2 h-2 rounded-full shrink-0 ${DOT_COLOR[status] || "bg-stone-400"}`} />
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
        <span className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full whitespace-nowrap ${STATUS_STYLES[status] || "bg-stone-100 text-stone-400"}`}>
          {STATUS_LABEL[status] || status}
        </span>
      </div>
    </div>
  );
}

// ── Export: renders full schemes card ────────────────────────────────────────
export default function SchemeRow() {
  const navigate = useNavigate();
  const [schemes, setSchemes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    getSchemes({ page: 1, page_size: 5 })
      .then((payload) => {
        const data = payload?.schemes || []
        setSchemes(
          data.map((item) => ({
            id: item.scheme_id,
            name: item.name,
            duration: `${item.duration || 0} months · Ends ${item.end_date ? formatDate(item.end_date) : "-"}`,
            enrolled: item.enrolled_count || 0,
            status: item.status,
          }))
        );
      })
      .catch(() => setError("Unable to load schemes"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-amber-100 px-6 py-6 shadow-sm">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h2 className="text-base font-extrabold text-stone-800">Active Schemes</h2>
          <p className="text-xs font-medium text-stone-400 mt-1">Currently running plans</p>
        </div>
        <button type="button" onClick={() => navigate("/schemes")} className="text-xs font-extrabold text-yellow-600 border border-amber-200 px-4 py-2 rounded-xl hover:bg-amber-50 transition-colors">
          + New Scheme
        </button>
      </div>

      {loading && <p className="text-xs text-stone-400">Loading...</p>}
      {!loading && error && <p className="text-xs text-red-500">{error}</p>}
      {!loading && !error && schemes.length === 0 && (
        <p className="text-xs text-stone-400">No schemes yet.</p>
      )}

      <div className="flex flex-col gap-3">
        {schemes.map((scheme) => (
          <SchemeItem key={scheme.id} {...scheme} />
        ))}
      </div>
    </div>
  );
}