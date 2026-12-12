import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FilePlus2,
  Printer,
  Package,
  Settings,
  Store,
  BarChart3,
  Menu,
  X,
  LogOut,
} from "lucide-react";
import { getUser, logout } from "../api";
import { formatDate, formatTime } from "../utils/format";
import Spinner from "./Spinner";

export default function Header({
  shopName,
  onNewBill,
  onPrint,
  onManageProducts,
  canPrint,
  busy = false,
}) {
  const [now, setNow] = useState(new Date());
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 15000);
    return () => clearInterval(t);
  }, []);

  const user = getUser();

  const iconBtn =
    "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 active:bg-gray-100";

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/95 backdrop-blur">
      <div className="flex items-center gap-2 px-3 py-2 sm:px-4">
        {/* Shop Logo */}
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-600 text-white">
          <Store size={20} />
        </div>

        {/* Shop Name */}
        <div className="min-w-0 flex-1">
          <div className="truncate text-sm font-bold leading-tight sm:text-base">
            {shopName}
          </div>
          <div className="truncate text-xs text-gray-500">
            {formatDate(now)} · {formatTime(now)}
          </div>
        </div>

        {/* New Bill */}
        <button
          onClick={onNewBill}
          className="flex h-11 items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3 text-sm font-semibold text-gray-800 hover:bg-gray-50 active:bg-gray-100"
        >
          <FilePlus2 size={18} />
          <span className="hidden sm:inline">New Bill</span>
        </button>

        {/* Menu */}
        <div className="relative">
          <button
            onClick={() => setMenuOpen(!menuOpen)}
            className={iconBtn}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          {menuOpen && (
            <>
              {/* Outside Click */}
              <div className="fixed inset-0 z-40" onClick={closeMenu} />

              {/* Dropdown */}
              <div className="absolute right-0 top-14 z-50 w-56 overflow-hidden rounded-xl border border-gray-200 bg-white py-1 shadow-xl">
                {/* Manage Products */}
                <button
                  onClick={() => {
                    closeMenu();
                    onManageProducts();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  <Package size={18} className="text-gray-500" />
                  Manage Products
                </button>

                {/* Admin Options */}
                {user?.role === "admin" && (
                  <>
                    <Link
                      to="/dashboard"
                      onClick={closeMenu}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <BarChart3 size={18} className="text-gray-500" />
                      Dashboard
                    </Link>

                    <Link
                      to="/settings"
                      onClick={closeMenu}
                      className="flex items-center gap-3 px-4 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
                    >
                      <Settings size={18} className="text-gray-500" />
                      Settings
                    </Link>
                  </>
                )}

                <div className="my-1 border-t border-gray-100" />

                {/* Logout */}
                <button
                  onClick={() => {
                    closeMenu();
                    logout();
                  }}
                  className="flex w-full items-center gap-3 px-4 py-3 text-sm font-medium text-red-600 hover:bg-red-50"
                >
                  <LogOut size={18} />
                  Logout
                </button>
              </div>
            </>
          )}
        </div>

        {/* Print */}
        {/* {busy ? <Spinner /> : <Printer size={18} />} */}
        {/* <button
          onClick={onPrint}
          disabled={!canPrint}
          className="flex h-11 items-center gap-1.5 rounded-xl bg-green-600 px-3 text-sm font-semibold text-white hover:bg-green-700 active:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-300"
        >
          <Printer size={18} />
          <span className="hidden sm:inline">Print</span>
        </button> */}
      </div>
    </header>
  );
}
