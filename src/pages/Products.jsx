import { Outlet } from "react-router-dom";

export default function Products() {
  return (
    <div>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}