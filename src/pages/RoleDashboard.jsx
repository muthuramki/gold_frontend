import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import api from "../services/api";

const metricStyles = [
  "bg-[#fff8e8] border-[#f5d683] text-[#6b3f00]",
  "bg-[#f8f8f6] border-[#ddd8cf] text-[#4f4b43]",
  "bg-[#fdf4f4] border-[#efc3c3] text-[#7a3030]",
  "bg-[#effaf4] border-[#b8d9c2] text-[#1c5f3b]",
  "bg-[#ebf5ff] border-[#bfd6f8] text-[#204373]",
];

function formatCurrency(value) {
  const num = Number(value ?? 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(num);
}

function DashboardMetricCard({ label, value, toneClass }) {
  return (
    <div className={`rounded-2xl border p-4 shadow-sm ${toneClass}`}>
      <p className="text-[10px] uppercase tracking-[0.18em] font-semibold opacity-75">{label}</p>
      <p className="mt-3 text-2xl font-black tracking-tight">{value}</p>
    </div>
  );
}

function MetricGrid({ summary }) {
  const items = [
    { label: "Today sales", value: formatCurrency(summary?.today_sales), tone: metricStyles[0] },
    { label: "Monthly revenue", value: formatCurrency(summary?.monthly_revenue), tone: metricStyles[1] },
    { label: "Active schemes", value: summary?.active_schemes ?? 0, tone: metricStyles[2] },
    { label: "Total staff", value: summary?.total_staff ?? 0, tone: metricStyles[3] },
    { label: "Total branches", value: summary?.total_branches ?? 0, tone: metricStyles[4] },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-5 gap-4">
      {items.map((item) => (
        <DashboardMetricCard key={item.label} label={item.label} value={item.value} toneClass={item.tone} />
      ))}
    </div>
  );
}

const QUICK_ACTIONS = [
  { to: "/billing", label: "New bill (POS)", tone: "bg-[#fff8e8] border-[#f5d683]" },
  { to: "/enrollments", label: "Scheme enrollments", tone: "bg-[#f4f8ff] border-[#bfd6f8]" },
  { to: "/scheme-payments", label: "UPI approvals", tone: "bg-[#f4fbf8] border-[#b8d9c2]" },
  { to: "/bookings", label: "App bookings", tone: "bg-[#fdf4f4] border-[#efc3c3]" },
];

function QuickActions() {
  return (
    <div className="mt-4 grid grid-cols-2 gap-3 text-sm text-[#4d473d]">
      {QUICK_ACTIONS.map((a) => (
        <Link key={a.to} to={a.to} className={`rounded-xl border p-3 font-semibold hover:shadow-sm transition ${a.tone}`}>
          {a.label} →
        </Link>
      ))}
    </div>
  );
}

function PageShell({ title, subtitle, children }) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.22em] text-[#7a6a3a]">Role dashboard</p>
          <h1 className="mt-2 text-2xl font-black text-[#1d1a12]">{title}</h1>
        </div>
        <p className="text-sm text-[#6b6454]">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function useDashboardSummary() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    const fetchSummary = async () => {
      try {
        const response = await api.get("/api/v1/dashboard/summary");
        if (!ignore) {
          setSummary(response?.data?.data ?? null);
        }
      } catch {
        if (!ignore) {
          setSummary(null);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    };

    fetchSummary();
    return () => {
      ignore = true;
    };
  }, []);

  return { summary, loading };
}

export function BranchAdminDashboard() {
  const { summary, loading } = useDashboardSummary();
  const user = useSelector((state) => state.auth.user);

  return (
    <PageShell
      title="Branch Dashboard"
      subtitle={`${user?.first_name || "Branch"} ${user?.last_name || "Admin"}`.trim() || "Branch Admin"}
    >
      {loading ? (
        <div className="rounded-2xl border border-[#e7dfd1] bg-white p-6 text-sm text-[#625847]">Loading branch overview…</div>
      ) : (
        <>
          <MetricGrid summary={summary} />
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <div className="rounded-2xl border border-[#e7dfd1] bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-[#1d1a12]">Branch summary</h2>
              <ul className="mt-4 space-y-3 text-sm text-[#4d473d]">
                <li className="flex items-center justify-between border-b border-[#f1ecdf] pb-2"><span>Today's sales</span><strong>{formatCurrency(summary?.today_sales)}</strong></li>
                <li className="flex items-center justify-between border-b border-[#f1ecdf] pb-2"><span>Monthly revenue</span><strong>{formatCurrency(summary?.monthly_revenue)}</strong></li>
                <li className="flex items-center justify-between border-b border-[#f1ecdf] pb-2"><span>Active schemes</span><strong>{summary?.active_schemes ?? 0}</strong></li>
                <li className="flex items-center justify-between"><span>Staff</span><strong>{summary?.total_staff ?? 0}</strong></li>
              </ul>
            </div>
            <div className="rounded-2xl border border-[#e7dfd1] bg-white p-5 shadow-sm">
              <h2 className="text-lg font-bold text-[#1d1a12]">Quick actions</h2>
              <QuickActions />
            </div>
          </div>
        </>
      )}
    </PageShell>
  );
}

export function StaffDashboard() {
  const { summary, loading } = useDashboardSummary();
  const user = useSelector((state) => state.auth.user);

  return (
    <PageShell
      title="Staff Dashboard"
      subtitle={`${user?.first_name || "Staff"} ${user?.last_name || "Member"}`.trim() || "Staff"}
    >
      {loading ? (
        <div className="rounded-2xl border border-[#e7dfd1] bg-white p-6 text-sm text-[#625847]">Loading staff overview…</div>
      ) : (
        <>
          <div className="rounded-2xl border border-[#e7dfd1] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#1d1a12]">Quick actions</h2>
            <QuickActions />
          </div>
          <div className="rounded-2xl border border-[#e7dfd1] bg-white p-5 shadow-sm">
            <h2 className="text-lg font-bold text-[#1d1a12]">Today at the counter</h2>
            <div className="mt-4 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-[#4d473d]">
              <div className="rounded-xl bg-[#fff8e8] border border-[#f5d683] p-4"><p className="text-[10px] uppercase tracking-[0.18em]">Today sales</p><p className="mt-2 text-2xl font-black text-[#5a3d00]">{formatCurrency(summary?.today_sales)}</p></div>
              <div className="rounded-xl bg-[#f4f8ff] border border-[#bfd6f8] p-4"><p className="text-[10px] uppercase tracking-[0.18em]">Monthly revenue</p><p className="mt-2 text-2xl font-black text-[#1f4470]">{formatCurrency(summary?.monthly_revenue)}</p></div>
              <div className="rounded-xl bg-[#f4fbf8] border border-[#b8d9c2] p-4"><p className="text-[10px] uppercase tracking-[0.18em]">Active schemes</p><p className="mt-2 text-2xl font-black text-[#1d5f3b]">{summary?.active_schemes ?? 0}</p></div>
            </div>
          </div>
        </>
      )}
    </PageShell>
  );
}
