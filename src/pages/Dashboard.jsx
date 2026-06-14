import { useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import StatCard from "../Components/Dashboard/Statcard";
import BranchRow from "../Components/Dashboard/Branchrow";
import SchemeRow from "../Components/Dashboard/Schemerow";
import ProductRow from "../Components/Dashboard/Productrow";
import SalesChart from "../Components/Dashboard/Saleschart";
import Branch from "../assets/Icon/Branch.svg";
import GoldRateIcon from "../assets/Icon/GoldRate.svg";
import GoldSilverRate from "../Components/Dashboard/Goldsilverrate";
import { formatLongDate } from "../utils/formatDate";

export default function DashboardPage() {
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);

  const fullName =
    `${user?.first_name || ""} ${user?.last_name || ""}`.trim() || "User";

  return (
    <>
      {/* Greeting + Action Buttons */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-stone-800">
            Good Morning, {fullName}
          </h1>

          <p className="text-xs font-medium text-stone-400 mt-1">
            {formatLongDate()}
            {" · "}Here's your store overview
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-xs font-extrabold border border-amber-200 text-yellow-600 rounded-xl hover:bg-amber-50 transition-colors shadow-sm"
            onClick={() => navigate("/branches/add")}
          >
            <img src={Branch} alt="" className="w-3.5 h-3.5" />
            New Branch
          </button>

          <button
            onClick={() => navigate("/gold_rate")}
            className="flex items-center gap-1.5 px-4 py-2 bg-white text-xs font-extrabold border border-amber-200 text-yellow-600 rounded-xl hover:bg-amber-50 transition-colors shadow-sm"
          >
            <img src={GoldRateIcon} alt="" className="w-3.5 h-3.5" />
            Edit Gold Rate
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <StatCard />

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col">
          <BranchRow />
        </div>
        <div className="flex flex-col gap-6">
          <GoldSilverRate />
          <SchemeRow />
        </div>
      </div>

      {/* Bottom Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 flex flex-col">
          <SalesChart />
        </div>
        <div className="flex flex-col">
          <ProductRow />
        </div>
      </div>
    </>
  );
}