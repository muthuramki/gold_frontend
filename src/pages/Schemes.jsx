import { useEffect, useMemo, useState } from "react";
import SchemeIcon from "../assets/Icon/scheme.svg";
import EnrolledIcon from "../assets/Icon/Customer_brown.svg";
import CollectionIcon from "../assets/Icon/toller_money.svg";
import MaturingIcon from "../assets/Icon/staff.svg";
import { createScheme, getSchemes, getSchemesSummary, stopScheme } from "../services/schemes";
import { getBranches } from "../services/branches";

// ── Up arrow (same as BranchesPage) ─────────────────────────────────────────
const UpIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

const STAT_META = [
  { key: "active_schemes",      label: "ACTIVE SCHEMES",      icon: SchemeIcon,     prefix: "" },
  { key: "total_enrolled",      label: "TOTAL ENROLLED",      icon: EnrolledIcon,   prefix: "" },
  { key: "monthly_collection",  label: "MONTHLY COLLECTION",  icon: CollectionIcon, prefix: "₹" },
  { key: "maturing_this_month", label: "MATURING THIS MONTH", icon: MaturingIcon,   prefix: "" },
];

const badgeClasses = {
  active: "bg-[#E8F8EE] text-[#299764]",
  ending: "bg-[#FFF3D9] text-[#D18D00]",
  new:    "bg-[#EAF2FF] text-[#3B82F6]",
};
const badgeLabel = {
  active: "Active",
  ending: "Ending Soon",
  new:    "New",
};

const PAYMENT_TYPE_LABEL = {
  monthly: "Monthly",
  weekly: "Weekly",
  daily: "Daily",
  lumpsum: "One-time",
  flexible: "Flexible",
};

// Big rupee totals overflow the stat card at 40px; use Indian grouping and no paise.
const formatStat = (value, prefix) => {
  const n = Number(value);
  if (!Number.isFinite(n)) return `${prefix}${value}`;
  return `${prefix}${n.toLocaleString("en-IN", { maximumFractionDigits: 0 })}`;
};
const formatRupee = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

const EMPTY_FORM = {
  name: "",
  description: "",
  paymentType: "Monthly",
  instalment: "",
  duration: "",
  branch: "", // "" = all branches of the shop
};

// ── Page ─────────────────────────────────────────────────────────────────────
export default function SchemesPage() {
  const [schemes, setSchemes] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, page: 1, page_size: 20, total_pages: 0, status_counts: { all: 0, active: 0, ending: 0, new: 0 } });
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [branches, setBranches] = useState([]);

  // "Assign To" lists only this shop's branches (the API scopes the list to the logged-in shop)
  useEffect(() => {
    getBranches({ page: 1, page_size: 100 })
      .then((data) => setBranches((data?.items || []).filter((b) => String(b.status || "active").toLowerCase() === "active")))
      .catch(() => setBranches([]));
  }, []);

  const loadSchemes = async () => {
    try {
      setLoading(true);
      setError("");
      const [summaryData, schemesData] = await Promise.all([
        getSchemesSummary(),
        getSchemes({ page, page_size: 20 }),
      ]);
      setSummary(summaryData || null);
      setSchemes(
        (schemesData?.schemes || []).map((item) => ({
          id: item.scheme_id,
          name: item.name,
          meta: `${PAYMENT_TYPE_LABEL[item.payment_type] || "Monthly"} · ${item.duration || 0} Months · Ends ${item.end_date || "-"}`,
          paymentType: item.payment_type || "monthly",
          branchName: item.branch_id ? item.branch_name || "One branch" : "All branches",
          status: item.status,
          desc: item.description || "No description available",
          enrolled: item.enrolled_count || 0,
          minInstall: Number(item.min_installment || 0) > 0 ? formatRupee(item.min_installment) : (item.payment_type === "flexible" ? "Any" : "₹0"),
          duration: `${item.duration || 0}m`,
          collection: formatRupee(item.collection_total),
          progressLabel: `Progress ${item.day_progress || 0}%`,
          progress: item.progress_percent || 0,
        }))
      );
      setPagination({
        total: Number(schemesData?.total || 0),
        page: Number(schemesData?.page || page),
        page_size: Number(schemesData?.page_size || 20),
        total_pages: Number(schemesData?.total_pages || 0),
        status_counts: schemesData?.status_counts || { all: 0, active: 0, ending: 0, new: 0 },
      });
    } catch {
      setError("Unable to load schemes");
      setSchemes([]);
      setSummary(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSchemes();
  }, [page]);

  const stats = useMemo(() => {
    return STAT_META.map((meta) => {
      const entry = summary?.[meta.key];
      return {
        label: meta.label,
        icon: meta.icon,
        value: entry?.value != null ? formatStat(entry.value, meta.prefix) : "—",
        change: entry?.change != null ? `${entry.change}% change` : null,
      };
    });
  }, [summary]);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const isFlexible = form.paymentType === "Flexible";

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSaving(true);
    createScheme({
      scheme_name: form.name,
      description: form.description,
      payment_type: form.paymentType,
      installment_amount: Number(form.instalment || 0),
      duration_months: Number((form.duration || "0").replace(/[^0-9]/g, "") || 1),
      assign_to: null,
      branch_id: form.branch ? Number(form.branch) : null,
    })
      .then(() => {
        setForm(EMPTY_FORM);
        return loadSchemes();
      })
      .catch((err) => setError(err?.response?.data?.detail || "Unable to create scheme"))
      .finally(() => setSaving(false));
  };

  const handleStop = (id) => {
    stopScheme(id)
      .then(() => loadSchemes())
      .catch(() => setError("Unable to stop scheme"));
  };

  return (
    <div className="flex flex-col gap-5 min-h-screen px-4 py-5 font-sans">

      {/* ── Page Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-stone-800">Schemes</h1>
          <p className="text-xs font-medium text-stone-400 mt-1">
            Create and manage all gold saving schemes
          </p>
          {error && <p className="text-xs text-red-600 mt-2">{error}</p>}
        </div>
      </div>

      {/* ── Stat Cards ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {stats.map((s) => (
          <div
            key={s.label}
            className="min-w-0 bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-2"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 shrink-0 rounded-xl bg-[#F5E6C8] flex items-center justify-center">
                <img src={s.icon} alt={s.label} className="w-5 h-5 object-contain" />
              </div>
              <p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase">
                {s.label}
              </p>
            </div>
            <p className="text-[28px] xl:text-[34px] font-bold text-[#1E1B39] leading-none truncate" title={s.value}>
              {s.value}
            </p>
            {s.change && (
              <div className="flex items-center gap-1 text-emerald-500">
                <UpIcon />
                <span className="text-xs font-semibold">{s.change}</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* ── Scheme Cards + Create Panel ── */}
      <div className="grid xl:grid-cols-[minmax(0,1fr)_320px] gap-4 items-start">

        <div className="flex flex-col gap-3 min-w-0">
        <div className="grid md:grid-cols-2 2xl:grid-cols-3 gap-3">
          {loading && <div className="h-24 rounded-xl bg-amber-50 animate-pulse" />}
          {!loading && schemes.length === 0 && (
            <p className="text-xs text-stone-400 col-span-2">No schemes yet.</p>
          )}
          {schemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} onStop={handleStop} />
          ))}
        </div>
        <div className="flex items-center justify-between">
          <p className="text-xs text-stone-400">Showing {(pagination.page - 1) * pagination.page_size + (schemes.length ? 1 : 0)} - {(pagination.page - 1) * pagination.page_size + schemes.length} of {pagination.total} schemes</p>
          <div className="flex items-center gap-2">
            <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={pagination.page <= 1} className="px-2 py-1 border rounded text-xs disabled:opacity-40">Prev</button>
            <span className="text-xs text-stone-500">{pagination.page} / {pagination.total_pages || 1}</span>
            <button onClick={() => setPage((p) => Math.min(pagination.total_pages || 1, p + 1))} disabled={pagination.page >= (pagination.total_pages || 1)} className="px-2 py-1 border rounded text-xs disabled:opacity-40">Next</button>
          </div>
        </div>
        </div>

        <div className="bg-white border border-[#E6E1D8] rounded-xl p-4 h-fit xl:sticky xl:top-4">
          <h2 className="text-[13px] font-semibold text-[#2A2A2A] mb-4">
            Create New Scheme
          </h2>

          <form className="space-y-3" onSubmit={handleSave}>
            <FormField label="Scheme Name *">
              <input
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Diwali Gold Plan"
                className="w-full h-10 border border-[#ECECEC] rounded-lg px-3 text-xs outline-none focus:border-amber-400 transition-colors"
              />
            </FormField>

            <FormField label="Description (Optional)">
              <textarea
                rows={3}
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Describe this scheme..."
                className="w-full border border-[#ECECEC] rounded-lg p-3 text-xs resize-none outline-none focus:border-amber-400 transition-colors"
              />
            </FormField>

            <FormField label="Payment Type *">
              <select
                name="paymentType"
                value={form.paymentType}
                onChange={handleChange}
                className="w-full h-10 border border-[#ECECEC] rounded-lg px-3 text-xs outline-none focus:border-amber-400 transition-colors"
              >
                <option>Monthly</option>
                <option>Weekly</option>
                <option>One-time</option>
                <option>Flexible</option>
              </select>
              {isFlexible && (
                <p className="text-[10px] text-[#A0A0A0] leading-4">
                  Customer pays any amount, any day (e.g. today, then again in two days) until maturity. No fixed schedule or due dates.
                </p>
              )}
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label={isFlexible ? "Minimum per payment (₹)" : "Instalment (₹)"}>
                <input
                  name="instalment"
                  value={form.instalment}
                  onChange={handleChange}
                  placeholder={isFlexible ? "Optional, e.g. 500" : "2,000"}
                  className="w-full h-10 border border-[#ECECEC] rounded-lg px-3 text-xs outline-none focus:border-amber-400 transition-colors"
                />
              </FormField>
              <FormField label={isFlexible ? "Duration (until maturity)" : "Duration"}>
                <input
                  name="duration"
                  value={form.duration}
                  onChange={handleChange}
                  placeholder="11 months"
                  className="w-full h-10 border border-[#ECECEC] rounded-lg px-3 text-xs outline-none focus:border-amber-400 transition-colors"
                />
              </FormField>
            </div>

            <FormField label="Assign To">
              <select
                name="branch"
                value={form.branch}
                onChange={handleChange}
                className="w-full h-10 border border-[#ECECEC] rounded-lg px-3 text-xs outline-none focus:border-amber-400 transition-colors"
              >
                <option value="">All Branches</option>
                {branches.map((b) => (
                  <option key={b.branch_id ?? b.id} value={b.branch_id ?? b.id}>
                    {b.branch_name || b.name}
                  </option>
                ))}
              </select>
            </FormField>

            <button
              type="submit"
              disabled={saving}
              className="w-full h-9 rounded-lg bg-[#C8942E] hover:bg-[#B78628] text-white text-[11px] font-medium transition disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save Scheme"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Scheme Card ───────────────────────────────────────────────────────────────
function SchemeCard({ scheme, onStop }) {
  return (
    <div
      className={`h-full bg-white rounded-xl border p-3 flex flex-col gap-3 ${
        scheme.status === "ending" ? "border-[#D7A437]" : "border-[#E7E2D9]"
      }`}
    >
      <div className="flex justify-between items-start gap-2">
        <div className="min-w-0">
          <h3 className="text-[14px] font-semibold text-[#2D2D2D] truncate">{scheme.name}</h3>
          <p className="text-[10px] text-[#A6A6A6] mt-1">{scheme.meta}</p>
          <p className="text-[10px] text-[#C8942E] mt-0.5 truncate">{scheme.branchName}</p>
        </div>
        <span className={`shrink-0 px-2 py-1 rounded-full text-[9px] font-semibold ${badgeClasses[scheme.status] || "bg-stone-100 text-stone-400"}`}>
          {badgeLabel[scheme.status] || scheme.status}
        </span>
      </div>

      <p className="text-[11px] text-[#A0A0A0] leading-4.5 line-clamp-2">{scheme.desc}</p>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
        {[
          { label: "Enrolled",     val: scheme.enrolled },
          { label: scheme.paymentType === "flexible" ? "Min Pay" : "Min Install", val: scheme.minInstall },
          { label: "Duration",     val: scheme.duration },
          { label: "Collection",   val: scheme.collection },
        ].map((s) => (
          <div key={s.label} className="min-w-0">
            <p className="text-[8px] uppercase text-[#B0B0B0]">{s.label}</p>
            <p className="text-[13px] font-bold mt-1 text-[#2D2D2D] truncate" title={String(s.val)}>{s.val}</p>
          </div>
        ))}
      </div>

      <div>
        <div className="flex justify-between text-[9px] text-[#A0A0A0] mb-1">
          <span>{scheme.progressLabel}</span>
          <span className={scheme.status === "new" ? "text-[#3B82F6] font-medium" : "text-[#C8942E]"}>
            {scheme.status === "new" ? "New" : `${scheme.progress}%`}
          </span>
        </div>
        <div className="h-0.75 bg-[#ECECEC] rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full ${scheme.status === "new" ? "bg-[#3B82F6]" : "bg-[#C8942E]"}`}
            style={{ width: `${scheme.progress}%` }}
          />
        </div>
      </div>

      <div className="flex gap-2 mt-auto pt-1">
        <button className="flex-1 h-8 rounded-lg bg-[#C8942E] hover:bg-[#B78628] text-white text-[10px] font-medium transition">
          Edit (Apply New Joiners Only)
        </button>
        {scheme.status === "ending" ? (
          <button className="h-8 px-4 rounded-lg border border-[#D7A437] text-[#C8942E] text-[10px] font-medium bg-white hover:bg-[#FFF8EC] transition">
            Extend
          </button>
        ) : (
          <button
            onClick={() => onStop(scheme.id)}
            className="h-8 px-4 rounded-lg border border-[#E3B0B0] text-[#D45A5A] text-[10px] font-medium bg-white hover:bg-red-50 transition"
          >
            Stop
          </button>
        )}
      </div>
    </div>
  );
}

// ── Form Field ────────────────────────────────────────────────────────────────
function FormField({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <label className="text-[11px] font-medium text-[#6F6F6F]">{label}</label>
      {children}
    </div>
  );
}
