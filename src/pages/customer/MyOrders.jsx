import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { getMyOrders } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { formatDateTime, formatINR } from "../../utils/format";
import { TD } from "../../Components/common/styles";
import { Card, Empty, ErrorBox, Loading, PageHeader, Pager, StatusBadge, Table } from "../../Components/common/ui";

const PAGE_SIZE = 20;

export default function MyOrders() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const { data, loading, error, reload } = useLoad(() => getMyOrders({ page, page_size: PAGE_SIZE }), [page]);
  const items = data?.items || [];

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="My purchases" subtitle="Tax invoices for jewellery you bought" />
      <Card bodyClassName="p-0">
        {loading && !data ? (
          <Loading />
        ) : error ? (
          <div className="p-5"><ErrorBox message={error} onRetry={reload} /></div>
        ) : items.length === 0 ? (
          <Empty text="No purchases yet" />
        ) : (
          <Table headers={["Invoice", "Date", "Amount", "Status"]}>
            {items.map((o) => (
              <tr key={o.order_id} onClick={() => navigate(`/customer/orders/${o.order_id}`)} className="border-b border-[#F2EEE8] last:border-0 hover:bg-[#FFFCF5] cursor-pointer">
                <td className={`${TD} font-semibold text-[#C58E18]`}>{o.invoice_number}</td>
                <td className={TD}>{formatDateTime(o.created_at)}</td>
                <td className={`${TD} font-semibold`}>{formatINR(o.total_amount)}</td>
                <td className={TD}><StatusBadge status={o.status} /></td>
              </tr>
            ))}
          </Table>
        )}
        <Pager page={page} pageSize={PAGE_SIZE} total={data?.total || 0} onPage={setPage} />
      </Card>
    </div>
  );
}
