"use client";
import { useState } from "react";
import Link from "next/link";

const STATUS_STYLES: Record<string, string> = {
  PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
  CONFIRMED: "bg-blue-100 text-blue-800 border-blue-200",
  PROCESSING: "bg-purple-100 text-purple-800 border-purple-200",
  SHIPPED: "bg-indigo-100 text-indigo-800 border-indigo-200",
  DELIVERED: "bg-green-100 text-green-800 border-green-200",
  CANCELLED: "bg-red-100 text-red-800 border-red-200",
};

interface OrderLine {
  rawText: string;
  quantity: number | null;
  unit: string | null;
  totalPrice?: number | null;
  product?: { name: string; sku?: string } | null;
}

interface OrderItem {
  id: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  lines: OrderLine[];
}

interface Props {
  orders: OrderItem[];
  placedId?: string;
}

export function RetailerOrderList({ orders, placedId }: Props) {
  const [expanded, setExpanded] = useState<string | null>(placedId || null);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">My Orders</h1>
          <p className="text-xs text-gray-500 mt-0.5">Track your past purchase orders and fulfillment status</p>
        </div>
        <Link
          href="/retailer/order/new"
          className="bg-blue-600 text-white px-4 py-2.5 rounded-xl text-xs font-bold hover:bg-blue-700 shadow-sm transition-all"
        >
          + New Order
        </Link>
      </div>

      {placedId && (
        <div className="bg-emerald-50 border border-emerald-300 rounded-2xl p-4 text-emerald-800 text-sm font-semibold flex items-center gap-2.5 shadow-sm">
          <span className="text-xl">🎉</span>
          <div>
            <p>Order successfully submitted to distributor! (#{placedId.slice(-8)})</p>
            <p className="text-xs text-emerald-600 font-normal mt-0.5">The distributor admin has received your order for fulfillment.</p>
          </div>
        </div>
      )}

      {orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-200 text-gray-400">
          <p className="text-5xl mb-3">📭</p>
          <p className="font-bold text-gray-700 text-base">No orders placed yet</p>
          <p className="text-xs text-gray-400 mt-1">Paste your first order message to experience AI SKU matching.</p>
          <Link
            href="/retailer/order/new"
            className="inline-block mt-4 text-xs font-bold bg-blue-600 text-white px-4 py-2 rounded-xl hover:bg-blue-700"
          >
            Create Order →
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const isExpanded = expanded === order.id;
            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden transition-all"
              >
                <div
                  className="p-5 flex items-start justify-between gap-4 cursor-pointer hover:bg-gray-50/70 transition-colors"
                  onClick={() => setExpanded(isExpanded ? null : order.id)}
                >
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-xs text-gray-400 font-mono font-bold">#{order.id.slice(-8)}</span>
                      <span
                        className={`inline-block text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${
                          STATUS_STYLES[order.status] ?? "bg-gray-100 text-gray-700 border-gray-200"
                        }`}
                      >
                        {order.status}
                      </span>
                    </div>
                    <p className="font-bold text-gray-900 text-sm mt-1.5">
                      {order.lines.length} line item{order.lines.length !== 1 ? "s" : ""}
                    </p>
                    <p className="text-xs text-gray-500 mt-0.5 line-clamp-1">
                      {order.lines
                        .slice(0, 3)
                        .map((l) => l.product?.name ?? l.rawText)
                        .join(", ")}
                      {order.lines.length > 3 && ` +${order.lines.length - 3} more`}
                    </p>
                  </div>

                  <div className="text-right flex flex-col items-end gap-1 shrink-0">
                    <p className="text-lg font-black text-gray-900">
                      ₹{order.totalAmount.toFixed(2)}
                    </p>
                    <p className="text-[11px] text-gray-400">
                      {new Date(order.createdAt).toLocaleDateString("en-IN", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                    <span className="text-xs text-blue-600 font-semibold mt-1">
                      {isExpanded ? "Hide items ▲" : "View items ▼"}
                    </span>
                  </div>
                </div>

                {isExpanded && (
                  <div className="border-t border-gray-100 px-5 py-4 bg-slate-50">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-gray-500 mb-2">
                      Order Items Breakdown
                    </p>
                    <div className="divide-y divide-gray-200/60">
                      {order.lines.map((line, i) => (
                        <div key={i} className="py-2.5 flex justify-between text-xs items-center">
                          <div>
                            <span className="font-bold text-gray-800">
                              {line.product?.name ?? line.rawText}
                            </span>
                            {line.product?.sku && (
                              <span className="text-gray-400 font-mono text-[10px] ml-2">
                                ({line.product.sku})
                              </span>
                            )}
                          </div>
                          <span className="font-mono font-medium text-gray-700 bg-white border border-gray-200 px-2.5 py-0.5 rounded-lg">
                            {line.quantity} {line.unit}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
