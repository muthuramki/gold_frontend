import { useState } from "react";
import { useNavigate } from "react-router-dom";
import BranchIcon from "../../assets/Icon/total_branch.svg";
import CustomerIcon from "../../assets/Icon/Customer_brown.svg";
import RevenueIcon from "../../assets/Icon/toller_money.svg";
import StaffIcon from "../../assets/Icon/staff.svg";
import FilterIcon from "../../assets/Icon/Hamburger.svg";
import PlusIcon from "../../assets/Icon/plus.svg";
// ── Icons ────────────────────────────────────────────────────────────────────
const UpIcon = () => (
  <svg
    width="10"
    height="10"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2.5"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <polyline points="18 15 12 9 6 15" />
  </svg>
);

// ── Data ─────────────────────────────────────────────────────────────────────
const STATS = [
  {
    label: "TOTAL BRANCHES",
    value: "06",
    change: "↑ 1 new opening soon",
    icon: BranchIcon,
    positive: true,
  },
  {
    label: "TOTAL CUSTOMERS",
    value: "5,190",
    change: "↑ +234 this month",
    icon: CustomerIcon,
    positive: true,
  },
  {
    label: "TOTAL REVENUE",
    value: "₹2.9Cr",
    change: "↑ +8.1% vs last month",
    icon: RevenueIcon,
    positive: true,
  },
  {
    label: "TOTAL STAFF",
    value: "9,450",
    change: "↑ +2 this month",
    icon: StaffIcon,
    positive: true,
  },
];

const BRANCHES = [
  {
    id: 1,
    name: "Anna Nagar Branch",
    since: "Since Jan 2021",
    location: "Anna Nagar, Chennai – 600040",
    manager: "Ramesh Kumar",
    phone: "+91 98400 12345",
    customers: "342",
    thisMonth: "₹42,000",
    totalCollected: "₹3.8L",
    status: "Active",
  },
  {
    id: 2,
    name: "T. Nagar Branch",
    since: "Since Mar. 2020",
    location: "T. Nagar, Chennai – 600017",
    manager: "Selvi Priya",
    phone: "+91 98401 99123",
    customers: "518",
    thisMonth: "₹68,000",
    totalCollected: "₹6.2L",
    status: "Active",
  },
  {
    id: 3,
    name: "Velachery Branch",
    since: "Since Jul 2022",
    location: "Velachery, Chennai – 600042",
    manager: "Ravi",
    phone: "+91 98400 55214",
    customers: "247",
    thisMonth: "₹29,000",
    totalCollected: "₹1.9L",
    status: "In Active",
  },
  {
    id: 4,
    name: "Tambaram Branch",
    since: "Since Nov 2023",
    location: "Tambaram, Chennai – 600045",
    manager: "Meena Devi",
    phone: "+91 98400 77765",
    customers: "141",
    thisMonth: "₹18,000",
    totalCollected: "₹0.9L",
    status: "Active",
  },
];

const STATUS_STYLES = {
  Active: "bg-emerald-50 text-emerald-600",
  "In Active": "bg-red-50 text-red-500",
  New: "bg-blue-50 text-blue-500",
};

const TABS = ["All (4)", "Active (3)"];

// ── Component ─────────────────────────────────────────────────────────────────
export default function BranchesPage() {
  const [activeTab, setActiveTab] = useState(0);
  const navigate = useNavigate();
  const filtered =
    activeTab === 1 ? BRANCHES.filter((b) => b.status === "Active") : BRANCHES;

  return (
    <div className="min-h-screen px-4 py-5 font-sans">
      <div className="max-w-287.5 mx-auto flex flex-col gap-4">
        {/* Page Header */}
        <div className="flex items-start justify-between mb-1">
          <div>
            <h1 className="text-xl font-extrabold text-stone-800">
              All Branches
            </h1>
            <p className="text-xs font-medium text-stone-400 mt-1">
              Manage and monitor all store locations
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-amber-200 text-stone-600 text-xs font-extrabold rounded-xl hover:bg-amber-50 transition-colors shadow-sm">
              <img src={FilterIcon} alt="Filter" className="w-4 h-4" />
              Filter
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-yellow-600 hover:bg-yellow-700 text-white text-xs font-extrabold rounded-xl transition-colors shadow-sm"
            onClick={() => navigate("/branches/add")}>
              <img src={PlusIcon} alt="Plus" className="w-4 h-4" />
              New Branch
            </button>
          </div>
        </div>

        {/* Stat Cards */}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {STATS.map((s) => (
            <div
              key={s.label}
              className="bg-white rounded-3xl border border-amber-100 px-4 py-3 shadow-sm flex flex-col gap-2"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#F5E6C8] flex items-center justify-center">
                  <img
                    src={s.icon}
                    alt={s.label}
                    className="w-5 h-5 object-contain"
                  />
                </div>

                <p className="text-[10px] font-extrabold tracking-widest text-stone-400 uppercase">
                  {s.label}
                </p>
              </div>

              <p className="text-[40px] font-bold text-[#1E1B39] leading-none">
                {s.value}
              </p>

              <div className="flex items-center gap-1 text-emerald-500">
                <UpIcon />
                <span className="text-xs font-semibold">
                  {s.change.replace("↑ ", "")}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Table Card */}
        <div className="bg-white rounded-4xl border border-[#E9E3D7] shadow-sm overflow-hidden mt-1">
          {/* Tabs */}
          <div className="flex items-center gap-2 px-5 py-3 border-b border-[#EFEAE0]">
            {TABS.map((tab, i) => (
              <button
                key={tab}
                onClick={() => setActiveTab(i)}
                className={`px-4 py-1.5 text-[11px] font-bold rounded-full transition ${
                  activeTab === i
                    ? "bg-[#C99A2E] text-white"
                    : "bg-white border border-[#E7E0D3] text-gray-600"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <table className="w-full">
            <thead className="bg-[#FBFAF7]">
              <tr className="border-b border-[#ECE7DD]">
                {[
                  "BRANCH NAME",
                  "LOCATION",
                  "MANAGER",
                  "CUSTOMERS",
                  "THIS MONTH",
                  "TOTAL COLLECTED",
                  "STATUS",
                  "ACTIONS",
                ].map((h) => (
                  <th
                    key={h}
                    className="px-4 py-3 text-left text-[10px] font-bold tracking-[1.5px] text-[#B7AE9B]"
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>

            <tbody>
              {filtered.map((b) => (
                <tr
                  key={b.id}
                  className="border-b border-[#F2EEE8] last:border-0"
                >
                  <td className="px-4 py-2.5">
                    <div className="text-[12px] font-bold text-[#242424]">
                      {b.name}
                    </div>
                    <div className="text-[11px] text-[#A7A2A2] mt-0.5">
                      {b.since}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div className="text-[11px] text-[#666] leading-5">
                      {b.location}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div className="text-[12px] font-bold text-[#242424]">
                      {b.manager}
                    </div>
                    <div className="text-[11px] text-[#A7A2A2] mt-0.5">
                      {b.phone}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div className="text-[12px] font-semibold text-[#C58E18]">
                      {b.customers}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div className="text-[12px] font-semibold text-[#C58E18]">
                      {b.thisMonth}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <div className="text-[12px] text-[#656565]">
                      {b.totalCollected}
                    </div>
                  </td>

                  <td className="px-4 py-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-semibold ${
                        STATUS_STYLES[b.status]
                      }`}
                    >
                      {b.status}
                    </span>
                  </td>

                  <td className="px-4 py-2.5">
                    <button
                      onClick={() => navigate(`/branches/${b.id}`)} className="px-5 py-2 border border-[#D6B36D] rounded-xl text-[12px] font-semibold text-[#C58E18] hover:bg-[#FFF8EA]"
                      
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
