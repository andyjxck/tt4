import React, { useEffect, useCallback } from "react";
import { StatusBar } from "expo-status-bar";
import { useGameStore } from "../stores/gameStore";
import GameBackground from "./GameBackground";
import GameNavigation from "./GameNavigation";
import TapScreen from "../screens/TapScreen";
import UpgradesScreen from "../screens/UpgradesScreen";
import StocksScreen from "../screens/StocksScreen";
import VaultScreen from "../screens/VaultScreen";
import BusinessScreen from "../screens/BusinessScreen";
import OfflineEarningsModal from "../components/OEarnings";

/**
 * Main game container for Tap Tap 3: Stock Tycoon
 * Handles background, navigation, auto-income, stock updates, and current tab display.
 */
export default function Game() {
  const {
    currentTab,
    balance,
    loadGame,
    processAutoIncome,
    updateStockPrices,
    showOfflineModal,
  } = useGameStore();

  /** 🔄 Load saved progress when app starts */
  useEffect(() => {
    loadGame();
  }, [loadGame]);

  /** 💵 Passive income loop (stable, single timer) */
useEffect(() => {
  const tick = () => {
    // always read the latest value directly from the store
    const { processAutoIncome } = require("../stores/gameStore");
    processAutoIncome.getState().processAutoIncome();
  };

  const autoTimer = setInterval(tick, 1000);
  return () => clearInterval(autoTimer);
}, []); // ← no dependencies

  /** 📈 Stock market fluctuations */
  useEffect(() => {
    const stockTimer = setInterval(() => {
      updateStockPrices();
    }, 4000);
    return () => clearInterval(stockTimer);
  }, [updateStockPrices]);

  /** 🪟 Render selected screen */
  const renderCurrentScreen = useCallback(() => {
    switch (currentTab) {
      case "upgrades":
        return <UpgradesScreen />;
      case "stocks":
        return <StocksScreen />;
      case "vault":
        return <VaultScreen />;
      case "business":
        return <BusinessScreen />;
      case "tap":
      default:
        return <TapScreen />;
    }
  }, [currentTab]);

  return (
    <GameBackground wealth={balance}>
      <StatusBar style="light" />
      {renderCurrentScreen()}
      <GameNavigation />
      {showOfflineModal && <OfflineEarningsModal />}
    </GameBackground>
  );
}
