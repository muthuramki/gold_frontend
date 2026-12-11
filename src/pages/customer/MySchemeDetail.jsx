import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Smartphone } from "lucide-react";
import { getMyScheme, payInstallment } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { apiError, formatINR } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Button, Card, ErrorBox, Field, Loading, PageHeader } from "../../Components/common/ui";
import { EnrollmentOverview, InstallmentSchedule, MaturityBlock, Passbook } from "../../Components/schemes/SchemeBlocks";

function nextDueAmount(e) {
  const next = (e.installments || []).find((i) => i.status !== "paid");
  return next ? next.amount : e.monthly_amount;
}

function PayByUpi({ e, onPaid }) {
  const payTo = e.pay_to || {};
  const pending = (e.passbook || []).filter((p) => p.status === "pending");
  const [amount, setAmount] = useState(String(nextDueAmount(e) || ""));
  const [reference, setReference] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const submit = async (ev) => {
    ev.preventDefault();
    setMessage("");
    const value = Number(amount);
    if (!Number.isFinite(value) || value <= 0) return setError("Enter the amount you paid");
    if (reference.trim().length < 4) return setError("Enter the UPI transaction reference (UTR) from your payment app — at least 4 characters");
    try {
      setSaving(true);
      setError("");
      const res = await payInstallment(e.enrollment_id, { amount: value, reference: reference.trim() });
      setReference("");
      setMessage(res?.message || "Payment submitted. It will reflect in your passbook once the shop verifies it.");
      onPaid();
    } catch (err) {
      setError(apiError(err, "Could not submit the payment"));
    } finally {
      setSaving(false);
    }
  };

  if (e.status !== "active") {
    return (
      <Card title="Pay installment">
        <p className="text-[12px] text-stone-500">This scheme is {e.status}. No further installments are due.</p>
      </Card>
    );
  }

  return (
    <Card title={<span className="flex items-center gap-2"><Smartphone size={14} /> Pay installment by UPI</span>}>
      <div className="flex flex-col gap-3">
        <div className="rounded-xl bg-[#fff8e8] border border-[#f5d683] p-3 text-[12px] text-[#5a3d00]">
          <p className="font-bold">{payTo.shop || "Your jeweller"}{payTo.branch ? ` · ${payTo.branch}` : ""}</p>
          {payTo.phone && <p>UPI / phone: <strong>{payTo.phone}</strong></p>}
        </div>
        <p className="text-[11px] text-stone-500">
          Pay {formatINR(nextDueAmount(e))} with any UPI app to the shop, then enter the amount and the UPI transaction reference (UTR) here.
          The shop verifies it before it shows in your passbook. You can also pay in cash at the branch.
        </p>
        {pending.length > 0 && (
          <p className="text-[11px] font-semibold text-amber-700">
            {pending.length} payment{pending.length > 1 ? "s" : ""} awaiting verification by the shop.
          </p>
        )}
        <form onSubmit={submit} className="flex flex-col gap-3">
          <Field label="Amount paid (₹)"><input className={INPUT} inputMode="decimal" value={amount} onChange={(ev) => { setAmount(ev.target.value.replace(/[^\d.]/g, "")); setError(""); }} /></Field>
          <Field label="UPI transaction reference (UTR)"><input className={INPUT} value={reference} maxLength={100} onChange={(ev) => { setReference(ev.target.value); setError(""); }} placeholder="e.g. 4123 5678 9012" /></Field>
          <ErrorBox message={error} />
          {message && <p className="text-[12px] text-emerald-700">{message}</p>}
          <Button type="submit" disabled={saving}>{saving ? "Submitting..." : "Submit payment"}</Button>
        </form>
      </div>
    </Card>
  );
}

export default function MySchemeDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: e, loading, error, reload } = useLoad(() => getMyScheme(id), [id]);

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title={e?.scheme_name || "Scheme"}
        subtitle={e?.enrollment_number}
        actions={<Button variant="outline" onClick={() => navigate("/customer/schemes")}><ArrowLeft size={14} /> My schemes</Button>}
      />
      {loading && !e ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : e ? (
        <div className="grid xl:grid-cols-[1fr_340px] gap-4 items-start">
          <div className="flex flex-col gap-4 min-w-0">
            <EnrollmentOverview e={e} />
            <Passbook entries={e.passbook} />
            <InstallmentSchedule installments={e.installments} />
          </div>
          <div className="flex flex-col gap-4">
            <PayByUpi e={e} onPaid={reload} />
            <MaturityBlock maturity={e.maturity} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
