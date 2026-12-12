import { useState } from "react";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { ArrowLeft, Printer } from "lucide-react";
import { addInvoicePayment, getInvoice } from "../../services/billing";
import { useLoad } from "../../hooks/useLoad";
import { apiError, formatINR, PAYMENT_MODES } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Button, Card, ErrorBox, Field, Loading, PageHeader } from "../../Components/common/ui";
import InvoiceDocument from "../../Components/billing/InvoiceDocument";
import RazorpayCollect from "../../Components/billing/RazorpayCollect";

function CollectBalance({ invoice, onDone }) {
  const [form, setForm] = useState({ payment_mode: "cash", amount: String(invoice.balance_amount ?? ""), reference: "" });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    if (!(Number(form.amount) > 0)) return setError("Enter an amount");
    try {
      setSaving(true);
      setError("");
      const updated = await addInvoicePayment(invoice.invoice_id, {
        payment_mode: form.payment_mode,
        amount: Number(form.amount),
        reference: form.reference || null,
      });
      onDone(updated);
    } catch (err) {
      setError(apiError(err, "Unable to record payment"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card title={`Collect balance (${formatINR(invoice.balance_amount)} due)`} className="print:hidden">
      <form onSubmit={submit} className="grid md:grid-cols-4 gap-3 items-end">
        <Field label="Mode">
          <select className={INPUT} value={form.payment_mode} onChange={(e) => setForm({ ...form, payment_mode: e.target.value })}>
            {PAYMENT_MODES.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
          </select>
        </Field>
        <Field label="Amount (₹)">
          <input className={INPUT} type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} />
        </Field>
        <Field label="Reference">
          <input className={INPUT} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="UTR / cheque no." />
        </Field>
        <Button type="submit" disabled={saving}>{saving ? "Saving..." : "Record payment"}</Button>
      </form>
      {error && <div className="mt-3"><ErrorBox message={error} /></div>}
    </Card>
  );
}

export default function InvoiceView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: invoice, loading, error, reload, setData } = useLoad(() => getInvoice(id), [id]);
  const [params, setParams] = useSearchParams();
  const autoRazorpay = Number(params.get("razorpay")) || null; // set by POS when part of the bill is to be paid by QR / link

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <div className="print:hidden">
        <PageHeader
          title={invoice ? `Invoice ${invoice.invoice_number}` : "Invoice"}
          subtitle="GST tax invoice"
          actions={
            <>
              <Button variant="outline" onClick={() => navigate("/billing/invoices")}><ArrowLeft size={14} /> All invoices</Button>
              <Button variant="outline" onClick={() => navigate("/billing")}>New bill</Button>
              <Button onClick={() => window.print()} disabled={!invoice}><Printer size={14} /> Print</Button>
            </>
          }
        />
      </div>
      {loading && !invoice ? (
        <Loading text="Loading invoice..." />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : invoice ? (
        <>
          <RazorpayCollect
            invoice={invoice}
            onInvoice={setData}
            autoAmount={autoRazorpay}
            onAutoDone={() => setParams({}, { replace: true })}
          />
          {Number(invoice.balance_amount) > 0 && <CollectBalance key={invoice.paid_amount} invoice={invoice} onDone={setData} />}
          <InvoiceDocument invoice={invoice} />
        </>
      ) : null}
    </div>
  );
}
