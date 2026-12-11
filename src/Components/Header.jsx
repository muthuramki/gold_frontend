import { useState } from "react";
import { useSelector } from "react-redux";
import { Search, Bell, ChevronDown, Menu } from "lucide-react";

export default function Header({ onMenuClick }) {
  const [searchFocused, setSearchFocused] = useState(false);

  // Get user from Redux
  const user = useSelector((state) => state.auth.user);

  const today = new Date().toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return (
    <header className="print:hidden sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-[#e5e4e7] px-4 md:px-8 py-3 flex items-center gap-4">
      {/* Mobile menu toggle */}
      <button
        className="lg:hidden text-text hover:text-[#08060d] transition-colors"
        onClick={onMenuClick}
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <div
        className={`flex-1 max-w-sm relative transition-all duration-200 ${
          searchFocused ? "max-w-md" : ""
        }`}
      >
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-text"
        />
        <input
          type="text"
          placeholder="Search products, branches..."
          onFocus={() => setSearchFocused(true)}
          onBlur={() => setSearchFocused(false)}
          className="w-full pl-8 pr-4 py-2 text-sm bg-[#f8f6f0] border border-[#e5e4e7] rounded-lg text-[#08060d] placeholder:text-text/60 focus:outline-none focus:border-[#b8860b] focus:bg-white transition-all duration-200"
        />
      </div>

      <div className="flex-1" />

      {/* Date */}
      <span className="hidden md:block text-xs text-text bg-[#f8f6f0] border border-[#e5e4e7] px-3 py-1.5 rounded-lg font-medium">
        {today}
      </span>

      {/* Notifications */}
      <button className="relative text-text hover:text-[#08060d] transition-colors">
        <Bell size={19} />
        <span className="absolute -top-1 -right-1 w-2 h-2 bg-red-500 rounded-full border border-white" />
      </button>

      {/* User */}
      <button className="flex items-center gap-2 pl-3 border-l border-[#e5e4e7]">
        <div className="w-8 h-8 rounded-full bg-linear-to-br from-[#d4a017] to-[#8b6914] flex items-center justify-center text-white text-xs font-bold shadow">
          {[user?.first_name?.charAt(0), user?.last_name?.charAt(0)]
            .filter(Boolean)
            .join("")
            .toUpperCase() || "U"}
        </div>

        <div className="hidden md:block text-left">
          <p className="text-xs font-semibold text-[#08060d] leading-none">
            {`${user?.first_name || ""} ${user?.last_name || ""}`.trim() ||
              "User"}
          </p>

          <p className="text-[10px] text-text mt-0.5">
            {user?.roles?.[0]?.name || ""}
          </p>
        </div>

        <ChevronDown size={14} className="hidden md:block text-text" />
      </button>
    </header>
  );
}
