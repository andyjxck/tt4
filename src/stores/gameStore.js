import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";

// --- HELPERS ---
const clamp = (v, min, max) => Math.min(Math.max(v, min), max);
const rand = (min, max) => Math.random() * (max - min) + min;

// --- STOCK DEFINITIONS (12 TOTAL) ---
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
  offlineEarnings: 0,
  offlineDuration: 0,
  showOfflineModal: false,
  hasBusinessUnlocked: false,
  businessName: null,
  businessIcon: null,
  businessValue: 5000000,
  businessEquity: 100,
  businessProjects: [],
  businessEvents: [],
  investorInterest: 1,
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
    };
    return acc;
  }, {}),

  // --- SAVE / LOAD ---
  saveGame: async () => {
    try {
      const s = get();
      await AsyncStorage.setItem("@game_data", JSON.stringify({ ...s, lastOnline: Date.now() }));
    } catch (e) {
      console.error("Save failed:", e);
    }
  },

  loadGame: async () => {
    try {
      const saved = await AsyncStorage.getItem("@game_data");
      if (!saved) return;
      const data = JSON.parse(saved);
      const now = Date.now();
      const elapsedSec = Math.min((now - (data.lastOnline || now)) / 1000, 10800);
      const tapPower = data.tapPower || 1;
      const autoTapRate = data.autoTapRate || 0;
      const offlineIncome = parseFloat((elapsedSec * autoTapRate * tapPower).toFixed(2));
      set({
        ...data,
        lastOnline: now,
        balance: (data.balance || 0) + offlineIncome,
        offlineEarnings: offlineIncome,
        offlineDuration: elapsedSec,
        showOfflineModal: elapsedSec >= 1800 && offlineIncome > 0,
      });
    } catch (e) {
      console.error("Load failed:", e);
    }
  },

  clearOfflineEarnings: () => {
    const s = get();
    set({
      balance: s.balance + s.offlineEarnings,
      offlineEarnings: 0,
      showOfflineModal: false,
    });
    get().saveGame();
  },

  // --- TAP SYSTEM ---
  performTap: (isAuto = false) => {
    const s = get();
    const isCrit = Math.random() < s.criticalChance;
    const base = s.tapPower * s.tapMultiplier;
    const earned = isCrit ? base * 2 : base;
    const updates = { balance: s.balance + earned, totalEarned: s.totalEarned + earned };
    if (!isAuto) {
      updates.totalTaps = s.totalTaps + 1;
      if ((s.totalTaps + 1) % 10 === 0) get().saveGame();
    }
    set(updates);
    return { earning: earned, isCritical: isCrit };
  },

  // --- UPGRADES ---
  purchaseUpgrade: (type) => {
    const s = get();
    const u = s.upgrades[type];
    if (s.balance < u.cost) return false;
    const lvl = u.level + 1;
    let newCost, updates = {};
    switch (type) {
      case "tapPower":
        newCost = Math.floor(u.cost * 1.2 + lvl * 50);
        updates.tapPower = parseFloat((s.tapPower * 1.08 + 0.3).toFixed(2));
        break;
      case "autoTapper":
        newCost = Math.floor(u.cost * 1.2 + lvl * 45);
        updates.autoTapRate = parseFloat((s.autoTapRate + 0.25 + lvl * 0.03).toFixed(2));
        break;
      case "tapMultiplier":
        newCost = Math.floor(u.cost * 1.22 + lvl * 55);
        updates.tapMultiplier = parseFloat((s.tapMultiplier + 0.15 + lvl * 0.02).toFixed(2));
        break;
      case "criticalChance":
        newCost = Math.floor(u.cost * 1.3 + lvl * 70);
        updates.criticalChance = clamp(parseFloat((s.criticalChance + 0.005 + lvl * 0.0005).toFixed(3)), 0, 0.5);
        break;
    }
    const upgrades = { ...s.upgrades, [type]: { level: lvl, cost: newCost } };
    set({ balance: s.balance - u.cost, upgrades, ...updates });
    get().saveGame();
    return true;
  },

  // --- VAULT / RESET ---
  depositToVault: (amount) => {
    const s = get();
    if (amount < 25000 || amount > s.balance) return false;
    set({ balance: s.balance - amount, vaultBalance: s.vaultBalance + amount });
    get().saveGame();
    return true;
  },

  resetGame: () => {
    const s = get();
    const bonus = Math.floor(s.vaultBalance * 0.1);
    set({ ...initialState, balance: 10000 + bonus, totalEarned: 10000 + bonus, resetCount: s.resetCount + 1 });
    get().saveGame();
    return true;
  },

  // --- STOCKS ---
  buyStock: (id, shares) => {
    const s = get();
    const stk = s.stocks[id];
    const cost = stk.currentPrice * shares;
    if (s.balance < cost) return false;
    set({ balance: s.balance - cost, portfolio: { ...s.portfolio, [id]: (s.portfolio[id] || 0) + shares } });
    get().saveGame();
    return true;
  },

    sellStock: (id, shares) => {
      const s = get();
      const owned = s.portfolio[id] || 0;
      if (owned < shares) return false;
      const stk = s.stocks[id];
      const rev = stk.currentPrice * shares;
      set({ balance: s.balance + rev, portfolio: { ...s.portfolio, [id]: owned - shares } });
      get().saveGame();
      return true;
    },

    updateStockPrices: () => {
      set((s) => {
        const now = Date.now();
        const updated = { ...s.stocks };
        for (const id in updated) {
          const stk = updated[id];
          const drift = Math.sin(now / 240000 + id.length) * 0.003;
          const noise = (Math.random() - 0.5) * stk.volatility * 2;
          const newPrice = Math.max(0.5, stk.currentPrice * (1 + drift + noise));
          const history = [...stk.priceHistory, newPrice].slice(-240);
          updated[id] = { ...stk, currentPrice: newPrice, priceHistory: history };
        }

        // 🔹 Player business affects its own stock
        if (s.hasBusinessUnlocked && updated.playerbiz) {
          const business = updated.playerbiz;
          const change = rand(-0.02, 0.04);
          const newVal = Math.max(100000, s.businessValue * (1 + change));
          const priceShift = Math.max(1, business.currentPrice * (1 + change));
          const history = [...business.priceHistory, priceShift].slice(-240);
          updated.playerbiz = {
            ...business,
            currentPrice: priceShift,
            priceHistory: history,
            currentNews:
              change >= 0
                ? `${business.name} reports growth this quarter.`
                : `${business.name} sees short-term decline.`,
          };
          return { stocks: updated, businessValue: newVal };
        }

        return { stocks: updated };
      });
    },

    // --- BUSINESS SYSTEM ---
    createBusiness: (name, icon) => {
      const s = get();
      if (s.balance < 5000000) return false;

      const newStock = {
        id: "playerbiz",
        name,
        color: "#22d3ee",
        basePrice: 50,
        currentPrice: 50,
        priceHistory: [50],
        volatility: 0.05,
        trend: "stable",
        currentNews: `${name} launches publicly!`,
        news: [
          `${name} reports record profits!`,
          `${name} announces product breakthrough.`,
          `${name} faces operational setbacks.`,
          `${name} expands globally.`,
          `${name} launches sustainability initiative.`,
          `${name} secures major corporate partnership.`,
        ],
        isUserBusiness: true,
      };

      set({
        balance: s.balance - 5000000,
        hasBusinessUnlocked: true,
        businessName: name,
        businessIcon: icon,
        businessValue: 5000000,
        businessEquity: 100,
        stocks: { ...s.stocks, playerbiz: newStock },
      });

      get().saveGame();
      return true;
    },

    sellBusinessEquity: (percent) => {
      const s = get();
      if (!s.hasBusinessUnlocked || s.businessEquity <= 0) return false;
      const amount = Math.min(percent, s.businessEquity);
      const gain = (amount / 100) * s.businessValue;
      set({
        balance: s.balance + gain,
        businessEquity: clamp(s.businessEquity - amount, 0, 100),
        investorInterest: s.investorInterest + amount * 0.02,
        businessValue: s.businessValue * (1 + rand(-0.02, 0.03)),
      });
      get().addBusinessEvent({
        decision: `Sold ${amount}% Equity`,
        choice: `Gained $${gain.toLocaleString()}`,
        impact: "negative",
      });
      get().saveGame();
      return true;
    },

    buyBackEquity: (percent) => {
      const s = get();
      if (!s.hasBusinessUnlocked || s.businessEquity >= 100) return false;
      const amount = Math.min(percent, 100 - s.businessEquity);
      const cost = (amount / 100) * s.businessValue;
      if (s.balance < cost) return false;
      set({
        balance: s.balance - cost,
        businessEquity: clamp(s.businessEquity + amount, 0, 100),
        investorInterest: Math.max(s.investorInterest - amount * 0.02, 1),
        businessValue: s.businessValue * (1 + rand(-0.01, 0.05)),
      });
      get().addBusinessEvent({
        decision: `Bought Back ${amount}% Equity`,
        choice: `Spent $${cost.toLocaleString()}`,
        impact: "positive",
      });
      get().saveGame();
      return true;
    },

    startBusinessProject: (projectName, durationSec, cost, potentialReturn) => {
      const s = get();
      if (s.balance < cost) return false;
      const project = {
        id: Date.now(),
        name: projectName,
        endTime: Date.now() + durationSec * 1000,
        cost,
        potentialReturn,
        completed: false,
      };
      set({
        balance: s.balance - cost,
        businessProjects: [...s.businessProjects, project],
      });
      get().saveGame();
      return true;
    },

    completeBusinessProjects: () => {
      const s = get();
      const now = Date.now();
      const remaining = [];
      let totalGain = 0;

      for (const p of s.businessProjects) {
        if (now >= p.endTime && !p.completed) {
          const success = Math.random() < 0.65;
          const result = success ? p.potentialReturn : -p.cost * 0.5;
          totalGain += result;

          // Affect business & market stats
          const valChange = success ? rand(0.02, 0.06) : rand(-0.04, -0.01);
          const newVal = s.businessValue * (1 + valChange);
          const newInterest = success
            ? s.investorInterest + rand(0.01, 0.05)
            : s.investorInterest - rand(0.01, 0.03);

          get().addBusinessEvent({
            decision: p.name,
            choice: success ? "Project Success" : "Project Failure",
            impact: success ? "positive" : "negative",
          });

          set({
            businessValue: newVal,
            investorInterest: Math.max(0.5, newInterest),
          });
        } else remaining.push(p);
      }

      if (totalGain !== 0) set({ balance: s.balance + totalGain });
      set({ businessProjects: remaining });
      get().saveGame();
    },

    addBusinessEvent: (event) => {
      const s = get();
      set({
        businessEvents: [...s.businessEvents, { ...event, time: Date.now() }],
      });
    },

    // --- PROJECT CATALOG (70+) ---
    getBusinessProjectsList: () => [
      // MARKETING
      { name: "Marketing Expansion", durationSec: 20, cost: 200000, potentialReturn: 400000 },
      { name: "National Advertising Blitz", durationSec: 25, cost: 250000, potentialReturn: 600000 },
      { name: "Influencer Sponsorship Program", durationSec: 30, cost: 200000, potentialReturn: 550000 },
      { name: "Brand Redesign Initiative", durationSec: 40, cost: 350000, potentialReturn: 800000 },
      { name: "Premium Rebranding Campaign", durationSec: 45, cost: 400000, potentialReturn: 900000 },
      { name: "Customer Loyalty Scheme", durationSec: 35, cost: 300000, potentialReturn: 700000 },
      { name: "Billboard Media Push", durationSec: 25, cost: 180000, potentialReturn: 500000 },
      { name: "Podcast Ad Partnership", durationSec: 30, cost: 120000, potentialReturn: 350000 },
      { name: "Event Sponsorship", durationSec: 40, cost: 500000, potentialReturn: 1100000 },
      { name: "Local Community Campaign", durationSec: 15, cost: 100000, potentialReturn: 250000 },

      // RESEARCH
      { name: "AI Automation Research", durationSec: 60, cost: 700000, potentialReturn: 2000000 },
      { name: "Eco Materials Study", durationSec: 55, cost: 450000, potentialReturn: 1000000 },
      { name: "Patent Development Program", durationSec: 70, cost: 800000, potentialReturn: 2200000 },
      { name: "Sustainable Packaging Initiative", durationSec: 45, cost: 400000, potentialReturn: 950000 },
      { name: "Automation Upgrade", durationSec: 50, cost: 600000, potentialReturn: 1500000 },
      { name: "Prototype Testing", durationSec: 40, cost: 350000, potentialReturn: 800000 },
      { name: "Next-Gen Product Research", durationSec: 65, cost: 750000, potentialReturn: 2000000 },

      // EXPANSION
      { name: "Regional Branch Expansion", durationSec: 40, cost: 500000, potentialReturn: 1200000 },
      { name: "European Market Entry", durationSec: 55, cost: 800000, potentialReturn: 2200000 },
      { name: "Asia-Pacific Expansion", durationSec: 60, cost: 1000000, potentialReturn: 2800000 },
      { name: "Franchise Rollout", durationSec: 50, cost: 900000, potentialReturn: 2500000 },
      { name: "New City Office Launch", durationSec: 35, cost: 400000, potentialReturn: 900000 },
      { name: "Distribution Channel Expansion", durationSec: 40, cost: 500000, potentialReturn: 1200000 },
      { name: "Fleet Modernization Program", durationSec: 50, cost: 700000, potentialReturn: 1800000 },
      { name: "Warehouse Infrastructure Upgrade", durationSec: 45, cost: 600000, potentialReturn: 1400000 },

      // PARTNERSHIPS
      { name: "Strategic Brand Partnership", durationSec: 45, cost: 600000, potentialReturn: 1400000 },
      { name: "Joint Venture with Competitor", durationSec: 55, cost: 900000, potentialReturn: 2300000 },
      { name: "Government Grant Application", durationSec: 30, cost: 250000, potentialReturn: 800000 },
      { name: "Investment Pitch Series", durationSec: 40, cost: 400000, potentialReturn: 1000000 },
      { name: "Corporate Merger Planning", durationSec: 60, cost: 1200000, potentialReturn: 3000000 },
      { name: "Tech Startup Acquisition", durationSec: 70, cost: 1500000, potentialReturn: 3500000 },

      // OPERATIONS
      { name: "Factory Modernization", durationSec: 50, cost: 800000, potentialReturn: 1800000 },
      { name: "Supply Chain Optimization", durationSec: 40, cost: 600000, potentialReturn: 1500000 },
      { name: "Production Line Automation", durationSec: 45, cost: 700000, potentialReturn: 1600000 },
      { name: "Inventory System Upgrade", durationSec: 30, cost: 350000, potentialReturn: 800000 },
      { name: "Waste Reduction Program", durationSec: 30, cost: 150000, potentialReturn: 400000 },
      { name: "Overseas Manufacturing Setup", durationSec: 60, cost: 1100000, potentialReturn: 2600000 },

      // HR / TRAINING
      { name: "Employee Wellness Program", durationSec: 25, cost: 150000, potentialReturn: 350000 },
      { name: "Leadership Training Academy", durationSec: 35, cost: 300000, potentialReturn: 750000 },
      { name: "Diversity & Inclusion Initiative", durationSec: 40, cost: 250000, potentialReturn: 700000 },
      { name: "Internship Program Launch", durationSec: 20, cost: 100000, potentialReturn: 250000 },
      { name: "Executive Hiring Campaign", durationSec: 40, cost: 350000, potentialReturn: 900000 },

      // TECH / DIGITAL
      { name: "Website Redesign", durationSec: 25, cost: 150000, potentialReturn: 400000 },
      { name: "App Development Project", durationSec: 50, cost: 500000, potentialReturn: 1300000 },
      { name: "Cybersecurity Upgrade", durationSec: 40, cost: 350000, potentialReturn: 900000 },
      { name: "Cloud Migration Project", durationSec: 40, cost: 450000, potentialReturn: 1000000 },
      { name: "AI Customer Support Rollout", durationSec: 45, cost: 500000, potentialReturn: 1200000 },
      { name: "Automation System Deployment", durationSec: 50, cost: 600000, potentialReturn: 1500000 },

      // FINANCE / ADMIN
      { name: "Tax Efficiency Program", durationSec: 25, cost: 200000, potentialReturn: 500000 },
      { name: "Cost Reduction Strategy", durationSec: 30, cost: 250000, potentialReturn: 600000 },
      { name: "Debt Restructuring Plan", durationSec: 35, cost: 300000, potentialReturn: 750000 },
      { name: "Accounting System Upgrade", durationSec: 25, cost: 180000, potentialReturn: 450000 },
      { name: "IPO Preparation Stage", durationSec: 60, cost: 900000, potentialReturn: 2500000 },
      { name: "Shareholder Dividend Program", durationSec: 40, cost: 500000, potentialReturn: 1100000 },
      { name: "Financial Transparency Drive", durationSec: 30, cost: 250000, potentialReturn: 700000 },
      { name: "Investor Relations Revamp", durationSec: 45, cost: 400000, potentialReturn: 1000000 },
      { name: "Public Listing Expansion", durationSec: 75, cost: 1500000, potentialReturn: 4000000 },
    ],


    // --- UI ---
    setCurrentTab: (tab) => set({ currentTab: tab, navigationExpanded: false }),
    toggleNavigation: () => set((s) => ({ navigationExpanded: !s.navigationExpanded })),
  }));

  export { STOCKS };
