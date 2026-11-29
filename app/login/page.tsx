"use client";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useState } from "react";

const DEMO_USERS = [
  {
    roleLabel: "Retailer (Kirana Store)",
    name: "Demo Retailer",
    email: "demo@retailer.com",
    pass: "retailer123",
    badge: "bg-blue-100 text-blue-800 border-blue-200",
    icon: "🏪",
    desc: "Paste orders, AI matching, review & submit",
  },
  {
    roleLabel: "Distributor Admin",
    name: "Distributor Admin",
    email: "admin@fmcg.com",
    pass: "admin123",
    badge: "bg-purple-100 text-purple-800 border-purple-200",
    icon: "📦",
    desc: "Manage all orders, update statuses, view KPIs",
  },
  {
    roleLabel: "Rahul Sharma (Store)",
    name: "Rahul Kirana",
    email: "rahul@kirana.com",
    pass: "retailer123",
    badge: "bg-emerald-100 text-emerald-800 border-emerald-200",
    icon: "🛒",
    desc: "Explore past orders & order capture",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function performLogin(loginEmail: string, loginPass: string) {
    setLoading(true);
    setError("");

    try {
      const res = await signIn("credentials", {
        email: loginEmail,
        password: loginPass,
        redirect: false,
      });

      if (res?.error || !res?.ok) {
        setError("Invalid email or password.");
        setLoading(false);
      } else {
        router.push("/");
        router.refresh();
      }
    } catch (err) {
      console.error("Login failed:", err);
      setError("An unexpected error occurred during login. Please try again.");
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await performLogin(email, password);
  }

  function handleQuickLogin(userEmail: string, userPass: string) {
    setEmail(userEmail);
    setPassword(userPass);
    performLogin(userEmail, userPass);
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-slate-50 via-blue-50/40 to-slate-100 px-4 py-8">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
        <div className="mb-6 text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white text-2xl shadow-md mb-3">
            🛒
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">KiranaFlow</h1>
          <p className="text-sm text-gray-500 mt-1">AI-Powered FMCG Retailer Ordering</p>
        </div>

        {/* 1-Click Demo Login Shortcuts */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-2.5">
            <span className="text-xs font-bold uppercase tracking-wider text-gray-400">
              ⚡ Instant 1-Click Demo Logins
            </span>
            <span className="text-[11px] text-blue-600 font-medium">Click to Sign In</span>
          </div>
          <div className="space-y-2">
            {DEMO_USERS.map((demo) => (
              <button
                key={demo.email}
                type="button"
                disabled={loading}
                onClick={() => handleQuickLogin(demo.email, demo.pass)}
                className="w-full flex items-center justify-between p-3 rounded-xl border border-gray-200 hover:border-blue-400 hover:bg-blue-50/60 transition-all text-left group shadow-sm disabled:opacity-50"
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl p-1.5 bg-gray-50 rounded-lg group-hover:scale-110 transition-transform">
                    {demo.icon}
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-semibold text-gray-900">{demo.name}</span>
                      <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full border ${demo.badge}`}>
                        {demo.roleLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-gray-500">{demo.desc}</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                  Log in →
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="relative my-6">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-gray-200" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-white px-3 text-gray-400 font-medium">Or enter credentials</span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="email" className="block text-xs font-semibold text-gray-700 mb-1">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
          <div>
            <label htmlFor="password" className="block text-xs font-semibold text-gray-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-gray-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-shadow"
              placeholder="••••••••"
              autoComplete="current-password"
            />
          </div>

          {error && (
            <p
              role="alert"
              className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3.5 py-2.5"
            >
              ⚠️ {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2.5 rounded-xl font-semibold text-sm hover:bg-blue-700 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all"
          >
            {loading ? "Signing in…" : "Sign In with Email"}
          </button>
        </form>
      </div>
    </div>
  );
}
