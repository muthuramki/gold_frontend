import { useState } from "react";
import { createEnrollment } from "../../services/enrollments";
import { getSchemes } from "../../services/schemes";
import { useLoad } from "../../hooks/useLoad";
import { apiError, formatINR } from "../../utils/format";
import { INPUT } from "../../Components/common/styles";
import { Button, ErrorBox, Field, Modal } from "../../Components/common/ui";
import BranchSelect from "../../Components/common/BranchSelect";
import CustomerPicker from "../../Components/billing/CustomerPicker";

function EnrollForm({ showBranch, onClose, onCreated }) {
  const [customer, setCustomer] = useState(null);
  const [schemeId, setSchemeId] = useState("");
  const [branchId, setBranchId] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { data: schemesData, error: schemesError } = useLoad(() => getSchemes({ page: 1, page_size: 100, status: "active" }), []);
  const schemes = schemesData?.schemes || [];

  const submit = async (e) => {
    e.preventDefault();
    if (!customer) return setError("Select a customer");
    if (!schemeId) return setError("Select a scheme");
    try {
      setSaving(true);
      setError("");
      const created = await createEnrollment({
        customer_id: customer.customer_id,
        scheme_id: Number(schemeId),
        branch_id: branchId || undefined,
        start_date: startDate || undefined,
      });
      onCreated(created);
    } catch (err) {
      setError(apiError(err, "Unable to enroll customer"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field label="Customer">
        <div><CustomerPicker value={customer} onChange={setCustomer} /></div>
      </Field>
      <Field label="Scheme">
        <select className={INPUT} value={schemeId} onChange={(e) => setSchemeId(e.target.value)}>
          <option value="">Select scheme</option>
          {schemes.map((s) => (
            <option key={s.scheme_id} value={s.scheme_id}>
              {s.name} · {s.duration} months · {formatINR(s.min_installment)}/month
            </option>
          ))}
        </select>
        {schemesError && <span className="text-[11px] text-red-600">{schemesError}</span>}
      </Field>
      {showBranch && (
        <Field label="Branch (optional, defaults to the customer's branch)">
          <BranchSelect value={branchId} onChange={setBranchId} allowEmpty emptyLabel="Customer's branch" />
        </Field>
      )}
      <Field label="Start date (optional)">
        <input type="date" className={INPUT} value={startDate} onChange={(e) => setStartDate(e.target.value)} />
      </Field>
      <ErrorBox message={error} />
      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button type="submit" disabled={saving}>{saving ? "Enrolling..." : "Enroll"}</Button>
      </div>
    </form>
  );
}

export default function EnrollModal({ open, showBranch, onClose, onCreated }) {
  return (
    <Modal open={open} title="Enroll customer in a scheme" onClose={onClose}>
      {open && <EnrollForm showBranch={showBranch} onClose={onClose} onCreated={onCreated} />}
    </Modal>
  );
}
