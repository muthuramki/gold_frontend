import { useNavigate } from "react-router-dom";
import { getWishlist } from "../../services/customerPortal";
import { useLoad } from "../../hooks/useLoad";
import { Button, Card, Empty, ErrorBox, Loading, PageHeader } from "../../Components/common/ui";
import ProductTile from "../../Components/customer/ProductTile";

export default function Wishlist() {
  const navigate = useNavigate();
  const { data: items, loading, error, reload, setData } = useLoad(() => getWishlist(), []);

  // un-hearting a product removes it from this page
  const onWishlistChange = (productId, inWishlist) => {
    if (!inWishlist) setData((items || []).filter((p) => p.product_id !== productId));
  };

  return (
    <div className="px-1 py-2 flex flex-col gap-4">
      <PageHeader title="My wishlist" subtitle="Jewellery you saved, at today's price" />
      {loading && !items ? (
        <Loading />
      ) : error ? (
        <ErrorBox message={error} onRetry={reload} />
      ) : (items || []).length === 0 ? (
        <Card>
          <Empty text="Your wishlist is empty. Tap the heart on any jewellery to save it here." />
          <div className="flex justify-center pb-4"><Button onClick={() => navigate("/customer/products")}>Browse jewellery</Button></div>
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-4">
          {items.map((p) => <ProductTile key={p.product_id} product={p} onWishlistChange={onWishlistChange} />)}
        </div>
      )}
    </div>
  );
}
