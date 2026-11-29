"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { ReviewTable } from "@/components/ReviewTable/ReviewTable";
import { AIBanner } from "@/components/OrderCapture/AIBanner";
import { VoiceOrderButton } from "@/components/OrderCapture/VoiceOrderButton";

export interface MatchedLine {
  rawText: string;
  quantity: number | null;
  unit: string | null;
  missingQuantity: boolean;
  unknownUnit: boolean;
  matchStatus: "matched" | "needs_review" | "not_found";
  matchScore: number;
  product: {
    id: string;
    name: string;
    unit: string;
    pricePerUnit: number;
    sku: string;
  } | null;
  suggestions: Array<{
    id: string;
    name: string;
    unit: string;
    pricePerUnit: number;
    sku: string;
  }>;
  reason: string | null;
}

const ORDER_TEMPLATES = [
  {
    title: "🍪 Kirana Basics",
    desc: "Biscuits, Tea & Noodles",
    text: "10 ctn parle-g\n5 dz maggi\n2 pcs taj mahal tea",
  },
  {
    title: "🧼 Daily Household",
    desc: "Detergent, Soap & Shampoo",
    text: "5 surf excel 1kg\n12 pcs lux soap\n3 pcs head & shoulders",
  },
  {
    title: "🍳 Pantry Staples",
    desc: "Flour, Dal, Ghee & Salt",
    text: "5 kg aashirvaad atta\n10 kg sugar\n2 pcs amul ghee 1L\n5 toor dal 1kg",
  },
  {
    title: "⚡ Edge Cases Test",
    desc: "Typo, missing qty & Hinglish",
    text: "10 ctn parle g\n5 surf excell 1kg\nmaggi noodles\n2 dz sunfeast yippee",
  },
];

export default function NewOrderPage() {
  const router = useRouter();
  const [orderText, setOrderText] = useState("");
  const [extracting, setExtracting] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lines, setLines] = useState<MatchedLine[] | null>(null);
  const [aiFailed, setAiFailed] = useState(false);
  const [extractError, setExtractError] = useState("");
  const [submitError, setSubmitError] = useState("");

  async function handleExtract() {
    if (!orderText.trim()) return;
    setExtracting(true);
    setExtractError("");
    setLines(null);
    setAiFailed(false);

    try {
      const res = await fetch("/api/order/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Extraction failed");
      setLines(data.lines);
      setAiFailed(data.aiFailed ?? false);
    } catch (err) {
      setExtractError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setExtracting(false);
    }
  }

  async function handleConfirm(confirmedLines: ConfirmedLine[]) {
    setSubmitting(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/order/confirm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lines: confirmedLines }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to place order");
      router.push(`/retailer/orders?placed=${data.orderId}`);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Failed to place order");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900 tracking-tight">New Order</h1>
        <p className="text-sm text-gray-500 mt-1">
          Paste your retailer order message below — AI will extract line items and fuzzy-match to catalog.
        </p>
      </div>

      {aiFailed && <AIBanner />}

      {!lines && (
        <div className="space-y-4">
          {/* Preset Sample Order Buttons */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">
              💡 Or click a quick sample order template:
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ORDER_TEMPLATES.map((tmpl) => (
                <button
                  key={tmpl.title}
                  type="button"
                  onClick={() => setOrderText(tmpl.text)}
                  className="p-3 text-left bg-white border border-gray-200 hover:border-blue-400 hover:bg-blue-50/50 rounded-xl transition-all shadow-sm group"
                >
                  <p className="text-xs font-bold text-gray-800 group-hover:text-blue-700">{tmpl.title}</p>
                  <p className="text-[11px] text-gray-500 line-clamp-1 mt-0.5">{tmpl.desc}</p>
                </button>
              ))}
            </div>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-700">
                Order Message
              </label>
              <div className="flex items-center gap-2">
                <VoiceOrderButton
                  onTranscript={(transcript) =>
                    setOrderText((prev) => (prev ? `${prev}\n${transcript}` : transcript))
                  }
                  disabled={extracting}
                />
                <button
                  type="button"
                  onClick={() => setOrderText("")}
                  className="text-xs text-gray-400 hover:text-red-500 font-medium px-2 py-1 rounded"
                >
                  Clear
                </button>
              </div>
            </div>

            <textarea
              className="w-full border border-gray-300 rounded-xl px-4 py-3 text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none shadow-inner"
              rows={6}
              placeholder={`e.g.\n10 ctn parle-g\n5 surf excel 1kg\n2 dz maggi\n3 pcs amul ghee`}
              value={orderText}
              onChange={(e) => setOrderText(e.target.value)}
            />

            {extractError && (
              <div className="flex items-center gap-2 text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-2.5">
                <span>⚠️</span>
                <span>{extractError}</span>
                <button
                  onClick={handleExtract}
                  className="ml-auto underline font-medium hover:no-underline"
                >
                  Retry
                </button>
              </div>
            )}

            <button
              onClick={handleExtract}
              disabled={extracting || !orderText.trim()}
              className="w-full bg-blue-600 text-white py-3 rounded-xl font-bold text-sm hover:bg-blue-700 shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
            >
              {extracting ? (
                <>
                  <span className="animate-spin text-lg">⏳</span> Extracting &amp; Matching…
                </>
              ) : (
                "✨ Extract & Match Catalog Lines"
              )}
            </button>
          </div>
        </div>
      )}

      {extracting && !lines && (
        <div className="space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="bg-white rounded-xl border border-gray-200 p-4 animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/3 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-2/3" />
            </div>
          ))}
        </div>
      )}

      {lines && (
        <>
          <ReviewTable
            lines={lines}
            onLinesChange={setLines}
            onConfirm={handleConfirm}
            submitting={submitting}
          />
          {submitError && (
            <div className="text-sm text-red-700 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
              ⚠️ {submitError}
            </div>
          )}
          <button
            onClick={() => { setLines(null); setOrderText(""); }}
            className="text-xs font-semibold text-gray-500 hover:text-gray-900 underline"
          >
            ← Start over with new order
          </button>
        </>
      )}
    </div>
  );
}

export interface ConfirmedLine {
  rawText: string;
  productId: string;
  quantity: number;
  unit: string;
  matchStatus: "matched" | "needs_review" | "not_found";
  matchScore?: number;
}
