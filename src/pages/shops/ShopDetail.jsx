import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Power } from "lucide-react";
import { getShop, setShopStatus } from "../../services/shops";
import { useLoad } from "../../hooks/useLoad";
import { apiError, formatDateTime, formatINR, formatNumber } from "../../utils/format";
import { formatCompactINR } from "../../utils/money";
import { TD } from "../../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, Modal, PageHeader, StatCard, StatusBadge, Table } from "../../Components/common/ui";
import PayoutAccountsCard from "../../Components/shops/PayoutAccountsCard";

function Info({ label, value, mono }) {
  return (
    <div>
      <p className="text-[10px] uppercase tracking-wider font-semibold text-stone-400">{label}</p>
      <p className={`text-[13px] font-semibold text-stone-800 mt-0.5 break-words ${mono ? "font-mono" : ""}`}>{value || "-"}</p>
    </div>
  );
}

export default function ShopDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: shop, loading, error, reload, setData } = useLoad(() => getShop(id), [id]);
  const [confirm, setConfirm] = useState(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  async function changeStatus(status) {
    setBusy(true);
    setActionError("");
    try {
      const updated = await setShopStatus(id, status);
      setData({ ...shop, status: updated.status, admin: updated.admin });
      setConfirm(null);
    } catch (err) {
      setActionError(apiError(err, "Unable to change status"));
    } finally {
      setBusy(false);
    }
  }

  if (loading && !shop) return <Loading text="Loading shop..." />;
  if (error) return <ErrorBox message={error} onRetry={reload} />;
  if (!shop) return <Empty text="Shop not found" />;

  const totals = shop.totals || {};
  const active = shop.status === "active";

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title={shop.name}
        subtitle={[shop.legal_name, shop.city].filter(Boolean).join(" · ") || "Shop details"}
        actions={
          <>
            <Button variant="outline" onClick={() => navigate("/shops")}><ArrowLeft size={14} /> Shops</Button>
            <Button variant="outline" onClick={() => navigate(`/shops/${id}/edit`)}><Pencil size={14} /> Edit</Button>
            {active ? (
              <Button variant="danger" onClick={() => setConfirm("inactive")}><Power size={14} /> Deactivate</Button>
            ) : (
              <Button variant="success" onClick={() => setConfirm("active")}><Power size={14} /> Activate</Button>
            )}
          </>
        }
      />
      <ErrorBox message={actionError} />

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        <StatCard label="Today's sales" value={formatCompactINR(shop.today_sales)} tone="green" />
        <StatCard label="This month" value={formatCompactINR(shop.month_sales)} tone="green" />
        <StatCard label="All-time sales" value={formatCompactINR(totals.total_sales)} hint={`${formatNumber(totals.invoice_count)} invoices`} tone="gold" />
        <StatCard label="Scheme collected" value={formatCompactINR(totals.scheme_collected)} hint={`${formatNumber(shop.active_enrollments)} active schemes`} tone="gold" />
        <StatCard label="Customers" value={formatNumber(shop.customer_count)} tone="blue" />
        <StatCard label="Branches / staff" value={`${formatNumber(shop.branch_count)} / ${formatNumber(totals.staff)}`} hint={`${formatNumber(totals.products)} products`} tone="grey" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Shop" actions={<StatusBadge status={shop.status} />}>
          <div className="grid grid-cols-2 gap-4">
            <Info label="GSTIN" value={shop.gst_number} mono />
            <Info label="Phone" value={shop.phone} />
            <Info label="Email" value={shop.email} />
            <Info label="Plan" value={shop.subscription_plan} />
            <div className="col-span-2"><Info label="Address" value={shop.address} /></div>
            <Info label="Onboarded" value={formatDateTime(shop.created_at)} />
          </div>
        </Card>
        <Card title="Shop admin" actions={shop.admin && <StatusBadge status={shop.admin.is_active ? "active" : "cancelled"} label={shop.admin.is_active ? "Login enabled" : "Login disabled"} />}>
          {shop.admin ? (
            <div className="grid grid-cols-2 gap-4">
              <Info label="Name" value={shop.admin.name} />
              <Info label="Mobile" value={shop.admin.phone} />
              <div className="col-span-2"><Info label="Login email" value={shop.admin.email} /></div>
              <Info label="Last login" value={shop.admin.last_login_at ? formatDateTime(shop.admin.last_login_at) : "Never"} />
            </div>
          ) : (
            <Empty text="No admin linked" />
          )}
        </Card>
      </div>

      <Card title="Branches" bodyClassName="p-0">
        {(shop.branches || []).length === 0 ? (
          <Empty text="No branches yet" />
        ) : (
          <Table headers={["Branch", "Code", "City", "Staff", "Customers", "Pieces in stock", "Sales (month)", "Status"]}>
            {shop.branches.map((b) => (
              <tr key={b.branch_id} onClick={() => navigate(`/branches/${b.branch_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={TD}>
                  <span className="font-semibold text-stone-800">{b.branch_name}</span>
                  {b.is_head_branch && <span className="ml-2 text-[9px] font-bold uppercase text-[#C58E18]">Head</span>}
                </td>
                <td className={TD}>{b.branch_code}</td>
                <td className={TD}>{b.city || "-"}</td>
                <td className={TD}>{formatNumber(b.staff_count)}</td>
                <td className={TD}>{formatNumber(b.customer_count)}</td>
                <td className={TD}>{formatNumber(b.stock_quantity)}</td>
                <td className={`${TD} font-semibold text-[#C58E18]`}>{formatINR(b.month_sales)}</td>
                <td className={TD}><StatusBadge status={b.status} /></td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <PayoutAccountsCard shopId={id} branches={shop.branches || []} />

      <Modal open={Boolean(confirm)} title={confirm === "active" ? "Activate shop" : "Deactivate shop"} onClose={() => setConfirm(null)}>
        <p className="text-sm text-stone-600">
          {confirm === "active"
            ? `Activate ${shop.name}? The shop admin will be able to log in again.`
            : `Deactivate ${shop.name}? The shop admin (${shop.admin?.email || "-"}) will no longer be able to use the app. Data is kept and the shop can be re-activated later.`}
        </p>
        <div className="flex justify-end gap-2 mt-5">
          <Button variant="outline" onClick={() => setConfirm(null)}>Cancel</Button>
          <Button variant={confirm === "active" ? "success" : "danger"} disabled={busy} onClick={() => changeStatus(confirm)}>
            {busy ? "Please wait..." : confirm === "active" ? "Activate" : "Deactivate"}
          </Button>
        </div>
      </Modal>
    </div>
  );
}
