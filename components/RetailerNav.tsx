"use client";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavProps {
  user: { name?: string | null; email?: string | null; role?: string | null };
}

export function RetailerNav({ user }: NavProps) {
  const pathname = usePathname();

  const isNewOrder = pathname === "/retailer/order/new";
  const isOrders = pathname === "/retailer/orders";

  return (
    <header className="bg-white/95 backdrop-blur-md border-b border-gray-200 sticky top-0 z-40 transition-shadow">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <Link href="/retailer/order/new" className="flex items-center gap-2.5 group">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center text-lg shadow-sm group-hover:scale-105 transition-transform">
            🛒
          </div>
          <div>
            <span className="font-black text-gray-900 tracking-tight text-base sm:text-lg block leading-none">
              KiranaFlow
            </span>
            <span className="text-[10px] text-blue-600 font-bold tracking-wider uppercase">
              Retailer Portal
            </span>
          </div>
        </Link>

        {/* Links */}
        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/retailer/order/new"
            className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
              isNewOrder
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            }`}
          >
            + New Order
          </Link>

          <Link
            href="/retailer/orders"
            className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all ${
              isOrders
                ? "bg-blue-600 text-white shadow-sm"
                : "text-gray-600 hover:text-gray-900 hover:bg-gray-100"
            }`}
          >
            My Orders
          </Link>

          <div className="h-4 w-px bg-gray-200 mx-1 hidden sm:block" />

          {/* User profile */}
          <div className="hidden sm:flex items-center gap-2 bg-gray-50 border border-gray-200 px-2.5 py-1 rounded-xl">
            <span className="text-xs">🏪</span>
            <span className="text-xs font-bold text-gray-700 truncate max-w-[130px]">
              {user.name || "Retailer"}
            </span>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-xs font-semibold text-gray-500 hover:text-red-600 px-2.5 py-1.5 rounded-xl hover:bg-red-50 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
