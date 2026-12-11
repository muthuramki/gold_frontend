import { useState } from "react";
import { Link } from "react-router-dom";
import { approveSchemePayment, getPendingSchemePayments, rejectSchemePayment } from "../services/enrollments";
import { useLoad } from "../hooks/useLoad";
import { apiError, formatDateTime, formatINR, titleCase } from "../utils/format";
import { TD } from "../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, Table } from "../Components/common/ui";

export default function SchemePayments() {
  const { data, loading, error, reload } = useLoad(() => getPendingSchemePayments(), []);
  const [busy, setBusy] = useState(null);
  const [actionError, setActionError] = useState("");
  const [message, setMessage] = useState("");
  const items = data?.items || [];

  const act = async (txn, approve) => {
    if (!approve && !window.confirm(`Reject ${formatINR(txn.amount)} from ${txn.customer_name}?`)) return;
    try {
      setBusy(txn.transaction_id);
      setActionError("");
      await (approve ? approveSchemePayment(txn.transaction_id) : rejectSchemePayment(txn.transaction_id));
      setMessage(`${approve ? "Approved" : "Rejected"} ${formatINR(txn.amount)} from ${txn.customer_name}`);
      reload();
    } catch (err) {
      setActionError(apiError(err, "Action failed"));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title="Pending UPI approvals"
        subtitle="Scheme installments paid by customers from the app. Verify the UTR in your bank statement before approving."
        actions={<Button variant="outline" onClick={reload}>Refresh</Button>}
      />
      {message && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-sm text-emerald-800">{message}</div>}
      <ErrorBox message={actionError} />
      <Card bodyClassName="p-0">
        {loading && !data ? (
          <Loading />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text="No payments waiting for approval" />
        ) : (
          <Table headers={["Submitted", "Customer", "Enrollment", "Amount", "Mode", "Reference / UTR", "Action"]}>
            {items.map((t) => (
              <tr key={t.transaction_id} className="border-b border-[#F2EEE8] last:border-0">
                <td className={TD}>{formatDateTime(t.submitted_on)}</td>
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{t.customer_name}</p>
                  <p className="text-[11px] text-stone-400">{t.customer_phone}</p>
                </td>
                <td className={TD}>
                  <Link to={`/enrollments/${t.enrollment_id}`} className="text-[#C58E18] font-semibold hover:underline">{t.enrollment_number}</Link>
                </td>
                <td className={`${TD} font-semibold`}>{formatINR(t.amount)}</td>
                <td className={TD}>{titleCase(t.payment_mode)}</td>
                <td className={TD}>{t.reference || "-"}</td>
                <td className={TD}>
                  <div className="flex gap-2">
                    <Button variant="success" disabled={busy === t.transaction_id} onClick={() => act(t, true)}>Approve</Button>
                    <Button variant="danger" disabled={busy === t.transaction_id} onClick={() => act(t, false)}>Reject</Button>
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
