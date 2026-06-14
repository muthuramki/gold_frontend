import { Outlet } from "react-router-dom";

export default function SalesPerson() {
  return (
    <div>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}