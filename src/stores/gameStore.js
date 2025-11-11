import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

// Helpers
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const rand = (min, max) => Math.random() * (max - min) + min;

// --- STOCK DEFINITIONS (12 total)
const STOCKS = [
  {
    id: "voidtech",
    name: "VoidTech",
    basePrice: 45.23,
    color: "#6366f1",
    volatility: 0.04,
    news: [
      "VoidTech releases neural chip breakthrough.",
      "VoidTech’s AI assistant dominates tech world.",
      "Server outage slows growth temporarily.",
      "Major contract win boosts investor confidence.",
    ],
  },
  {
    id: "zenlife",
    name: "ZenLife",
    basePrice: 78.91,
    color: "#10b981",
    volatility: 0.03,
    news: [
      "ZenLife hits 20M active users.",
      "ZenLife’s eco-wear becomes fashion trend.",
      "Supply chain issues reported.",
      "ZenLife merges with wellness startup.",
    ],
  },
  {
    id: "andysocial",
    name: "Andysocial Group",
    basePrice: 156.47,
    color: "#f59e0b",
    volatility: 0.07,
    news: [
      "Andysocial creator program explodes in popularity.",
      "Massive ad campaign boosts public sentiment.",
      "Privacy concerns hit Andysocial shares.",
      "Andysocial announces new media platform.",
    ],
  },
  {
    id: "aetherenergy",
    name: "Aether Energy",
    basePrice: 64.12,
    color: "#22d3ee",
    volatility: 0.05,
    news: [
      "Aether pioneers ultra-light solar cells.",
      "Strong quarterly results from clean tech division.",
      "Energy storage unit faces manufacturing delays.",
      "Aether partners with global EV manufacturer.",
    ],
  },
  {
    id: "omnifood",
    name: "OmniFood",
    basePrice: 33.45,
    color: "#ef4444",
    volatility: 0.025,
    news: [
      "OmniFood launches new plant-based menu line.",
      "Health trend drives revenue boost.",
      "Contamination scare in select regions.",
      "OmniFood secures major supermarket deal.",
    ],
  },
  {
    id: "stellarbank",
    name: "Stellar Bank",
    basePrice: 92.77,
    color: "#3b82f6",
    volatility: 0.02,
    news: [
      "Stellar reports record quarterly profit.",
      "New savings app attracts 1M customers.",
      "Regulatory probe shakes investor confidence.",
      "Stellar launches global fintech expansion.",
    ],
  },
  {
    id: "novahealth",
    name: "Nova Health",
    basePrice: 58.63,
    color: "#a855f7",
    volatility: 0.035,
    news: [
      "Nova unveils gene therapy breakthrough.",
      "FDA delays new drug approval.",
      "Merger talks with BioPlus advance.",
      "Nova reports strong Q3 patient growth.",
    ],
  },
  {
    id: "hyperbyte",
    name: "HyperByte Gaming",
    basePrice: 41.29,
    color: "#f472b6",
    volatility: 0.06,
    news: [
      "HyperByte’s new shooter hits 10M players.",
      "Server downtime frustrates fans.",
      "Partnership with major console maker.",
      "E-sports division doubles revenue.",
    ],
  },
  {
    id: "glimmertech",
    name: "GlimmerTech",
    basePrice: 122.34,
    color: "#14b8a6",
    volatility: 0.05,
    news: [
      "GlimmerTech unveils holographic display.",
      "Quarterly profits beat expectations.",
      "Patent lawsuit weighs on stock.",
      "Launch of GlimmerGlass 3 impresses reviewers.",
    ],
  },
  {
    id: "quantafinance",
    name: "Quanta Finance",
    basePrice: 84.57,
    color: "#eab308",
    volatility: 0.025,
    news: [
      "Quanta introduces AI-driven trading platform.",
      "Interest rate cuts fuel stock rally.",
      "Internal restructuring spooks investors.",
      "Quanta announces global expansion.",
    ],
  },
  {
    id: "terrahaul",
    name: "TerraHaul Logistics",
    basePrice: 29.81,
    color: "#f97316",
    volatility: 0.03,
    news: [
      "TerraHaul expands electric truck fleet.",
      "Shipping delays cause short-term losses.",
      "Fuel prices dip, boosting margins.",
      "Partnership with national retailer announced.",
    ],
  },
  {
    id: "orbitmedia",
    name: "Orbit Media",
    basePrice: 110.92,
    color: "#ec4899",
    volatility: 0.06,
    news: [
      "Orbit Media streaming numbers explode after new release.",
      "Subscription slowdown lowers projections.",
      "Exclusive film rights push stock higher.",
      "Orbit announces ad-free premium tier.",
    ],
  },
];

// --- BASE STATE ---
const initialState = {
  balance: 10000,
  totalEarned: 10000,
  vaultBalance: 0,
  lastOnline: Date.now(),
  tapPower: 1,
  autoTapRate: 0,
  tapMultiplier: 1,
  criticalChance: 0.02,
  upgrades: {
    tapPower: { level: 1, cost: 100 },
    autoTapper: { level: 0, cost: 500 },
    tapMultiplier: { level: 1, cost: 250 },
    criticalChance: { level: 1, cost: 750 },
  },
  portfolio: {},
  currentTab: "tap",
  navigationExpanded: false,
  totalTaps: 0,
  resetCount: 0,
};

// --- STORE ---
export const useGameStore = create((set, get) => ({
  ...initialState,

  // --- STOCK INITIALIZATION ---
  stocks: STOCKS.reduce((acc, s) => {
    acc[s.id] = {
      ...s,
      currentPrice: s.basePrice,
      priceHistory: Array(240).fill(s.basePrice),
      trend: "stable",
      currentNews: s.news[0],
      lastEvent: 0,
      tier: s.volatility >= 0.06 ? "top" : s.volatility >= 0.035 ? "mid" : "low",
    };
    return acc;
  }, {}),

  // --- SAVE & LOAD ---
  saveGame: async () => {
    try {
      const s = get();
      const snapshot = { ...s, lastOnline: Date.now() };
      await AsyncStorage.setItem("@game_data", JSON.stringify(snapshot));
    } catch (e) {
      console.error("Save failed:", e);
    }
  },

  loadGame: async () => {
    try {
      const saved = await AsyncStorage.getItem("@game_data");
      if (!saved) return;
      const data = JSON.parse(saved);

      const mergedStocks = {
        ...STOCKS.reduce((a, s) => {
          a[s.id] = {
            ...s,
            currentPrice: s.basePrice,
            priceHistory: Array(240).fill(s.basePrice),
            trend: "stable",
            currentNews: s.news[0],
            tier: s.volatility >= 0.06 ? "top" : s.volatility >= 0.035 ? "mid" : "low",
          };
          return a;
        }, {}),
        ...(data.stocks || {}),
      };

      const now = Date.now();
      const elapsed = (now - (data.lastOnline || now)) / 1000;
      const offlineIncome = Math.min(elapsed * (data.autoTapRate * data.tapPower), 1_000_000);

      set({
        ...initialState,
        ...data,
        stocks: mergedStocks,
        balance: (data.balance || 0) + offlineIncome,
        lastOnline: now,
      });
    } catch (e) {
      console.error("Load failed:", e);
    }
  },

  // --- TAP ---
  performTap: () => {
    const s = get();
    const isCrit = Math.random() < s.criticalChance;
    const base = s.tapPower * s.tapMultiplier;
    const earned = isCrit ? base * 2 : base;

    set({
      balance: s.balance + earned,
      totalEarned: s.totalEarned + earned,
      totalTaps: s.totalTaps + 1,
    });

    if ((s.totalTaps + 1) % 10 === 0) get().saveGame();

    return { earning: earned, isCritical: isCrit };
  },

  // --- UPGRADES ---
  purchaseUpgrade: (type) => {
    const s = get();
    const u = s.upgrades[type];
    if (s.balance < u.cost) return false;

    const lvl = u.level + 1;
    const newCost = Math.floor(u.cost * 1.6);
    const upgrades = { ...s.upgrades, [type]: { level: lvl, cost: newCost } };
    const updates = { balance: s.balance - u.cost, upgrades };

    switch (type) {
      case "tapPower":
        updates.tapPower = s.tapPower + 1 + s.tapPower * 0.05;
        break;
      case "autoTapper":
        updates.autoTapRate = s.autoTapRate + Math.max(0.5, s.autoTapRate * 0.1);
        break;
      case "tapMultiplier":
        updates.tapMultiplier = s.tapMultiplier + 0.1 + s.tapMultiplier * 0.03;
        break;
      case "criticalChance":
        updates.criticalChance = clamp(s.criticalChance + 0.01, 0, 0.5);
        break;
    }

    set(updates);
    get().saveGame();
    return true;
  },

  // --- VAULT SYSTEM ---
  depositToVault: (amount) => {
    const s = get();

    if (amount < 25000 || amount > s.balance) return false;

    const bonus = Math.floor(amount * 0.1);
    const newVault = s.vaultBalance + amount;
    const newBalance = s.balance - amount;

    set({
      balance: newBalance,
      vaultBalance: newVault,
      lastOnline: Date.now(),
    });

    get().saveGame();
    return bonus;
  },

  resetGame: () => {
    const s = get();
    const bonus = Math.floor(s.vaultBalance * 0.1);

    set({
      ...initialState,
      balance: bonus,
      totalEarned: bonus,
      resetCount: s.resetCount + 1,
      vaultBalance: 0,
      lastOnline: Date.now(),
    });

    get().saveGame();
    return true;
  },

  // --- STOCK TRADING ---
  buyStock: (id, shares) => {
    const s = get();
    const stk = s.stocks[id];
    const cost = stk.currentPrice * shares;
    if (s.balance < cost) return false;

    set({
      balance: s.balance - cost,
      portfolio: { ...s.portfolio, [id]: (s.portfolio[id] || 0) + shares },
    });

    get().saveGame();
    return true;
  },

  sellStock: (id, shares) => {
    const s = get();
    const owned = s.portfolio[id] || 0;
    if (owned < shares) return false;

    const stk = s.stocks[id];
    const rev = stk.currentPrice * shares;

    set({
      balance: s.balance + rev,
      portfolio: { ...s.portfolio, [id]: owned - shares },
    });

    get().saveGame();
    return true;
  },

  // --- STOCK UPDATES ---
  updateStockPrices: () => {
    set((s) => {
      const now = Date.now();
      const newStocks = {};

      for (const id in s.stocks) {
        const stock = s.stocks[id];
        if (!stock) continue;

        const longWave = Math.sin(now / 300000 + id.length) * 0.005;
        const volatility =
          stock.tier === "top"
            ? stock.volatility * 1.5
            : stock.tier === "mid"
            ? stock.volatility * 1.1
            : stock.volatility;
        const random = (Math.random() - 0.5) * volatility * 2;
        const drift = (longWave + random) * 0.8;

        const newPrice = Math.max(0.5, stock.currentPrice * (1 + drift));
        const history = [...stock.priceHistory, newPrice].slice(-1440);

        const avg = history.slice(-30).reduce((a, b) => a + b, 0) / Math.min(30, history.length);
        const trend = newPrice > avg * 1.01 ? "up" : newPrice < avg * 0.99 ? "down" : "stable";

        newStocks[id] = {
          ...stock,
          currentPrice: newPrice,
          priceHistory: history,
          trend,
          currentNews:
            Math.random() < 0.03
              ? stock.news[Math.floor(Math.random() * stock.news.length)]
              : stock.currentNews,
          lastEvent: now,
        };
      }

      return { stocks: newStocks };
    });
  },

  // --- UI STATE ---
  setCurrentTab: (tab) => set({ currentTab: tab, navigationExpanded: false }),
  toggleNavigation: () => set((s) => ({ navigationExpanded: !s.navigationExpanded })),
}));

export { STOCKS };
