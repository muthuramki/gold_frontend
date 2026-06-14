import { useState } from "react";
import SchemeIcon from "../assets/Icon/Scheme.svg";
import EnrolledIcon from "../assets/Icon/Customer_brown.svg";
import CollectionIcon from "../assets/Icon/toller_money.svg";
import MaturingIcon from "../assets/Icon/staff.svg";
import FilterIcon from "../assets/Icon/Hamburger.svg";
import PlusIcon from "../assets/Icon/plus.svg";

// ── Up arrow (same as BranchesPage) ─────────────────────────────────────────
const UpIcon = () => (
  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

// ── Stat cards data ──────────────────────────────────────────────────────────
const STAT_CARDS = [
  { label: "ACTIVE SCHEMES",      value: "04",    change: "1 new launching soon",  icon: SchemeIcon },
  { label: "TOTAL ENROLLED",      value: "5,190", change: "+234 this week",         icon: EnrolledIcon },
  { label: "MONTHLY COLLECTION",  value: "₹4.8L", change: "+8.1% vs last month",   icon: CollectionIcon },
  { label: "MATURING THIS MONTH", value: "180",   change: "12 maturing next week", icon: MaturingIcon },
];

// ── Schemes data ─────────────────────────────────────────────────────────────
const SCHEMES = [
  {
    id: 1,
    name: "Gold Savings Plan",
    meta: "11 Months · Ends Sep 2026",
    status: "active",
    desc: "Pay monthly instalments and receive gold at maturity. Bonus: 1 free instalment on completion.",
    enrolled: 142,
    minInstall: "₹1,000",
    duration: "11m",
    collection: "₹2.1L",
    progressLabel: "Month 7 of 11",
    progress: 65,
  },
  {
    id: 2,
    name: "Diamond Loyalty Scheme",
    meta: "30 Days · Ends May 2026",
    status: "ending",
    desc: "Special festival discount on all diamond jewellery. Up to 15% off on making charges.",
    enrolled: 142,
    minInstall: "₹1,000",
    duration: "11m",
    collection: "₹2.1L",
    progressLabel: "Day 26 of 30",
    progress: 87,
  },
  {
    id: 3,
    name: "Bride's Gold Collection",
    meta: "6 Months · Started Apr 2026",
    status: "active",
    desc: "Exclusive bridal jewellery saving scheme. Dedicated relationship manager for each bride.",
    enrolled: 87,
    minInstall: "₹5,000",
    duration: "6m",
    collection: "₹1.8L",
    progressLabel: "Month 1 of 6",
    progress: 20,
  },
  {
    id: 4,
    name: "Silver Loyalty Scheme",
    meta: "12 Months · New Launch",
    status: "new",
    desc: "Earn loyalty points on every silver purchase. Redeem points for discounts on next purchase.",
    enrolled: 14,
    minInstall: "2",
    duration: "12m",
    collection: "₹42K",
    progressLabel: "Month 1 of 12",
    progress: 8,
    pointsLabel: true,
  },
];

const EMPTY_FORM = {
  name: "",
  description: "",
  paymentType: "Monthly",
  instalment: "",
  duration: "",
  branch: "All Branches",
};

// ── Page ─────────────────────────────────────────────────────────────────────
export default function SchemesPage() {
  const [schemes, setSchemes] = useState(SCHEMES);
  const [form, setForm] = useState(EMPTY_FORM);

  const handleChange = (e) =>
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    setSchemes((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: form.name,
        meta: `${form.duration} · New`,
        status: "new",
        desc: form.description || "No description provided.",
        enrolled: 0,
        minInstall: form.instalment || "—",
        duration: form.duration || "—",
        collection: "₹0",
        progressLabel: "Month 1 of 1",
        progress: 0,
      },
    ]);
    setForm(EMPTY_FORM);
  };

  const handleStop = (id) =>
    setSchemes((prev) => prev.filter((item) => item.id !== id));

  return (
    <div className="flex flex-col gap-5 min-h-screen px-4 py-5 font-sans">

      {/* ── Page Header ── */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-xl font-extrabold text-stone-800">Schemes</h1>
          <p className="text-xs font-medium text-stone-400 mt-1">
            Create and manage all gold saving schemes
          </p>
        </div>
      </div>

      {/* ── Stat Cards (exact BranchesPage style) ── */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {STAT_CARDS.map((s) => (
          <div
            key={s.label}
            className="bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-2"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#F5E6C8] flex items-center justify-center">
                <img src={s.icon} alt={s.label} className="w-5 h-5 object-contain" />
              </div>
              <p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase">
                {s.label}
              </p>
            </div>
            <p className="text-[40px] font-bold text-[#1E1B39] leading-none">
              {s.value}
            </p>
            <div className="flex items-center gap-1 text-emerald-500">
              <UpIcon />
              <span className="text-xs font-semibold">{s.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ── Scheme Cards + Create Panel ── */}
      <div className="grid xl:grid-cols-[1fr_280px] gap-4">

        {/* inset-inline-start: scheme cards */}
        <div className="grid md:grid-cols-2 gap-3">
          {schemes.map((scheme) => (
            <SchemeCard key={scheme.id} scheme={scheme} onStop={handleStop} />
          ))}
        </div>

        {/* inset-inline-end: create panel */}
        <div className="bg-white border border-[#E6E1D8] rounded-xl p-4 h-fit">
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
              </select>
            </FormField>

            <div className="grid grid-cols-2 gap-3">
              <FormField label="Instalment (₹)">
                <input
                  name="instalment"
                  value={form.instalment}
                  onChange={handleChange}
                  placeholder="2,000"
                  className="w-full h-10 border border-[#ECECEC] rounded-lg px-3 text-xs outline-none focus:border-amber-400 transition-colors"
                />
              </FormField>
              <FormField label="Duration">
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
                <option>All Branches</option>
                <option>Branch A</option>
                <option>Branch B</option>
              </select>
            </FormField>

            <button
              type="submit"
              className="w-full h-9 rounded-lg bg-[#C8942E] hover:bg-[#B78628] text-white text-[11px] font-medium transition"
            >
              Save Scheme
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

// ── Scheme Card ───────────────────────────────────────────────────────────────
function SchemeCard({ scheme, onStop }) {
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

  return (
    <div
      className={`bg-white rounded-xl border p-3 flex flex-col gap-3 ${
        scheme.status === "ending" ? "border-[#D7A437]" : "border-[#E7E2D9]"
      }`}
    >
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-[14px] font-semibold text-[#2D2D2D]">{scheme.name}</h3>
          <p className="text-[10px] text-[#A6A6A6] mt-1">{scheme.meta}</p>
        </div>
        <span className={`px-2 py-1 rounded-full text-[9px] font-semibold ${badgeClasses[scheme.status]}`}>
          {badgeLabel[scheme.status]}
        </span>
      </div>

      {/* Description */}
      <p className="text-[11px] text-[#A0A0A0] leading-4.5">{scheme.desc}</p>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { label: "Enrolled",                              val: scheme.enrolled },
          { label: scheme.pointsLabel ? "Points/₹" : "Min Install", val: scheme.minInstall },
          { label: "Duration",                              val: scheme.duration },
          { label: "Collection",                            val: scheme.collection },
        ].map((s) => (
          <div key={s.label}>
            <p className="text-[8px] uppercase text-[#B0B0B0]">{s.label}</p>
            <p className="text-[13px] font-bold mt-1 text-[#2D2D2D]">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Progress */}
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

      {/* Actions */}
      <div className="flex gap-2 mt-1">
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