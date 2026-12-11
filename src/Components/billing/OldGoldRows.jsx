import { Plus, Trash2 } from "lucide-react";
import { PURITY_OPTIONS } from "../../utils/format";
import { INPUT } from "../common/styles";
import { Card } from "../common/ui";

const EMPTY_ROW = { description: "Old gold", gross_weight: "", deduction_percent: "", purity: "22k" };

/** Old gold exchange rows (jewellery the customer hands in). */
export default function OldGoldRows({ rows, onChange }) {
  const update = (i, key, value) => onChange(rows.map((r, idx) => (idx === i ? { ...r, [key]: value } : r)));
  return (
    <Card
      title="Old gold exchange"
      bodyClassName="p-4 flex flex-col gap-2"
      actions={
        <button type="button" onClick={() => onChange([...rows, { ...EMPTY_ROW }])} className="text-[11px] font-bold text-[#C8942E] flex items-center gap-1">
          <Plus size={13} /> Add row
        </button>
      }
    >
      {rows.length === 0 && <p className="text-[11px] text-stone-400">No old gold. Add a row if the customer exchanges old jewellery.</p>}
      {rows.length > 0 && (
        <div className="hidden md:grid grid-cols-12 gap-2 text-[10px] font-semibold text-stone-400 uppercase">
          <span className="col-span-4">Description</span>
          <span className="col-span-3">Gross weight (g)</span>
          <span className="col-span-2">Deduction %</span>
          <span className="col-span-2">Purity</span>
        </div>
      )}
      {rows.map((r, i) => (
        <div key={i} className="grid grid-cols-12 gap-2 items-center">
          <input className={`${INPUT} col-span-12 md:col-span-4`} placeholder="Description" value={r.description} onChange={(e) => update(i, "description", e.target.value)} />
          <input className={`${INPUT} col-span-4 md:col-span-3`} type="number" min="0" step="0.001" placeholder="Gross wt (g)" value={r.gross_weight} onChange={(e) => update(i, "gross_weight", e.target.value)} />
          <input className={`${INPUT} col-span-3 md:col-span-2`} type="number" min="0" max="100" step="0.1" placeholder="Ded %" value={r.deduction_percent} onChange={(e) => update(i, "deduction_percent", e.target.value)} />
          <select className={`${INPUT} col-span-3 md:col-span-2`} value={r.purity} onChange={(e) => update(i, "purity", e.target.value)}>
            {PURITY_OPTIONS.map((p) => (
              <option key={p.value} value={p.value}>{p.label}</option>
            ))}
          </select>
          <button type="button" onClick={() => onChange(rows.filter((_, idx) => idx !== i))} className="col-span-2 md:col-span-1 text-stone-400 hover:text-red-500 flex justify-center">
            <Trash2 size={15} />
          </button>
        </div>
      ))}
    </Card>
  );
}
