"use client";
import { useState } from "react";
import type { MatchedLine } from "@/app/retailer/order/new/page";
import { SuggestionPicker } from "./SuggestionPicker";
import { ManualProductModal } from "./ManualProductModal";

interface Props {
  line: MatchedLine;
  index: number;
  onChange: (patch: Partial<MatchedLine>) => void;
  onRemove: () => void;
}

const STATUS_CONFIG = {
  matched: {
    border: "border-green-300",
    bg: "bg-green-50",
    badge: "bg-green-100 text-green-800",
    icon: "✅",
    label: "Matched",
  },
  needs_review: {
    border: "border-amber-300",
    bg: "bg-amber-50",
    badge: "bg-amber-100 text-amber-800",
    icon: "⚠️",
    label: "Needs Review",
  },
  not_found: {
    border: "border-red-300",
    bg: "bg-red-50",
    badge: "bg-red-100 text-red-800",
    icon: "❌",
    label: "Not Found",
  },
};

export function ReviewRow({ line, index, onChange, onRemove }: Props) {
  const [editQty, setEditQty] = useState(false);
  const [localQty, setLocalQty] = useState(String(line.quantity ?? ""));
  const [showCatalogModal, setShowCatalogModal] = useState(false);

  const effectiveStatus: MatchedLine["matchStatus"] =
    line.missingQuantity && line.matchStatus === "matched"
      ? "needs_review"
      : line.matchStatus;

  const cfg = STATUS_CONFIG[effectiveStatus];

  function commitQty() {
    const n = parseFloat(localQty);
    if (!isNaN(n) && n > 0) {
      onChange({ quantity: n, missingQuantity: false });
    }
    setEditQty(false);
  }

  return (
    <div
      className={`rounded-2xl border-2 ${cfg.border} ${cfg.bg} p-4 space-y-3 shadow-sm transition-all`}
      role="listitem"
    >
      {/* Header row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span
            aria-label={cfg.label}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-0.5 rounded-full ${cfg.badge}`}
          >
            <span role="img" aria-label={cfg.label}>{cfg.icon}</span>
            {cfg.label}
          </span>
          <span className="text-sm font-semibold text-gray-900 font-mono">
            &ldquo;{line.rawText}&rdquo;
          </span>
        </div>
        <button
          onClick={onRemove}
          className="text-gray-400 hover:text-red-600 text-sm shrink-0 p-1 rounded-lg hover:bg-white/80 transition-colors"
          title="Remove line"
          aria-label="Remove line"
        >
          ✕
        </button>
      </div>

      {/* Reason banner (not_found / needs_review) */}
      {line.reason && (
        <p className="text-xs text-amber-800 font-medium flex items-start gap-1.5 bg-amber-100/60 p-2 rounded-xl">
          <span aria-hidden>ℹ️</span>
          {line.reason}
        </p>
      )}

      {/* Quantity + unit + resolved product */}
      <div className="flex items-center gap-3 flex-wrap text-sm bg-white/70 p-2.5 rounded-xl border border-gray-100">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-gray-500">Qty:</span>
          {editQty ? (
            <input
              autoFocus
              className="w-20 border border-blue-500 rounded-lg px-2 py-0.5 text-xs font-bold"
              value={localQty}
              onChange={(e) => setLocalQty(e.target.value)}
              onBlur={commitQty}
              onKeyDown={(e) => { if (e.key === "Enter") commitQty(); }}
            />
          ) : (
            <button
              onClick={() => { setEditQty(true); setLocalQty(String(line.quantity ?? "")); }}
              className={`font-bold text-xs px-2.5 py-1 rounded-lg hover:bg-white border transition-colors ${
                line.missingQuantity
                  ? "border-red-400 text-red-700 bg-red-100/80 animate-pulse"
                  : "border-gray-200 bg-white text-gray-900"
              }`}
            >
              {line.missingQuantity ? "⚠️ Enter Qty" : `${line.quantity} ${line.unit ?? ""}`}
            </button>
          )}
        </div>

        {line.product ? (
          <div className="flex items-center gap-2 flex-wrap flex-1 min-w-0">
            <span className="text-gray-400">➔</span>
            <span className="font-bold text-xs text-gray-900">{line.product.name}</span>
            <span className="text-[11px] text-gray-400 font-mono">({line.product.sku})</span>
            <span className="text-xs font-semibold text-gray-600 ml-auto">
              ₹{line.product.pricePerUnit} / {line.product.unit}
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2 flex-1">
            <span className="text-xs text-red-600 font-medium">No SKU linked yet</span>
          </div>
        )}

        <button
          onClick={() => setShowCatalogModal(true)}
          className="text-xs font-bold text-blue-600 hover:text-blue-800 underline ml-auto shrink-0"
        >
          {line.product ? "Change SKU" : "Pick from Catalog"}
        </button>
      </div>

      {/* Suggestions */}
      {(effectiveStatus === "needs_review" || effectiveStatus === "not_found") && line.suggestions.length > 0 && (
        <SuggestionPicker
          suggestions={line.suggestions}
          currentProduct={line.product}
          onSelect={(product) =>
            onChange({
              product,
              matchStatus: "matched",
              reason: null,
            })
          }
        />
      )}

      {/* Confirmed product display score */}
      {effectiveStatus === "matched" && line.product && !line.missingQuantity && (
        <div className="text-[11px] text-green-700 font-medium flex items-center justify-between">
          <span>Match Confidence: {(line.matchScore * 100).toFixed(0)}%</span>
          <span className="text-gray-400 font-mono">SKU: {line.product.sku}</span>
        </div>
      )}

      {showCatalogModal && (
        <ManualProductModal
          onSelect={(selectedProduct) => {
            onChange({
              product: selectedProduct,
              matchStatus: "matched",
              reason: null,
            });
            setShowCatalogModal(false);
          }}
          onCancel={() => setShowCatalogModal(false)}
        />
      )}
    </div>
  );
}
