import { describe, it, expect } from "vitest";
import {
  computeMarketBasketAffinity,
  forecastCategoryVelocity,
  getCrossSellRecommendations,
} from "@/lib/ml/analytics";

describe("ML Engine: Market Basket Analysis (Apriori Affinity)", () => {
  it("computes co-occurrence lift among frequent product pairs", () => {
    const orders = [
      { items: [{ name: "Parle-G Biscuits" }, { name: "Taj Mahal Tea 500g" }] },
      { items: [{ name: "Parle-G Biscuits" }, { name: "Taj Mahal Tea 500g" }, { name: "Sugar 1kg" }] },
      { items: [{ name: "Maggi Noodles 70g" }, { name: "Surf Excel 1kg" }] },
      { items: [{ name: "Parle-G Biscuits" }, { name: "Taj Mahal Tea 500g" }] },
    ];

    const pairs = computeMarketBasketAffinity(orders);
    expect(pairs.length).toBeGreaterThan(0);
    const topPair = pairs[0];
    expect(topPair.pair).toContain("Parle-G Biscuits");
    expect(topPair.pair).toContain("Taj Mahal Tea 500g");
    expect(topPair.liftScore).toBeGreaterThanOrEqual(1.0);
  });

  it("handles single-item or empty orders gracefully", () => {
    const empty = computeMarketBasketAffinity([]);
    expect(empty).toHaveLength(0);

    const singleItems = computeMarketBasketAffinity([
      { items: [{ name: "A" }] },
      { items: [{ name: "B" }] },
    ]);
    expect(singleItems).toHaveLength(0);
  });
});

describe("ML Engine: Time-Series Velocity Forecasting", () => {
  it("calculates category demand velocity and flags risk", () => {
    const orders = [
      { createdAt: new Date("2026-11-01"), items: [{ category: "Noodles", quantity: 5 }] },
      { createdAt: new Date("2026-11-05"), items: [{ category: "Noodles", quantity: 15 }] },
      { createdAt: new Date("2026-11-10"), items: [{ category: "Noodles", quantity: 35 }] },
    ];

    const forecast = forecastCategoryVelocity(orders);
    expect(forecast).toHaveLength(1);
    expect(forecast[0].category).toBe("Noodles");
    expect(forecast[0].predictedGrowthPercent).toBeGreaterThan(0);
    expect(["CRITICAL", "MODERATE", "LOW"]).toContain(forecast[0].stockoutRisk);
  });
});

describe("ML Engine: Smart Cross-Sell Recommendations", () => {
  it("recommends tea companion when biscuits are in cart", () => {
    const cart = [{ name: "Parle-G Biscuits" }];
    const catalog = [
      { name: "Taj Mahal Tea 500g", unit: "pcs", category: "Tea" },
      { name: "Sugar 1kg", unit: "kg", category: "Sugar" },
    ];

    const recs = getCrossSellRecommendations(cart, catalog);
    expect(recs.length).toBeGreaterThan(0);
    expect(recs.some((r) => r.productName === "Taj Mahal Tea 500g")).toBe(true);
  });

  it("does not recommend items already in the cart", () => {
    const cart = [{ name: "Parle-G Biscuits" }, { name: "Taj Mahal Tea 500g" }];
    const catalog = [{ name: "Taj Mahal Tea 500g", unit: "pcs", category: "Tea" }];

    const recs = getCrossSellRecommendations(cart, catalog);
    const hasAlreadyInCart = recs.some((r) => r.productName === "Taj Mahal Tea 500g");
    expect(hasAlreadyInCart).toBe(false);
  });
});
