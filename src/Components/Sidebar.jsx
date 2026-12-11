import { NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import api from "../services/api";
import { logout as logoutAction } from "../store/slices/authSlice";
import { normalizeRoleNames } from "../utils/roleUtils";

import Dashboard from "../assets/Icon/dashboard.svg";
import Branch from "../assets/Icon/Branch.svg";
import SalesPerson from "../assets/Icon/sales.svg";
import Product from "../assets/Icon/product.svg";
import Scheme from "../assets/Icon/schema.svg";
import Customer from "../assets/Icon/customer.svg";
import Report from "../assets/Icon/report.svg";
import Setting from "../assets/Icon/setting.svg";
import Logo from "../assets/Icon/logo.svg";
import Logout from "../assets/Icon/Logout.svg";
import { BadgeCheck, CalendarCheck, FileText, PiggyBank, Receipt, TrendingUp, ShoppingBag } from "lucide-react";
import { Heart, Home, IndianRupee, MapPin, ShoppingCart, UserRound } from "lucide-react";
import { Boxes, Store, Tag } from "lucide-react";
const SHOPS_ITEM = { label: "Shops", icon: Store, to: "/shops" };
const INVENTORY_ITEM = { label: "Inventory", icon: Boxes, to: "/inventory" };
const OFFERS_ITEM = { label: "Offers", icon: Tag, to: "/offers" };

const BILLING_ITEMS = [
  { label: "Billing (POS)", icon: Receipt, to: "/billing", end: true },
  { label: "Invoices", icon: FileText, to: "/billing/invoices" },
  { label: "Enrollments", icon: PiggyBank, to: "/enrollments" },
  { label: "UPI Approvals", icon: BadgeCheck, to: "/scheme-payments" },
  { label: "Bookings", icon: CalendarCheck, to: "/bookings" },
];
const GOLD_RATE_ITEM = { label: "Gold Rate", icon: TrendingUp, to: "/gold_rate" };

const navConfig = [
  {
    role: "SUPER_ADMIN",
    main: [
      { label: "Dashboard", icon: Dashboard, to: "/dashboard" },
      SHOPS_ITEM,
      { label: "Branches", icon: Branch, to: "/branches" },
      { label: "Products", icon: Product, to: "/products" },
      INVENTORY_ITEM,
      { label: "Sales Persons", icon: SalesPerson, to: "/sales_persons" },
      { label: "Schemes", icon: Scheme, to: "/schemes" },
      GOLD_RATE_ITEM,
    ],
    sales: BILLING_ITEMS,
    management: [
      { label: "Customers", icon: Customer, to: "/customers" },
      OFFERS_ITEM,
      { label: "Reports", icon: Report, to: "/reports" },
      { label: "Settings", icon: Setting, to: "/settings" },
    ],
  },
  {
    role: "SHOP_ADMIN",
    main: [
      { label: "Dashboard", icon: Dashboard, to: "/shop_dashboard" },
      { label: "Branches", icon: Branch, to: "/branches" },
      { label: "Products", icon: Product, to: "/products" },
      INVENTORY_ITEM,
      { label: "Sales Persons", icon: SalesPerson, to: "/sales_persons" },
      { label: "Schemes", icon: Scheme, to: "/schemes" },
      GOLD_RATE_ITEM,
    ],
    sales: BILLING_ITEMS,
    management: [
      { label: "Customers", icon: Customer, to: "/customers" },
      OFFERS_ITEM,
      { label: "Reports", icon: Report, to: "/reports" },
      { label: "Settings", icon: Setting, to: "/settings" },
    ],
  },
  {
    role: "BRANCH_ADMIN",
    main: [
      { label: "Dashboard", icon: Dashboard, to: "/branch-admin/dashboard" },
      { label: "Staff", icon: SalesPerson, to: "/sales_persons" },
      { label: "Customers", icon: Customer, to: "/customers" },
      { label: "Products", icon: Product, to: "/products" },
      INVENTORY_ITEM,
    ],
    sales: BILLING_ITEMS,
    management: [
      { label: "Reports", icon: Report, to: "/reports" },
      { label: "My Profile", icon: UserRound, to: "/profile" },
    ],
  },
  {
    role: "STAFF",
    main: [
      { label: "Dashboard", icon: Dashboard, to: "/staff/dashboard" },
      { label: "Customers", icon: Customer, to: "/customers" },
      { label: "Products", icon: Product, to: "/products" },
      { label: "My Sales", icon: IndianRupee, to: "/my-sales" },
    ],
    sales: BILLING_ITEMS,
    management: [
      { label: "Reports", icon: Report, to: "/reports" },
      { label: "My Profile", icon: UserRound, to: "/profile" },
    ],
  },
  {
    role: "CUSTOMER",
    main: [
      { label: "Dashboard", icon: Dashboard, to: "/customer/dashboard" },
      { label: "Jewellery", icon: Product, to: "/customer/products" },
      { label: "Wishlist", icon: Heart, to: "/customer/wishlist" },
      { label: "Cart", icon: ShoppingCart, to: "/customer/cart" },
      { label: "My Bookings", icon: CalendarCheck, to: "/customer/bookings" },
      { label: "My Schemes", icon: PiggyBank, to: "/customer/schemes" },
      { label: "My Purchases", icon: ShoppingBag, to: "/customer/orders" },
    ],
    management: [
      { label: "Store Locations", icon: MapPin, to: "/customer/stores" },
      { label: "Addresses", icon: Home, to: "/customer/addresses" },
      { label: "Profile", icon: Setting, to: "/customer/profile" },
    ],
  },
];

const linkClass = ({ isActive }) =>
  [
    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200",
    isActive
      ? "bg-gradient-to-r from-[#2a2112] to-[#1b1710] border border-[#b8860b]/40 text-[#d4a017] shadow-[0_0_12px_rgba(184,134,11,0.18)]"
      : "text-[#a89a8a] hover:bg-white/5 hover:text-white",
  ].join(" ");

function SectionLabel({ children }) {
  return (
    <p className="text-[10px] uppercase tracking-widest text-[#6b6454] px-3 mb-2 mt-2 select-none">
      {children}
    </p>
  );
}

function NavItem({ item }) {
  const { label, icon: Icon, to, end } = item;
  return (
    <NavLink to={to} end={end} className={linkClass}>
      {({ isActive }) => (
        <>
          {typeof Icon === "string" ? (
            <img src={Icon} alt={label} className={`w-4 h-4 shrink-0 transition-all duration-200 ${isActive ? "opacity-100 brightness-125" : "opacity-80"}`} />
          ) : (
            <Icon size={16} className={`shrink-0 ${isActive ? "text-[#d4a017]" : "text-[#a89a8a]"}`} />
          )}
          <span className="flex-1">{label}</span>
        </>
      )}
    </NavLink>
  );
}

export default function Sidebar({ isOpen, setIsOpen }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const roleNames = normalizeRoleNames(user);

  const activeNav = navConfig.find((config) => roleNames.includes(config.role)) ?? navConfig[0];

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
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}

      <aside className={`print:hidden fixed top-0 left-0 h-full w-56 bg-[#13110C] border-r border-white/5 z-50 flex flex-col transition-transform duration-300 ${isOpen ? "translate-x-0" : "-translate-x-full"} lg:translate-x-0`}>
        <div className="flex items-center justify-center px-4 py-5 border-b border-white/10">
          <img src={Logo} alt="AVR Thanalakshmi Jewellers" className="h-14 w-auto object-contain" />
        </div>

        <nav className="flex-1 overflow-y-auto px-2 py-5 flex flex-col gap-1">
          <SectionLabel>Main</SectionLabel>
          {activeNav.main.map((item) => <NavItem key={item.to} item={item} />)}

          {activeNav.sales && (
            <>
              <SectionLabel>Sales & Schemes</SectionLabel>
              {activeNav.sales.map((item) => <NavItem key={item.to} item={item} />)}
            </>
          )}

          <SectionLabel>Management</SectionLabel>
          {activeNav.management.map((item) => <NavItem key={item.to} item={item} />)}
        </nav>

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
