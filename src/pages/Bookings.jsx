import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBookings, updateBookingStatus } from "../services/billing";
import { useLoad } from "../hooks/useLoad";
import { apiError, formatDateTime, formatINR, titleCase } from "../utils/format";
import { TD } from "../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, StatusBadge, Table } from "../Components/common/ui";

const STATUSES = ["", "placed", "confirmed", "ready", "completed", "cancelled"];
const OPEN = ["placed", "confirmed", "ready"];

export default function Bookings() {
  const navigate = useNavigate();
  const [status, setStatus] = useState("");
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState("");
  const { data, loading, error, reload } = useLoad(() => getBookings({ status: status || undefined }), [status]);
  const items = data?.items || [];

  const move = async (b, next) => {
    if (next === "cancelled" && !window.confirm(`Cancel booking ${b.booking_number}?`)) return;
    try {
      setBusy(b.booking_id);
      setActionError("");
      await updateBookingStatus(b.booking_id, next);
      reload();
    } catch (err) {
      setActionError(apiError(err, "Unable to update booking"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="Bookings" subtitle="Reservations placed from the customer app for pickup at a branch" />
      <ErrorBox message={actionError} />
      <Card bodyClassName="p-0">
        <div className="flex flex-wrap gap-2 px-5 py-3 border-b border-[#EFEAE0]">
          {STATUSES.map((s) => (
            <button
              key={s || "all"}
              type="button"
              onClick={() => setStatus(s)}
              className={`px-4 py-1.5 text-[11px] font-bold rounded-full capitalize transition ${status === s ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}
            >
              {s || "All"}
            </button>
          ))}
        </div>
        {loading && !data ? (
          <Loading text="Loading bookings..." />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text="No bookings" />
        ) : (
          <Table headers={["Booking", "Customer", "Items", "Estimate", "Status", "Actions"]}>
            {items.map((b) => (
              <tr key={b.booking_id} className="border-b border-[#F2EEE8] last:border-0 align-top">
                <td className={TD}>
                  <p className="font-semibold text-[#C58E18]">{b.booking_number}</p>
                  <p className="text-[10px] text-stone-400">{formatDateTime(b.date)}</p>
                  {b.notes && <p className="text-[10px] text-stone-500 mt-0.5">“{b.notes}”</p>}
                </td>
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{b.customer_name}</p>
                  <p className="text-[11px] text-stone-400">{b.customer_phone}</p>
                </td>
                <td className={TD}>
                  {(b.items || []).map((i) => (
                    <p key={i.product_id} className="text-[11px]">{i.name} x {i.quantity} <span className="text-stone-400">@ {formatINR(i.unit_price)}</span></p>
                  ))}
                </td>
                <td className={`${TD} font-semibold`}>{formatINR(b.estimated_total)}</td>
                <td className={TD}><StatusBadge status={b.status} /></td>
                <td className={TD}>
                  <div className="flex flex-wrap gap-1.5">
                    {(b.next_statuses || []).map((next) => (
                      <Button key={next} variant={next === "cancelled" ? "danger" : "outline"} disabled={busy === b.booking_id} onClick={() => move(b, next)} className="px-3 py-1.5">
                        {next === "cancelled" ? "Cancel" : `Mark ${titleCase(next)}`}
                      </Button>
                    ))}
                    {OPEN.includes(b.status) && !b.invoice_id && (
                      <Button className="px-3 py-1.5" onClick={() => navigate("/billing", { state: { booking: b } })}>Bill this booking</Button>
                    )}
                    {b.invoice_id && (
                      <Button variant="outline" className="px-3 py-1.5" onClick={() => navigate(`/billing/invoices/${b.invoice_id}`)}>View invoice</Button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </div>
  );
}
