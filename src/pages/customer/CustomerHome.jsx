import { Link, useNavigate } from "react-router-dom";
import { getCustomerGoldRate, getMyOrders, getMyProfile, getMySchemes } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { formatDate, formatGrams, formatINR, formatNumber } from "../../utils/format";
import { Card, Empty, ErrorBox, Loading, StatCard, StatusBadge } from "../../Components/common/ui";
import GoldRateCard from "../../Components/customer/GoldRateCard";

async function loadHome() {
  const [profile, rates, schemes, orders] = await Promise.all([
    getMyProfile(),
    getCustomerGoldRate(),
    getMySchemes(),
    getMyOrders({ page: 1, page_size: 5 }),
  ]);
  return { profile, rates, schemes, orders };
}

export default function CustomerHome() {
  const navigate = useNavigate();
  const { data, loading, error, reload } = useLoad(loadHome, []);

  if (loading && !data) return <Loading text="Loading your account..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;

  const { profile, rates, schemes, orders } = data;
  const summary = schemes?.summary || {};
  const mySchemes = schemes?.items || [];
  const recent = orders?.items || [];

  return (
    <div className="px-1 py-2 flex flex-col gap-5">
      <div>
        <p className="text-[11px] uppercase tracking-[0.22em] text-[#7a6a3a]">{profile?.shop?.name || "Welcome"}</p>
        <h1 className="mt-1 text-2xl font-black text-[#1d1a12]">Welcome, {profile?.first_name || "Customer"}</h1>
        {profile?.branch?.name && <p className="text-xs text-stone-500 mt-1">Your branch: {profile.branch.name}{profile.branch.phone ? ` · ${profile.branch.phone}` : ""}</p>}
      </div>

      <GoldRateCard rates={rates} />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <StatCard label="Active schemes" value={formatNumber(summary.active)} tone="blue" />
        <StatCard label="Total saved" value={formatINR(summary.total_saved)} />
        <StatCard label="Gold accumulated" value={formatGrams(summary.total_gold_grams)} tone="green" />
      </div>

      <div className="grid xl:grid-cols-2 gap-4">
        <Card title="My schemes" actions={<Link to="/customer/schemes" className="text-[11px] font-bold text-[#C8942E]">View all</Link>} bodyClassName="p-0">
          {mySchemes.length === 0 ? (
            <Empty text="You have not joined a savings scheme yet" />
          ) : (
            mySchemes.slice(0, 4).map((e) => (
              <button type="button" key={e.enrollment_id} onClick={() => navigate(`/customer/schemes/${e.enrollment_id}`)} className="w-full text-left px-5 py-3 border-b border-[#F5F1EA] last:border-0 hover:bg-[#FFFCF5] flex justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-stone-800">{e.scheme_name}</p>
                  <p className="text-[11px] text-stone-400">{e.installments_paid}/{e.installments_total} paid · next due {formatDate(e.next_due_date)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[12px] font-bold">{formatINR(e.total_paid_amount)}</p>
                  <StatusBadge status={e.is_overdue ? "overdue" : e.status} label={e.is_overdue ? "Overdue" : undefined} />
                </div>
              </button>
            ))
          )}
        </Card>
        <Card title="Recent purchases" actions={<Link to="/customer/orders" className="text-[11px] font-bold text-[#C8942E]">View all</Link>} bodyClassName="p-0">
          {recent.length === 0 ? (
            <Empty text="No purchases yet" />
          ) : (
            recent.map((o) => (
              <button type="button" key={o.order_id} onClick={() => navigate(`/customer/orders/${o.order_id}`)} className="w-full text-left px-5 py-3 border-b border-[#F5F1EA] last:border-0 hover:bg-[#FFFCF5] flex justify-between gap-3">
                <div>
                  <p className="text-[12px] font-semibold text-stone-800">{o.invoice_number}</p>
                  <p className="text-[11px] text-stone-400">{formatDate(o.created_at)}</p>
                </div>
                <div className="text-right">
                  <p className="text-[12px] font-bold">{formatINR(o.total_amount)}</p>
                  <StatusBadge status={o.status} />
                </div>
              </button>
            ))
          )}
        </Card>
      </div>
    </div>
  );
}
