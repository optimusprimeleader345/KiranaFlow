"use client";
import { useState, useMemo } from "react";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-300",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-300",
  PROCESSING: "bg-purple-100 text-purple-800 border-purple-300",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-300",
  DELIVERED: "bg-green-100 text-green-800 border-green-300",
  CANCELLED: "bg-red-100 text-red-800 border-red-300",
};

const ALL_STATUSES = ["PENDING", "CONFIRMED", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"];

interface Order {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  retailer: { name: string; email: string };
  lines: Array<{ rawText: string; quantity: number | null; unit: string | null; product: { name: string } | null }>;
}

interface Props {
  initialOrders: Order[];
}

export function AdminOrderTable({ initialOrders }: Props) {
  const [orders, setOrders] = useState(initialOrders);
  const [updating, setUpdating] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");

  async function updateStatus(orderId: string, status: string) {
    setUpdating(orderId);
    try {
      const res = await fetch(`/api/order/${orderId}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) throw new Error("Failed");
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status } : o))
      );
    } catch (err) {
      console.error("Status update error:", err);
    } finally {
      setUpdating(null);
    }
  }

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchesStatus = statusFilter === "ALL" || o.status === statusFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        o.id.toLowerCase().includes(q) ||
        o.retailer.name.toLowerCase().includes(q) ||
        o.retailer.email.toLowerCase().includes(q) ||
        o.lines.some((l) => (l.product?.name ?? l.rawText).toLowerCase().includes(q));

      return matchesStatus && matchesSearch;
    });
  }, [orders, statusFilter, searchQuery]);

  function exportToCSV() {
    const headers = ["Order ID", "Retailer Name", "Retailer Email", "Status", "Total Amount (INR)", "Date", "Items"];
    const rows = filteredOrders.map((o) => {
      const itemsList = o.lines.map((l) => `${l.quantity || 0} ${l.unit || ""} of ${l.product?.name || l.rawText}`).join("; ");
      return [
        `#${o.id.slice(-8)}`,
        `"${o.retailer.name.replace(/"/g, '""')}"`,
        `"${o.retailer.email.replace(/"/g, '""')}"`,
        o.status,
        o.totalAmount.toFixed(2),
        `"${new Date(o.createdAt).toLocaleString("en-IN")}"`,
        `"${itemsList.replace(/"/g, '""')}"`,
      ].join(",");
    });

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `kiranaflow-orders-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  return (
    <div className="space-y-4">
      {/* Filtering & Search Toolbar */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="flex items-center gap-2 w-full sm:w-auto flex-1">
          <input
            type="text"
            placeholder="🔍 Search retailer, order # or item..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full sm:w-72 text-xs border border-gray-300 rounded-xl px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:outline-none"
          />
          <button
            onClick={exportToCSV}
            className="px-3 py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white hover:bg-emerald-700 transition-colors shadow-sm whitespace-nowrap flex items-center gap-1.5"
            title="Export visible orders to CSV"
          >
            <span>📥</span>
            <span>Export CSV</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 text-xs font-semibold">
          <button
            onClick={() => setStatusFilter("ALL")}
            className={`px-3 py-1.5 rounded-lg transition-colors ${
              statusFilter === "ALL"
                ? "bg-gray-900 text-white"
                : "bg-gray-100 text-gray-600 hover:bg-gray-200"
            }`}
          >
            All ({orders.length})
          </button>
          {ALL_STATUSES.map((st) => {
            const count = orders.filter((o) => o.status === st).length;
            if (count === 0 && statusFilter !== st) return null;
            return (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 rounded-lg whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {st} ({count})
              </button>
            );
          })}
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="text-center py-16 bg-white rounded-2xl border border-gray-200 text-gray-400">
          <p className="text-4xl mb-2">🔍</p>
          <p className="font-semibold text-gray-700">No matching orders found</p>
          <p className="text-xs text-gray-400 mt-1">Try clearing your search query or status filter.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <div key={order.id} className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              <div
                className="p-4 flex items-start gap-4 flex-wrap cursor-pointer hover:bg-gray-50 transition-colors"
                onClick={() => setExpanded(expanded === order.id ? null : order.id)}
              >
                {/* Order id + retailer */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono text-gray-400 font-bold">#{order.id.slice(-8)}</span>
                    <span
                      className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${STATUS_STYLES[order.status] ?? "bg-gray-100 text-gray-700 border-gray-300"}`}
                    >
                      {order.status}
                    </span>
                  </div>
                  <p className="font-bold text-gray-900 mt-1">{order.retailer.name}</p>
                  <p className="text-xs text-gray-500">{order.retailer.email}</p>
                  <p className="text-[11px] text-gray-400 mt-1">
                    {new Date(order.createdAt).toLocaleString("en-IN", {
                      day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit",
                    })}
                  </p>
                </div>

                {/* Amount + status control */}
                <div className="flex flex-col items-end gap-2 shrink-0">
                  <p className="text-lg font-black text-gray-900">₹{order.totalAmount.toFixed(2)}</p>
                  <p className="text-xs text-gray-500 font-medium">{order.lines.length} line item{order.lines.length !== 1 ? "s" : ""}</p>
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-gray-400 font-medium">Status:</span>
                    <select
                      value={order.status}
                      onClick={(e) => e.stopPropagation()}
                      onChange={(e) => updateStatus(order.id, e.target.value)}
                      disabled={updating === order.id}
                      className="text-xs font-semibold border border-gray-300 rounded-lg px-2.5 py-1 bg-white focus:ring-2 focus:ring-blue-500 shadow-sm disabled:opacity-50"
                    >
                      {ALL_STATUSES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  {updating === order.id && (
                    <span className="text-xs text-blue-600 font-medium animate-pulse">Updating…</span>
                  )}
                </div>
              </div>

              {/* Expanded order lines */}
              {expanded === order.id && (
                <div className="border-t border-gray-100 px-5 py-4 bg-slate-50">
                  <p className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">Order Line Items breakdown</p>
                  <div className="divide-y divide-gray-200/60">
                    {order.lines.map((line, i) => (
                      <div key={i} className="py-2 flex justify-between text-xs items-center">
                        <div>
                          <span className="font-semibold text-gray-800">
                            {line.product?.name ?? line.rawText}
                          </span>
                          {line.rawText && line.product?.name && line.rawText !== line.product.name && (
                            <span className="text-gray-400 text-[10px] ml-2 italic">
                              (Original: &ldquo;{line.rawText}&rdquo;)
                            </span>
                          )}
                        </div>
                        <span className="font-mono font-medium text-gray-600 bg-white border border-gray-200 px-2 py-0.5 rounded-md">
                          {line.quantity} {line.unit}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
