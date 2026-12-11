// SUPER_ADMIN home: platform-wide dashboard across every shop.
import { Navigate, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { hasAnyRole } from "../utils/roleUtils";
import { Building2, Plus, RefreshCw, Store } from "lucide-react";
import { getPlatformDashboard } from "../services/shops";
import { useLoad } from "../hooks/useLoad";
import { formatDateTime, formatINR, formatNumber } from "../utils/format";
import { formatCompactINR } from "../utils/money";
import { TD } from "../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, StatCard, StatusBadge, Table } from "../Components/common/ui";

const RATE_ROWS = [
  { key: "gold_24k", label: "Gold 24K" },
  { key: "gold_22k", label: "Gold 22K" },
  { key: "gold_18k", label: "Gold 18K" },
  { key: "silver", label: "Silver" },
];

function SalesTrend({ points }) {
  const max = Math.max(1, ...points.map((p) => Number(p.sales || 0)));
  return (
    <div className="flex items-end gap-2 h-40 pt-4">
      {points.map((p) => {
        const value = Number(p.sales || 0);
        const d = new Date(p.date);
        return (
          <div key={p.date} className="flex-1 flex flex-col items-center justify-end h-full group relative">
            <div className="absolute -top-1 opacity-0 group-hover:opacity-100 transition pointer-events-none bg-[#1E1B39] text-white text-[10px] font-bold px-2 py-1 rounded-lg whitespace-nowrap">
              {formatINR(value)}
            </div>
            <div className="w-full rounded-t-lg bg-[#C99A2E]/80" style={{ height: `${Math.max(2, (value / max) * 100)}%` }} />
            <span className="text-[10px] text-stone-400 mt-1">{d.toLocaleDateString("en-IN", { day: "2-digit", month: "short" })}</span>
          </div>
        );
      })}
    </div>
  );
}

export default function PlatformDashboardRoute() {
  const user = useSelector((state) => state.auth.user);
  // /dashboard is also routed for SHOP_ADMIN; their home is the store dashboard.
  if (!hasAnyRole(user, ["SUPER_ADMIN"])) return <Navigate to="/shop_dashboard" replace />;
  return <PlatformDashboard />;
}

function PlatformDashboard() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useLoad(() => getPlatformDashboard(), []);

  if (loading && !data) return <Loading text="Loading platform dashboard..." />;
  if (error && !data) return <ErrorBox message={error} onRetry={reload} />;

  const t = data?.totals || {};
  const shops = data?.shops || [];
  const recent = data?.recent_invoices || [];
  const rates = data?.rates || {};

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Platform Dashboard"
        subtitle={`All shops at a glance · ${new Date().toLocaleDateString("en-IN", { weekday: "long", day: "2-digit", month: "long", year: "numeric" })}`}
        actions={
          <>
            <Button variant="outline" onClick={reload} disabled={loading}><RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh</Button>
            <Button variant="outline" onClick={() => navigate("/shops")}><Store size={14} /> Manage shops</Button>
            <Button onClick={() => navigate("/shops/add")}><Plus size={14} /> Add shop</Button>
          </>
        }
      />
      {error && <ErrorBox message={error} onRetry={reload} />}

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard label="Shops" value={formatNumber(t.shops)} hint={`${formatNumber(t.active_shops)} active`} tone="gold" />
        <StatCard label="Branches" value={formatNumber(t.branches)} tone="grey" />
        <StatCard label="Customers" value={formatNumber(t.customers)} hint={`${formatNumber(t.new_customers_month)} new this month`} tone="blue" />
        <StatCard label="Today's sales" value={formatCompactINR(t.today_sales)} hint={`${formatNumber(t.today_invoices)} invoices`} tone="green" />
        <StatCard label="This month's sales" value={formatCompactINR(t.month_sales)} hint={`${formatNumber(t.month_invoices)} invoices`} tone="green" />
        <StatCard label="Scheme collections (month)" value={formatCompactINR(t.month_collections)} hint={`Today ${formatCompactINR(t.today_collections)}`} tone="gold" />
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        <StatCard label="Active scheme enrolments" value={formatNumber(t.active_enrollments)} tone="blue" />
        <StatCard label="Pending UPI approvals" value={formatNumber(t.pending_upi_approvals)} tone={t.pending_upi_approvals ? "red" : "grey"} />
        <StatCard label="Installments this month" value={formatNumber(t.month_collection_count)} tone="grey" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[2fr_1fr] gap-5 items-start">
        <Card title="Sales – last 7 days">
          {(data?.sales_trend || []).length ? <SalesTrend points={data.sales_trend} /> : <Empty text="No sales yet" />}
        </Card>
        <Card title="Today's market rate (per gram)" actions={<span className="text-[10px] text-stone-400">{rates.effective_date ? new Date(rates.effective_date).toLocaleDateString("en-IN") : "No rate set"}</span>}>
          <div className="flex flex-col divide-y divide-[#F2EDE4]">
            {RATE_ROWS.map((r) => (
              <div key={r.key} className="flex items-center justify-between py-2.5">
                <span className="text-[12px] font-semibold text-stone-600">{r.label}</span>
                <span className="text-[14px] font-extrabold text-[#C58E18]">{rates[r.key] ? formatINR(rates[r.key]) : "-"}</span>
              </div>
            ))}
          </div>
          {rates.source && <p className="text-[10px] text-stone-400 mt-2">Source: {rates.source}</p>}
        </Card>
      </div>

      <Card title="Shop performance (this month)" bodyClassName="p-0" actions={<button type="button" onClick={() => navigate("/shops")} className="text-[11px] font-bold text-[#C58E18] hover:underline">All shops</button>}>
        {shops.length === 0 ? (
          <Empty text="No shops yet — add the first jewellery shop" />
        ) : (
          <Table headers={["Shop", "Status", "Branches", "Customers", "Today", "This month", "Scheme collections", "Active schemes"]}>
            {shops.map((s) => (
              <tr key={s.shop_id} onClick={() => navigate(`/shops/${s.shop_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={TD}>
                  <div className="flex items-center gap-2">
                    <Building2 size={14} className="text-[#C58E18]" />
                    <div>
                      <p className="font-semibold text-stone-800">{s.name}</p>
                      <p className="text-[11px] text-stone-400">{s.city || "-"}</p>
                    </div>
                  </div>
                </td>
                <td className={TD}><StatusBadge status={s.status} /></td>
                <td className={TD}>{formatNumber(s.branch_count)}</td>
                <td className={TD}>{formatNumber(s.customer_count)}</td>
                <td className={TD}>{formatINR(s.today_sales)}</td>
                <td className={`${TD} font-semibold text-[#C58E18]`}>{formatINR(s.month_sales)}</td>
                <td className={TD}>{formatINR(s.month_collections)}</td>
                <td className={TD}>{formatNumber(s.active_enrollments)}</td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Card title="Recent invoices (all shops)" bodyClassName="p-0">
        {recent.length === 0 ? (
          <Empty text="No invoices raised yet" />
        ) : (
          <Table headers={["Invoice", "Date", "Shop / Branch", "Customer", "Amount", "Status"]}>
            {recent.map((inv) => (
              <tr key={inv.invoice_id} onClick={() => navigate(`/billing/invoices/${inv.invoice_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={`${TD} font-semibold text-[#C58E18]`}>{inv.invoice_number}</td>
                <td className={TD}>{formatDateTime(inv.date)}</td>
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{inv.shop_name}</p>
                  <p className="text-[11px] text-stone-400">{inv.branch_name}</p>
                </td>
                <td className={TD}>{inv.customer_name}</td>
                <td className={`${TD} font-semibold`}>{formatINR(inv.total_amount)}</td>
                <td className={TD}><StatusBadge status={inv.payment_status} /></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
