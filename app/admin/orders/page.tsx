import { prisma } from "@/lib/db";
import { AdminOrderTable } from "@/components/AdminOrderTable/AdminOrderTable";
import { MLInsightsDrawer } from "@/components/AdminOrderTable/MLInsightsDrawer";
import { forecastCategoryVelocity, computeMarketBasketAffinity } from "@/lib/ml/analytics";

export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const orders = await prisma.order.findMany({
    orderBy: { createdAt: "desc" },
    include: {
      retailer: { select: { name: true, email: true } },
      lines: {
        include: { product: { select: { name: true, category: true } } },
      },
    },
  });

  const total = orders.reduce((s, o) => s + o.totalAmount, 0);
  const pending = orders.filter((o) => o.status === "PENDING").length;
  const processing = orders.filter((o) => o.status === "PROCESSING" || o.status === "CONFIRMED").length;
  const delivered = orders.filter((o) => o.status === "DELIVERED").length;

  // ML Pipeline Processing
  const mlInputOrders = orders.map((o) => ({
    createdAt: o.createdAt,
    items: o.lines.map((l) => ({
      name: l.product?.name ?? l.rawText,
      category: l.product?.category ?? "General",
      quantity: l.quantity ?? 1,
    })),
  }));

  const forecasts = forecastCategoryVelocity(mlInputOrders);
  const affinities = computeMarketBasketAffinity(mlInputOrders);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-5 rounded-2xl border border-gray-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Distributor Operations</h1>
          <p className="text-xs text-gray-500 mt-1">
            Real-time multi-retailer order pipeline, SKU reconciliation &amp; fulfillment tracking
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Live Sync Active
          </span>
        </div>
      </div>

      {/* KPI Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-blue-300 transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Total Orders</p>
            <span className="text-base p-1.5 bg-blue-50 text-blue-600 rounded-lg">📊</span>
          </div>
          <p className="text-2xl font-black text-gray-900 mt-1">{orders.length}</p>
          <p className="text-[11px] text-gray-500 mt-0.5">Across all registered kiranas</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-yellow-300 transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-yellow-600">Pending Review</p>
            <span className="text-base p-1.5 bg-yellow-50 text-yellow-600 rounded-lg">⏳</span>
          </div>
          <p className="text-2xl font-black text-yellow-700 mt-1">{pending}</p>
          <p className="text-[11px] text-yellow-600/80 mt-0.5">Requires confirmation</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-purple-300 transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-purple-600">In Fulfillment</p>
            <span className="text-base p-1.5 bg-purple-50 text-purple-600 rounded-lg">🚚</span>
          </div>
          <p className="text-2xl font-black text-purple-700 mt-1">{processing}</p>
          <p className="text-[11px] text-purple-600/80 mt-0.5">Processing / Dispatched</p>
        </div>

        <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm hover:border-emerald-300 transition-colors">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-emerald-600">Gross Value</p>
            <span className="text-base p-1.5 bg-emerald-50 text-emerald-600 rounded-lg">💰</span>
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-1">₹{total.toFixed(0)}</p>
          <p className="text-[11px] text-emerald-600/80 mt-0.5">{delivered} orders completed</p>
        </div>
      </div>

      {/* ML Predictive Demand & Market Basket Analytics */}
      <MLInsightsDrawer forecasts={forecasts} affinities={affinities} />

      <AdminOrderTable
        initialOrders={orders.map((o) => ({
          ...o,
          createdAt: o.createdAt.toISOString(),
        }))}
      />
    </div>
  );
}
