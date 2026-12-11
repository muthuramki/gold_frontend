// Reserve-for-pickup bookings placed by the customer.
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { getMyBookings, cancelMyBooking } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { apiError, formatDateTime, formatINR } from "../../utils/format";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, StatusBadge } from "../../Components/common/ui";

const CANCELLABLE = ["placed", "confirmed"];
const STATUS_HELP = {
  placed: "Waiting for the shop to confirm",
  confirmed: "Confirmed — the shop is getting it ready",
  ready: "Ready for pickup at the branch",
  completed: "Picked up and billed",
  cancelled: "Cancelled",
};

export default function MyBookings() {
  const navigate = useNavigate();
  const location = useLocation();
  const { data: items, loading, error, reload } = useLoad(() => getMyBookings(), []);
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState("");

  const cancel = async (b) => {
    if (!window.confirm(`Cancel booking ${b.booking_number}?`)) return;
    try {
      setBusy(b.booking_id);
      setActionError("");
      await cancelMyBooking(b.booking_id);
      reload();
    } catch (err) {
      setActionError(apiError(err, "Could not cancel the booking"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="My bookings" subtitle="Jewellery reserved for pickup at the branch" actions={<Button variant="outline" onClick={() => navigate("/customer/products")}>Browse jewellery</Button>} />
      {location.state?.placed && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
          Booking placed. The shop will confirm and keep it ready for you.
        </div>
      )}
      <ErrorBox message={actionError} />
      {loading && !items ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (items || []).length === 0 ? (
        <Card><Empty text="You have no bookings yet. Add jewellery to your cart and reserve it for pickup." /></Card>
      ) : (
        <div className="flex flex-col gap-3">
          {items.map((b) => (
            <Card key={b.booking_id} bodyClassName="p-5 flex flex-col gap-3">
              <div className="flex flex-wrap justify-between gap-3">
                <div>
                  <p className="text-[13px] font-bold text-stone-800">{b.booking_number}</p>
                  <p className="text-[11px] text-stone-400">{formatDateTime(b.created_at)}</p>
                  {b.branch && <p className="text-[11px] text-stone-500 mt-1">Pickup at <strong>{b.branch.name}</strong>{b.branch.address ? `, ${b.branch.address}` : ""}</p>}
                </div>
                <div className="text-right">
                  <StatusBadge status={b.status} />
                  <p className="text-[11px] text-stone-500 mt-1">{STATUS_HELP[b.status] || ""}</p>
                </div>
              </div>
              <div className="rounded-xl bg-[#FBFAF7] border border-[#F2EDE4] divide-y divide-[#F2EDE4]">
                {(b.items || []).map((i) => (
                  <div key={i.product_id} className="flex justify-between gap-3 px-4 py-2 text-[12px]">
                    <Link to={`/customer/products/${i.product_id}`} className="text-stone-700 hover:text-[#C8942E]">{i.name || `Product #${i.product_id}`} × {i.quantity}</Link>
                    <span className="font-semibold">{formatINR(Number(i.unit_price || 0) * i.quantity)}</span>
                  </div>
                ))}
              </div>
              {b.notes && <p className="text-[11px] text-stone-500">Note: {b.notes}</p>}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-[13px] font-bold">Estimated total {formatINR(b.estimated_total)}</p>
                <div className="flex gap-2">
                  {b.invoice_id && <Button variant="outline" onClick={() => navigate(`/customer/orders/${b.invoice_id}`)}>View invoice</Button>}
                  {CANCELLABLE.includes(b.status) && (
                    <Button variant="danger" onClick={() => cancel(b)} disabled={busy === b.booking_id}>{busy === b.booking_id ? "Cancelling..." : "Cancel booking"}</Button>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
