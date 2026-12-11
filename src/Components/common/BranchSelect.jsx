import { useEffect, useState } from "react";
import { getBranches } from "../../services/branches";
import { INPUT } from "./styles";

/** Branch dropdown fed by /api/v1/branches. */
export default function BranchSelect({ value, onChange, allowEmpty = false, emptyLabel = "Select branch", className = "" }) {
  const [branches, setBranches] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    getBranches({ page: 1, page_size: 100 })
      .then((res) => alive && setBranches(res?.items || []))
      .catch(() => alive && setError("Unable to load branches"));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <div className={className}>
      <select value={value ?? ""} onChange={(e) => onChange(e.target.value ? Number(e.target.value) : null)} className={INPUT}>
        {(allowEmpty || !value) && <option value="">{emptyLabel}</option>}
        {branches.map((b) => (
          <option key={b.id} value={b.id}>
            {b.branch_name}
            {b.branch_code ? ` (${b.branch_code})` : ""}
          </option>
        ))}
      </select>
      {error && <p className="text-[11px] text-red-600 mt-1">{error}</p>}
    </div>
  );
}
