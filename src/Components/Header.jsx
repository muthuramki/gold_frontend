import { useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { Search, ChevronDown, Menu, LogOut, UserRound, ShoppingBag } from "lucide-react";
import { hasAnyRole, normalizeRoleNames } from "../utils/roleUtils";
import { titleCase } from "../utils/format";
import { useCart } from "../utils/cart";
import { useLogout } from "../hooks/useLogout";
import NotificationBell from "./NotificationBell";

export default function Header({ onMenuClick }) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  const navigate = useNavigate();
  const logout = useLogout();
  const user = useSelector((state) => state.auth.user);
  const isCustomer = hasAnyRole(user, ["CUSTOMER"]);
  const cart = useCart();
  const cartCount = cart.reduce((n, i) => n + i.quantity, 0);
  const role = normalizeRoleNames(user)[0] || "";
  const profilePath = isCustomer ? "/customer/profile" : "/profile";

  useEffect(() => {
    if (!menuOpen) return undefined;
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, [menuOpen]);

  const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });

  const submitSearch = (e) => {
    e.preventDefault();
    const term = query.trim();
    if (!term) return;
    navigate(isCustomer ? `/customer/products?search=${encodeURIComponent(term)}` : `/billing/invoices?search=${encodeURIComponent(term)}`);
  };

  const initials = [user?.first_name?.charAt(0), user?.last_name?.charAt(0)].filter(Boolean).join("").toUpperCase() || "U";
  const fullName = `${user?.first_name || ""} ${user?.last_name || ""}`.trim() || user?.email || "User";

  return (
    <header className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e5e4e7] px-4 md:px-8 py-3 flex items-center gap-4">
      <button className="lg:hidden text-text hover:text-[#08060d] transition-colors" onClick={onMenuClick} aria-label="Open menu">
        <Menu size={20} />
      </button>

      <form onSubmit={submitSearch} className={`flex-1 max-w-sm relative transition-all duration-200 ${searchFocused ? "max-w-md" : ""}`}>
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-text" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={isCustomer ? "Search jewellery..." : "Search invoices by number, customer, phone..."}
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="w-full pl-8 pr-4 py-2 text-sm bg-[#f8f6f0] border border-[#e5e4e7] rounded-lg text-[#08060d] placeholder:text-text/60 focus:outline-none focus:border-[#b8860b] focus:bg-white transition-all duration-200"
        />
      </form>

      <div className="flex-1" />

      <span className="hidden md:block text-xs text-text bg-[#f8f6f0] border border-[#e5e4e7] px-3 py-1.5 rounded-lg font-medium">{today}</span>

      <NotificationBell />

      {isCustomer && (
        <button type="button" onClick={() => navigate("/customer/cart")} className="relative text-text hover:text-[#08060d] transition-colors" aria-label="Cart">
          <ShoppingBag size={19} />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -right-2 min-w-4 h-4 px-1 bg-[#C8942E] text-white text-[9px] font-bold rounded-full flex items-center justify-center">{cartCount}</span>
          )}
        </button>
      )}

      <div className="relative" ref={menuRef}>
        <button type="button" onClick={() => setMenuOpen((o) => !o)} className="flex items-center gap-2 pl-3 border-l border-[#e5e4e7]" aria-haspopup="menu" aria-expanded={menuOpen}>
          <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#d4a017] to-[#8b6914] flex items-center justify-center text-white text-xs font-bold shadow">{initials}</div>
          <div className="hidden md:block text-left">
            <p className="text-xs font-semibold text-[#08060d] leading-none">{fullName}</p>
            <p className="text-[10px] text-text mt-0.5">{titleCase(role.toLowerCase())}</p>
          </div>
          <ChevronDown size={14} className={`hidden md:block text-text transition-transform ${menuOpen ? "rotate-180" : ""}`} />
        </button>
        {menuOpen && (
          <div role="menu" className="absolute right-0 mt-2 w-52 bg-white border border-[#EDE8DF] rounded-xl shadow-lg py-1 z-50">
            <div className="px-4 py-2 border-b border-[#F2EDE4]">
              <p className="text-[12px] font-semibold text-stone-800 truncate">{fullName}</p>
              <p className="text-[10px] text-stone-400 truncate">{user?.email}</p>
            </div>
            <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); navigate(profilePath); }} className="w-full flex items-center gap-2 px-4 py-2 text-[12px] text-stone-700 hover:bg-amber-50">
              <UserRound size={14} /> My profile
            </button>
            <button type="button" role="menuitem" onClick={() => { setMenuOpen(false); logout(); }} className="w-full flex items-center gap-2 px-4 py-2 text-[12px] text-red-600 hover:bg-red-50">
              <LogOut size={14} /> Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
