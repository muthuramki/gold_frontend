// Counter dashboards for BRANCH_ADMIN and STAFF — all figures come from /staff-portal/dashboard.
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { BadgeCheck, CalendarCheck, FileText, PiggyBank, Receipt, RefreshCw } from "lucide-react";
import { getCounterDashboard } from "../services/staffPortal";
import { useLoad } from "../hooks/useLoad";
import { formatDate, formatDateTime, formatINR, formatNumber, titleCase } from "../utils/format";
import { TD } from "../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, StatCard, StatusBadge, Table } from "../Components/common/ui";
import GoldRateCard from "../Components/customer/GoldRateCard";

const QUICK_ACTIONS = [
  { to: "/billing", label: "New bill (POS)", icon: Receipt },
  { to: "/enrollments", label: "Collect installment", icon: PiggyBank },
  { to: "/scheme-payments", label: "UPI approvals", icon: BadgeCheck },
  { to: "/bookings", label: "App bookings", icon: CalendarCheck },
  { to: "/billing/invoices", label: "Invoices", icon: FileText },
];

function ViewAll({ to, label = "View all" }) {
  return <Link to={to} className="text-[11px] font-bold text-[#C8942E] hover:underline">{label}</Link>;
}

function QuickActions() {
  return (
    <Card title="Quick actions">
      <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
        {QUICK_ACTIONS.map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="rounded-xl border border-[#f5d683] bg-[#fff8e8] p-3 text-[12px] font-semibold text-[#5a3d00] hover:shadow-sm transition flex items-center gap-2">
            <Icon size={15} /> {label}
          </Link>
        ))}
      </div>
    </Card>
  );
}

function SchemeDueList({ title, block, emptyText, overdue }) {
  const navigate = useNavigate();
  const items = block?.items || [];
  return (
    <Card title={`${title} (${formatNumber(block?.count)})`} actions={<ViewAll to={overdue ? "/enrollments?overdue=1" : "/enrollments"} />} bodyClassName="p-0">
      {items.length === 0 ? (
        <Empty text={emptyText} />
      ) : (
        items.map((e) => (
          <button
            type="button"
            key={e.enrollment_id}
            onClick={() => navigate(`/enrollments/${e.enrollment_id}`)}
            className="w-full text-left px-5 py-3 border-b border-[#F5F1EA] last:border-0 hover:bg-[#FFFCF5] flex justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-stone-800 truncate">{e.customer_name || "-"} <span className="font-normal text-stone-400">{e.customer_phone}</span></p>
              <p className="text-[11px] text-stone-400 truncate">{e.scheme_name} · {e.enrollment_number}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[12px] font-bold">{formatINR(e.monthly_amount)}</p>
              {overdue ? (
                <StatusBadge status="overdue" label={`${e.days_overdue} days overdue`} />
              ) : (
                <p className="text-[10px] text-stone-400">due {formatDate(e.next_due_date)}</p>
              )}
            </div>
          </button>
        ))
      )}
    </Card>
  );
}

function BookingsCard({ bookings }) {
  const items = bookings?.items || [];
  return (
    <Card title={`Open bookings (${formatNumber(bookings?.open_total)})`} actions={<ViewAll to="/bookings" />} bodyClassName="p-0">
      <div className="grid grid-cols-3 gap-2 px-5 py-3 border-b border-[#F2EDE4] text-center">
        {["placed", "confirmed", "ready"].map((s) => (
          <div key={s}>
            <p className="text-lg font-black text-stone-800">{formatNumber(bookings?.[s])}</p>
            <p className="text-[10px] uppercase tracking-wider text-stone-400">{s === "ready" ? "Ready for pickup" : titleCase(s)}</p>
          </div>
        ))}
      </div>
      {items.length === 0 ? (
        <Empty text="No open bookings from the customer app" />
      ) : (
        items.map((b) => (
          <Link key={b.booking_id} to="/bookings" className="px-5 py-3 border-b border-[#F5F1EA] last:border-0 hover:bg-[#FFFCF5] flex justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[12px] font-semibold text-stone-800">{b.booking_number}</p>
              <p className="text-[11px] text-stone-400 truncate">{b.customer_name} · {formatDateTime(b.date)}</p>
            </div>
            <div className="text-right shrink-0">
              <p className="text-[12px] font-bold">{formatINR(b.estimated_total)}</p>
              <StatusBadge status={b.status} />
            </div>
          </Link>
        ))
      )}
    </Card>
  );
}

function LowStockCard({ lowStock, showBranch }) {
  const navigate = useNavigate();
  const items = lowStock?.items || [];
  return (
    <Card title={`Low stock (${formatNumber(lowStock?.count)})`} actions={<ViewAll to="/products" />} bodyClassName="p-0">
      {items.length === 0 ? (
        <Empty text={`All products have ${lowStock?.threshold ?? 5} or more pieces`} />
      ) : (
        <Table headers={showBranch ? ["Product", "Branch", "Qty"] : ["Product", "Category", "Qty"]}>
          {items.map((p) => (
            <tr key={`${p.branch_id}-${p.product_id}`} onClick={() => navigate(`/products/${p.product_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
              <td className={TD}>
                <p className="font-semibold text-stone-800">{p.product_name}</p>
                <p className="text-[10px] text-stone-400">{p.sku}</p>
              </td>
              <td className={TD}>{showBranch ? p.branch_name : titleCase(p.category)}</td>
              <td className={TD}><StatusBadge status={p.quantity <= 0 ? "failed" : "pending"} label={p.quantity <= 0 ? "Out of stock" : `${p.quantity} left`} /></td>
            </tr>
          ))}
        </Table>
      )}
    </Card>
  );
}

function RecentInvoices({ invoices }) {
  const navigate = useNavigate();
  return (
    <Card title="Recent invoices" actions={<ViewAll to="/billing/invoices" />} bodyClassName="p-0">
      {invoices.length === 0 ? (
        <Empty text="No invoices yet" />
      ) : (
        <Table headers={["Invoice", "Customer", "Date", "Amount", "Status"]}>
          {invoices.map((i) => (
            <tr key={i.invoice_id} onClick={() => navigate(`/billing/invoices/${i.invoice_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
              <td className={`${TD} font-semibold text-[#C58E18]`}>
                {i.invoice_number}
                {i.created_by_me && <span className="ml-1 text-[9px] font-bold text-stone-400">(you)</span>}
              </td>
              <td className={TD}>{i.customer_name || "-"}</td>
              <td className={TD}>{formatDateTime(i.date)}</td>
              <td className={`${TD} font-semibold`}>{formatINR(i.total_amount)}</td>
              <td className={TD}><StatusBadge status={i.payment_status} /></td>
            </tr>
          ))}
        </Table>
      )}
    </Card>
  );
}

function CounterDashboard({ role }) {
  const user = useSelector((state) => state.auth.user);
  const { data, loading, error, reload } = useLoad(() => getCounterDashboard(), []);
  const name = `${user?.first_name || ""} ${user?.last_name || ""}`.trim();
  const isStaff = role === "STAFF";

  if (loading && !data) return <Loading text="Loading today's counter..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const sales = data.sales || {};
  const scope = data.scope || {};

  return (
    <div className="px-1 py-2 flex flex-col gap-5">
      <PageHeader
        title={isStaff ? `Good day${name ? `, ${name}` : ""}` : "Branch dashboard"}
        subtitle={`${scope.branch_name || (scope.shop_wide ? "All branches" : "")} · ${formatDate(data.date)}`}
        actions={<Button variant="outline" onClick={reload} disabled={loading}><RefreshCw size={14} className={loading ? "animate-spin" : ""} /> Refresh</Button>}
      />

      <GoldRateCard rates={data.rates} />

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3">
        <StatCard label="Today's sales" value={formatINR(sales.today_total)} hint={`${formatNumber(sales.today_count)} invoice${sales.today_count === 1 ? "" : "s"}`} />
        {isStaff ? (
          <StatCard label="My sales today" value={formatINR(sales.my_today_total)} hint={`${formatNumber(sales.my_today_count)} bill${sales.my_today_count === 1 ? "" : "s"} by you`} tone="green" />
        ) : (
          <StatCard label="This month" value={formatINR(sales.month_total)} hint={`${formatNumber(sales.month_count)} invoices`} tone="green" />
        )}
        <StatCard label="Installments due today" value={formatNumber(data.installments_due_today?.count)} hint={`${formatNumber(data.installments_overdue?.count)} overdue`} tone={data.installments_overdue?.count ? "red" : "blue"} />
        <StatCard label="UPI approvals pending" value={formatNumber(data.pending_upi?.count)} hint={data.pending_upi?.count ? `${formatINR(data.pending_upi.amount)} to verify` : "Nothing to verify"} tone="grey" />
      </div>
      {!isStaff && sales.pending_balance > 0 && (
        <p className="text-[12px] text-orange-700 -mt-2">
          {formatINR(sales.pending_balance)} is still to be collected on partially paid bills. <Link to="/billing/invoices" className="font-bold underline">Review invoices</Link>
        </p>
      )}

      <QuickActions />

      <div className="grid xl:grid-cols-2 gap-4">
        <SchemeDueList title="Installments due today" block={data.installments_due_today} emptyText="No scheme installments fall due today" />
        <SchemeDueList title="Overdue installments" block={data.installments_overdue} emptyText="No overdue installments" overdue />
        <BookingsCard bookings={data.bookings} />
        <LowStockCard lowStock={data.low_stock} showBranch={scope.shop_wide} />
      </div>

      <RecentInvoices invoices={data.recent_invoices || []} />
    </div>
  );
}

export function BranchAdminDashboard() {
  return <CounterDashboard role="BRANCH_ADMIN" />;
}

export function StaffDashboard() {
  return <CounterDashboard role="STAFF" />;
}
