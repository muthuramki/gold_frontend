import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch } from "react-redux";
import api from "../services/api";
import { logout as logoutAction } from "../store/slices/authSlice";

import Dashboard from "../assets/Icon/dashboard.svg";
import Branch from "../assets/Icon/branch.svg";
import SalesPerson from "../assets/Icon/sales.svg";
import Product from "../assets/Icon/product.svg";
import Scheme from "../assets/Icon/schema.svg";
import Customer from "../assets/Icon/customer.svg";
import Report from "../assets/Icon/report.svg";
import Setting from "../assets/Icon/setting.svg";
import Logo from "../assets/Icon/logo.svg";
import Logout from "../assets/Icon/logout.svg";

const navMain = [
  { label: "Dashboard", icon: Dashboard, to: "/branch_dashboard" },
  { label: "Branches", icon: Branch, to: "/branches" },
  { label: "Products", icon: Product, to: "/products" },
  { label: "Sales Persons", icon: SalesPerson, to: "/sales_persons" },
  { label: "Schemes", icon: Scheme, to: "/schemes"},
];

const navManagement = [
  { label: "Customers", icon: Customer, to: "/customers" },
  { label: "Reports", icon: Report, to: "/reports" },
  { label: "Settings", icon: Setting, to: "/settings" },
];

const linkClass = ({ isActive }) =>
  [
    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
    isActive
      ? "bg-gradient-to-r from-[#2a2112] to-[#1b1710] border border-[#b8860b]/40 text-[#d4a017] shadow-[0_0_12px_rgba(184,134,11,0.18)]"
      : "text-[#a89a8a] hover:bg-white/5 hover:text-white",
  ].join(" ");

// ✅ SectionLabel
function SectionLabel({ children }) {
  return (
    <p className="text-[10px] uppercase tracking-widest text-[#6b6454] px-3 mb-2 mt-2 select-none">
      {children}
    </p>
  );
}



export default function Sidebar({ isOpen, setIsOpen }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      const token = localStorage.getItem("access_token");
      await api.post(
        "/api/v1/auth/logout",
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
    } catch (err) {
      console.error("Logout API error:", err);
    } finally {
      dispatch(logoutAction());
      navigate("/login", { replace: true });
    }
  };

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`fixed top-0 left-0 h-full w-56 bg-[#13110C] border-r border-white/5 z-50 flex flex-col transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>

        {/* Logo */}
        <div className="flex items-center justify-center px-4 py-5 border-b border-white/10">
          <img src={Logo} alt="AVR Thanalakshmi Jewellers" className="h-14 w-auto object-contain" />
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-2 py-5 flex flex-col gap-1">
          <SectionLabel>Main</SectionLabel>
          {navMain.map(({ label, icon, to }) => (
            <NavLink key={to} to={to} end={to === "/"} className={linkClass}>
              {({ isActive }) => (
                <>
                  <img src={icon} alt={label} className={`w-4 h-4 shrink-0 transition-all duration-200 ${isActive ? "opacity-100 brightness-125" : "opacity-80"}`} />
                  <span className="flex-1">{label}</span>
               
                </>
              )}
            </NavLink>
          ))}

          <SectionLabel>Management</SectionLabel>
          {navManagement.map(({ label, icon, to }) => (
            <NavLink key={to} to={to} className={linkClass}>
              {({ isActive }) => (
                <>
                  <img src={icon} alt={label} className={`w-4 h-4 shrink-0 transition-all duration-200 ${isActive ? "opacity-100 brightness-125" : "opacity-80"}`} />
                  <span>{label}</span>
                </>
              )}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div className="px-3 py-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-3 py-2.5 w-full rounded-lg text-sm font-medium text-[#a89a8a] hover:bg-red-500/10 hover:text-red-400 transition-all duration-200"
          >
            <img src={Logout} alt="Logout" className="w-4 h-4 shrink-0 opacity-80" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
}