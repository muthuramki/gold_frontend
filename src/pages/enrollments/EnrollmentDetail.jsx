import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { collectInstallment, getEnrollment } from "../../services/enrollments";
import { useLoad } from "../../hooks/useLoad";
import { apiError, formatGrams, formatINR, PAYMENT_MODES } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Button, Card, ErrorBox, Field, Loading, PageHeader } from "../../Components/common/ui";
import { EnrollmentOverview, InstallmentSchedule, MaturityBlock, Passbook } from "../../Components/schemes/SchemeBlocks";

function dueAmount(e) {
  const next = (e.installments || []).find((i) => i.status !== "paid");
  return next?.amount ?? e.monthly_amount ?? "";
}

function CollectForm({ enrollment, onDone }) {
  const [form, setForm] = useState({ amount: String(dueAmount(enrollment)), payment_mode: "cash", reference: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (ev) => {
    ev.preventDefault();
    if (!(Number(form.amount) > 0)) return setError("Enter an amount");
    try {
      setSaving(true);
      setError("");
      const res = await collectInstallment(enrollment.enrollment_id, {
        amount: Number(form.amount),
        payment_mode: form.payment_mode,
        reference: form.reference || null,
      });
      onDone(res);
    } catch (err) {
      setError(apiError(err, "Unable to record installment"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title="Collect installment">
      <form onSubmit={submit} className="flex flex-col gap-3">
        <Field label="Amount (₹)">
          <input className={INPUT} type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        </Field>
        <Field label="Payment mode">
          <select className={INPUT} value={form.payment_mode} onChange={(e) => setForm({ ...form, payment_mode: e.target.value })}>
            {PAYMENT_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </Field>
        <Field label="Reference (optional)">
          <input className={INPUT} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="UTR / cheque no." />
        </Field>
        <ErrorBox message={error} />
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : `Collect ${formatINR(form.amount)}`}</Button>
      </form>
    </Card>
  );
}

export default function EnrollmentDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: e, loading, error, reload } = useLoad(() => getEnrollment(id), [id]);
  const [receipt, setReceipt] = useState(null);

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader
        title={e ? `${e.customer_name} — ${e.scheme_name}` : "Enrollment"}
        subtitle={e ? `${e.enrollment_number} · ${e.customer_phone || ""}` : ""}
        actions={<Button variant="outline" onClick={() => navigate("/enrollments")}><ArrowLeft size={14} /> All enrollments</Button>}
      />
      {loading && !e ? (
        <Loading text="Loading enrollment..." />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : e ? (
        <div className="grid xl:grid-cols-[1fr_340px] gap-4 items-start">
          <div className="flex flex-col gap-4 min-w-0">
            <EnrollmentOverview e={e} />
            <InstallmentSchedule installments={e.installments} />
            <Passbook entries={e.passbook} />
          </div>
          <div className="flex flex-col gap-4">
            {receipt && (
              <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[12px] text-emerald-800">
                Receipt {receipt.receipt_number} recorded{Number(receipt.gold_grams) ? ` · ${formatGrams(receipt.gold_grams)} gold credited` : ""}.
              </div>
            )}
            {e.status === "active" && (
              <CollectForm
                key={e.installments_paid}
                enrollment={e}
                onDone={(res) => {
                  setReceipt(res);
                  reload();
                }}
              />
            )}
            <MaturityBlock maturity={e.maturity} />
          </div>
        </div>
      ) : null}
    </div>
  );
}
