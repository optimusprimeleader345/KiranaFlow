"use client";
import { useState, useEffect } from "react";

interface Product {
  id: string;
  name: string;
  unit: string;
  pricePerUnit: number;
  sku: string;
  category?: string;
}

interface Props {
  onSelect: (product: Product) => void;
  onCancel: () => void;
}

export function ManualProductModal({ onSelect, onCancel }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch("/api/products");
        if (res.ok) {
          const data = await res.json();
          setProducts(data.products || []);
        }
      } catch (err) {
        console.error("Failed to load catalog:", err);
      } finally {
        setLoading(false);
      }
    }
    loadProducts();
  }, []);

  const filtered = products.filter((p) => {
    const q = search.toLowerCase().trim();
    if (!q) return true;
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      (p.category && p.category.toLowerCase().includes(q))
    );
  });

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-150">
        <div className="p-4 border-b border-gray-100 flex items-center justify-between">
          <div>
            <h3 className="font-bold text-gray-900 text-base">Select Product from Catalog</h3>
            <p className="text-xs text-gray-500">Pick the exact SKU to resolve this line item</p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600 p-1.5 rounded-lg text-lg"
          >
            ✕
          </button>
        </div>

        <div className="p-4 border-b border-gray-100">
          <input
            type="text"
            placeholder="🔍 Search 40+ FMCG SKUs (e.g. Parle-G, Surf, Maggi)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus
            className="w-full text-xs border border-gray-300 rounded-xl px-3.5 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-inner"
          />
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-1.5 divide-y divide-gray-50">
          {loading && (
            <div className="text-center py-10 text-xs text-gray-400">
              <span className="animate-spin inline-block text-xl mb-1">⏳</span>
              <p>Loading catalog items…</p>
            </div>
          )}

          {!loading && filtered.length === 0 && (
            <div className="text-center py-10 text-xs text-gray-400">
              <p className="text-2xl mb-1">🔍</p>
              <p>No products matching &ldquo;{search}&rdquo;</p>
            </div>
          )}

          {!loading &&
            filtered.map((p) => (
              <button
                key={p.id}
                onClick={() => onSelect(p)}
                className="w-full text-left p-3 rounded-xl hover:bg-blue-50/70 border border-transparent hover:border-blue-200 transition-colors flex items-center justify-between group"
              >
                <div>
                  <p className="text-xs font-bold text-gray-900 group-hover:text-blue-700">{p.name}</p>
                  <p className="text-[11px] text-gray-500">
                    SKU: <span className="font-mono">{p.sku}</span> · {p.category ?? "General"}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-xs font-bold text-gray-900">₹{p.pricePerUnit}</p>
                  <p className="text-[10px] text-gray-400">per {p.unit}</p>
                </div>
              </button>
            ))}
        </div>

        <div className="p-3 bg-gray-50 border-t border-gray-100 text-right">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-xs font-semibold text-gray-600 hover:text-gray-800"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
