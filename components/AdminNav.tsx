"use client";
import { signOut } from "next-auth/react";
import Link from "next/link";
import { usePathname } from "next/navigation";

interface NavProps {
  user: { name?: string | null; email?: string | null };
}

export function AdminNav({ user }: NavProps) {
  const pathname = usePathname();

  return (
    <header className="bg-slate-900 border-b border-slate-800 text-white sticky top-0 z-40 shadow-md">
      <div className="max-w-6xl mx-auto px-4 h-16 flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-lg shadow-inner">
            📦
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-black tracking-tight text-base sm:text-lg block leading-none text-white">
                KiranaFlow
              </span>
              <span className="text-[10px] bg-purple-500/20 text-purple-300 font-bold px-2 py-0.5 rounded-full border border-purple-500/30">
                DISTRIBUTOR ADMIN
              </span>
            </div>
            <span className="text-[10px] text-slate-400 font-medium">Enterprise Operations Console</span>
          </div>
        </div>

        {/* Links & Controls */}
        <div className="flex items-center gap-3">
          <Link
            href="/admin/orders"
            className="text-xs font-bold bg-slate-800 hover:bg-slate-700 px-3.5 py-1.5 rounded-xl border border-slate-700 transition-colors"
          >
            All Orders
          </Link>

          <div className="hidden sm:flex items-center gap-2 bg-slate-800/60 border border-slate-700/60 px-3 py-1 rounded-xl text-xs text-slate-300">
            <span>👤</span>
            <span className="font-semibold text-slate-200">{user.name || "Admin"}</span>
          </div>

          <button
            onClick={() => signOut({ callbackUrl: "/login" })}
            className="text-xs font-semibold text-slate-400 hover:text-white px-3 py-1.5 rounded-xl hover:bg-slate-800 transition-colors"
          >
            Sign out
          </button>
        </div>
      </div>
    </header>
  );
}
