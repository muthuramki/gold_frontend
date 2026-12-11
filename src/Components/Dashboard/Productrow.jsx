import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTopSellingProducts } from "../../services/analytics";

function ProductItem({ product }) {
  const name =
    product.product_name ||
    product.name ||
    "Unknown Product";

  const purity =
    product.purity ||
    product.product_purity ||
    "";

  const category =
    product.category ||
    product.category_name ||
    "";

  const sold =
    product.sold_quantity ??
    product.quantity_sold ??
    product.units_sold ??
    product.sold ??
    0;

  const revenue =
    product.revenue ??
    product.total_revenue ??
    0;

  const formatPrice = (value) => {
    const numericValue = Number(value);

    if (Number.isNaN(numericValue)) {
      return value;
    }

    return `₹${numericValue.toLocaleString("en-IN")}`;
  };

  const subtitle = [purity, category]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="bg-amber-50 rounded-xl px-4 py-3.5 flex items-center justify-between gap-2">
      <div className="min-w-0">
        <p className="text-xs font-extrabold text-stone-800 whitespace-nowrap overflow-hidden text-ellipsis">
          {name}
        </p>

        <p className="text-[10px] font-medium text-stone-400 mt-0.5 whitespace-nowrap">
          {subtitle || "Product"}
        </p>
      </div>

      <div className="text-right shrink-0">
        <p className="text-xs font-extrabold text-yellow-600 leading-none whitespace-nowrap">
          {formatPrice(revenue)}
        </p>

        <p className="text-[10px] font-medium text-stone-400 mt-1.5 whitespace-nowrap">
          {sold} sold
        </p>
      </div>
    </div>
  );
}

export default function ProductRow() {
  const navigate = useNavigate(); // 👈 IMPORTANT

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTopSellingProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getTopSellingProducts({
          period: "month",
          limit: 5,
        });

        setProducts(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error(
          "Failed to fetch top selling products:",
          err
        );

        setError("Unable to load top selling products");
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchTopSellingProducts();
  }, []);

  return (
    <div className="bg-white rounded-2xl border border-amber-100 px-6 py-6 shadow-sm">

      <div className="flex items-center justify-between mb-3">

        <div>
          <h2 className="text-base font-extrabold text-stone-800">
            Top Selling Products
          </h2>

          <p className="text-xs font-medium text-stone-400 mt-1">
            Best performers this month
          </p>
        </div>

        <button
          type="button"
          className="text-xs font-extrabold text-yellow-600 border border-amber-200 px-4 py-2 rounded-xl hover:bg-amber-50 transition-colors cursor-pointer"
          onClick={() => navigate("/products/add")}
        >
          + New Product
        </button>

      </div>

      <div className="flex flex-col gap-3">

        {loading ? (
          <div className="text-center py-6 text-xs text-stone-400">
            Loading top selling products...
          </div>

        ) : error ? (
          <div className="text-center py-6 text-xs text-red-400">
            {error}
          </div>

        ) : products.length === 0 ? (
          <div className="text-center py-6 text-xs text-stone-400">
            No top selling products found
          </div>

        ) : (
          products.map((product, index) => (
            <ProductItem
              key={product.id || product.product_id || index}
              product={product}
            />
          ))
        )}

      </div>
    </div>
  );
}