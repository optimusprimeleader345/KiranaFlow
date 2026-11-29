"use client";
import { useState } from "react";
import type { DemandPrediction, BasketInsight } from "@/lib/ml/analytics";

interface Props {
  forecasts: DemandPrediction[];
  affinities: BasketInsight["frequentPairs"];
}

export function MLInsightsDrawer({ forecasts, affinities }: Props) {
  const [open, setOpen] = useState(false);

  return (
    <div className="bg-gradient-to-r from-indigo-900 via-slate-900 to-purple-900 rounded-2xl p-5 text-white shadow-lg border border-indigo-700/40">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-xl shadow-inner">
            🤖
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-sm tracking-tight text-white">
                FMCG Supply Chain Intelligence &amp; Demand Forecasting
              </h3>
              <span className="text-[10px] bg-indigo-400/20 text-indigo-200 border border-indigo-300/30 font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
                ML Pipeline
              </span>
            </div>
            <p className="text-xs text-indigo-200/80 mt-0.5">
              Apriori Market Basket Affinity · Time-Series Velocity · Inventory Stockout Risk
            </p>
          </div>
        </div>

        <button
          onClick={() => setOpen(!open)}
          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white text-indigo-950 hover:bg-indigo-50 transition-all shadow-md shrink-0 flex items-center gap-1.5"
        >
          <span>{open ? "Collapse Insights ▲" : "View Predictive Analytics ▼"}</span>
        </button>
      </div>

      {open && (
        <div className="mt-5 pt-4 border-t border-indigo-800/60 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in duration-200">
          {/* 1. Demand & Velocity Forecasting */}
          <div className="bg-slate-900/80 rounded-xl p-4 border border-indigo-800/40">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-300 flex items-center gap-1.5">
                <span>📈</span> Category Velocity &amp; Risk
              </span>
              <span className="text-[10px] text-slate-400 font-mono">SMA Model</span>
            </div>
            <div className="space-y-2">
              {forecasts.slice(0, 4).map((f) => {
                const riskBadge =
                  f.stockoutRisk === "CRITICAL"
                    ? "bg-red-500/20 text-red-300 border-red-500/30"
                    : f.stockoutRisk === "MODERATE"
                    ? "bg-yellow-500/20 text-yellow-300 border-yellow-500/30"
                    : "bg-emerald-500/20 text-emerald-300 border-emerald-500/30";

                return (
                  <div
                    key={f.category}
                    className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-white">{f.category}</span>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${riskBadge}`}>
                        {f.stockoutRisk} RISK ({f.predictedGrowthPercent > 0 ? "+" : ""}
                        {f.predictedGrowthPercent}%)
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                      {f.recommendation}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 2. Market Basket Co-occurrence Mining */}
          <div className="bg-slate-900/80 rounded-xl p-4 border border-indigo-800/40">
            <div className="flex items-center justify-between mb-2.5">
              <span className="text-xs font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1.5">
                <span>🧺</span> Market Basket Affinity Pairs
              </span>
              <span className="text-[10px] text-slate-400 font-mono">Apriori Algorithm</span>
            </div>
            <div className="space-y-2">
              {affinities.length === 0 ? (
                <p className="text-xs text-slate-400 py-4 text-center">Collecting co-occurrence transactions…</p>
              ) : (
                affinities.slice(0, 4).map((pair, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-lg bg-slate-800/60 border border-slate-700/60 text-xs flex items-center justify-between"
                  >
                    <div>
                      <p className="font-bold text-white text-xs">
                        {pair.pair[0]} <span className="text-indigo-400 font-normal">&amp;</span> {pair.pair[1]}
                      </p>
                      <p className="text-[10px] text-slate-400">Co-purchase frequency support: {(pair.support * 100).toFixed(0)}%</p>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="text-[11px] font-black text-purple-300 bg-purple-900/60 border border-purple-700 px-2 py-0.5 rounded-md">
                        {pair.liftScore}x Lift
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
