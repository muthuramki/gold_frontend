import { Outlet } from "react-router-dom";

export default function Customer() {
  return (
    <div>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}