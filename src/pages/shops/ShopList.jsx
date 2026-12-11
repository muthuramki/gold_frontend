import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Search } from "lucide-react";
import { getShops } from "../../services/shops";
import { useDebounced, useLoad } from "../../hooks/useLoad";
import { formatINR, formatNumber } from "../../utils/format";
import { INPUT, TD } from "../../Components/common/styles";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader, Pager, StatusBadge, Table } from "../../Components/common/ui";

const TABS = [
  { value: "", label: "All", key: "all" },
  { value: "active", label: "Active", key: "active" },
  { value: "inactive", label: "Inactive", key: "inactive" },
  { value: "suspended", label: "Suspended", key: "suspended" },
];
const PAGE_SIZE = 20;

export default function ShopList() {
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const debounced = useDebounced(search.trim(), 350);
  const { data, loading, error, reload } = useLoad(
    () => getShops({ search: debounced || undefined, status: status || undefined, page, page_size: PAGE_SIZE }),
    [debounced, status, page],
  );
  const items = data?.items || [];
  const counts = data?.status_counts || {};

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        title="Shops"
        subtitle="Jewellery shops on the platform and their shop-admin logins"
        actions={<Button onClick={() => navigate("/shops/add")}><Plus size={14} /> Add shop</Button>}
      />
      <Card bodyClassName="p-0">
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3 border-b border-[#EFEAE0]">
          <div className="flex flex-wrap gap-2">
            {TABS.map((s) => (
              <button
                key={s.value}
                type="button"
                onClick={() => { setStatus(s.value); setPage(1); }}
                className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${status === s.value ? "bg-[#C99A2E] text-white" : "bg-white border border-[#E7E0D3] text-gray-600"}`}
              >
                {s.label} {counts[s.key] !== undefined ? `(${counts[s.key]})` : ""}
              </button>
            ))}
          </div>
          <div className="relative w-full md:w-72">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-stone-400" />
            <input value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} placeholder="Shop name, city, phone, GSTIN" className={`${INPUT} pl-8`} />
          </div>
        </div>
        {loading && !data ? (
          <Loading text="Loading shops..." />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text={debounced || status ? "No shops match the filter" : "No shops yet"} />
        ) : (
          <Table headers={["Shop", "Shop admin", "GSTIN", "Branches", "Customers", "Sales (month)", "Status"]}>
            {items.map((s) => (
              <tr key={s.shop_id} onClick={() => navigate(`/shops/${s.shop_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={TD}>
                  <p className="font-semibold text-stone-800">{s.name}</p>
                  <p className="text-[11px] text-stone-400">{[s.city, s.phone].filter(Boolean).join(" · ") || "-"}</p>
                </td>
                <td className={TD}>
                  <p className="font-semibold text-stone-700">{s.admin?.name || "-"}</p>
                  <p className="text-[11px] text-stone-400">{s.admin?.email}</p>
                </td>
                <td className={`${TD} font-mono text-[11px]`}>{s.gst_number || "-"}</td>
                <td className={TD}>{formatNumber(s.branch_count)}</td>
                <td className={TD}>{formatNumber(s.customer_count)}</td>
                <td className={`${TD} font-semibold text-[#C58E18]`}>{formatINR(s.month_sales)}</td>
                <td className={TD}><StatusBadge status={s.status} /></td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />
      </Card>
    </div>
  );
}
