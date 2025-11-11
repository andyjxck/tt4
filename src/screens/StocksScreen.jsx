import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Modal,
  TextInput,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGameStore } from "../stores/gameStore";
import * as Haptics from "expo-haptics";
import Svg, { Polyline } from "react-native-svg";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
} from "react-native-reanimated";
import GameBackground from "../components/GameBackground";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

/* ---------- mini chart (200-point history) ---------- */
function MiniChart({ priceHistory, color }) {
  const points = priceHistory.slice(-200);
  if (points.length < 2) return null;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const range = max - min || 1;
  const width = 180,
    height = 60,
    step = width / (points.length - 1);
  const path = points
    .map((p, i) => `${i * step},${height - ((p - min) / range) * height}`)
    .join(" ");
  return (
    <Svg width={width} height={height}>
      <Polyline points={path} stroke={color} strokeWidth="2" fill="none" />
    </Svg>
  );
}

/* ---------- buy / sell modal ---------- */
function TradeModal({ visible, stock, action, onClose, onConfirm, balance }) {
  const [shares, setShares] = useState("1");
  const num = parseInt(shares) || 0;
  const total = num * (stock?.currentPrice || 0);
  const canAfford = action === "buy" ? total <= balance : true;

  const confirm = () => {
    if (num > 0 && canAfford) {
      onConfirm(num);
      onClose();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  if (!stock) return null;
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.85)",
          padding: 20,
        }}
      >
        <LinearGradient
          colors={["rgba(255,255,255,0.08)", "rgba(255,255,255,0.03)"]}
          style={{
            borderRadius: 18,
            padding: 22,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.15)",
          }}
        >
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
          >
            <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700" }}>
              {action === "buy" ? "Buy" : "Sell"} {stock.name}
            </Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={{ color: "#fff", fontSize: 16, marginBottom: 8 }}>
            Price: ${stock.currentPrice.toFixed(2)}
          </Text>
          <TextInput
            value={shares}
            onChangeText={setShares}
            keyboardType="numeric"
            placeholder="1"
            placeholderTextColor="rgba(255,255,255,0.4)"
            style={{
              backgroundColor: "rgba(255,255,255,0.1)",
              color: "#fff",
              borderRadius: 10,
              padding: 10,
              marginBottom: 10,
            }}
          />
          <Text
            style={{
              color: canAfford ? "#fff" : "#ef4444",
              marginBottom: 16,
            }}
          >
            Total: ${total.toFixed(2)} {!canAfford && "— Insufficient funds"}
          </Text>
          <TouchableOpacity
            onPress={confirm}
            disabled={!canAfford || num <= 0}
            style={{
              backgroundColor:
                action === "buy"
                  ? "rgba(16,185,129,0.3)"
                  : "rgba(239,68,68,0.3)",
              borderColor: action === "buy" ? "#10b981" : "#ef4444",
              borderWidth: 1,
              borderRadius: 12,
              padding: 14,
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: action === "buy" ? "#10b981" : "#ef4444",
                fontWeight: "700",
              }}
            >
              Confirm {action === "buy" ? "Purchase" : "Sale"}
            </Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
}

/* ---------- stock card ---------- */
function StockCard({ stock, holdings, onBuy, onSell, onBuyMax, onSellAll }) {
  const [expanded, setExpanded] = useState(false);
  const glow = useSharedValue(0);
  useEffect(() => {
    glow.value = withTiming(1, { duration: 250 });
    setTimeout(() => (glow.value = withTiming(0, { duration: 250 })), 400);
  }, [stock.currentPrice]);

  const style = useAnimatedStyle(() => ({
    shadowColor:
      stock.trend === "up"
        ? "#10b981"
        : stock.trend === "down"
        ? "#ef4444"
        : "#9ca3af",
    shadowOpacity: glow.value * 0.4,
    shadowRadius: 8,
  }));

  const owned = holdings || 0;
  const value = owned * stock.currentPrice;

  const last24 = stock.priceHistory.slice(-100);
  const low24 = Math.min(...last24);
  const high24 = Math.max(...last24);
  const change =
    ((stock.currentPrice - last24[0]) / last24[0]) * 100 || 0;

  const toggleExpand = () => {
    LayoutAnimation.easeInEaseOut();
    setExpanded((e) => !e);
  };

  return (
    <Animated.View style={[{ marginBottom: 18 }, style]}>
      <LinearGradient
        colors={[
          "rgba(255,255,255,0.1)",
          "rgba(255,255,255,0.03)",
        ]}
        style={{
          borderRadius: 16,
          padding: 18,
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.1)",
        }}
      >
        <TouchableOpacity onPress={toggleExpand} activeOpacity={0.8}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginBottom: 8,
            }}
          >
            <View>
              <Text
                style={{
                  color: "#fff",
                  fontSize: 18,
                  fontWeight: "700",
                }}
              >
                {stock.name}
              </Text>
              {owned > 0 && (
                <Text style={{ color: "#ccc", fontSize: 12 }}>
                  {owned} shares (${value.toLocaleString()})
                </Text>
              )}
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text
                style={{
                  color:
                    stock.trend === "up"
                      ? "#10b981"
                      : stock.trend === "down"
                      ? "#ef4444"
                      : "#9ca3af",
                  fontSize: 20,
                  fontWeight: "700",
                }}
              >
                ${stock.currentPrice.toFixed(2)}
              </Text>
              <MiniChart
                priceHistory={stock.priceHistory}
                color={stock.color}
              />
            </View>
          </View>
          {stock.currentNews && (
            <Text
              style={{
                color: "rgba(255,255,255,0.6)",
                fontStyle: "italic",
                fontSize: 12,
                marginTop: 4,
              }}
            >
              {stock.currentNews}
            </Text>
          )}
        </TouchableOpacity>

        {/* Expanded panel */}
        {expanded && (
          <View
            style={{
              marginTop: 12,
              backgroundColor: "rgba(255,255,255,0.05)",
              borderRadius: 10,
              padding: 10,
            }}
          >
            <Text
              style={{
                color: "#9ca3af",
                fontSize: 12,
                marginBottom: 6,
              }}
            >
              24 h High / Low / Change
            </Text>
            <View style={{ flexDirection: "row", marginBottom: 8 }}>
              <Text style={{ flex: 1, color: "#10b981" }}>
                ↑ ${high24.toFixed(2)}
              </Text>
              <Text style={{ flex: 1, color: "#ef4444" }}>
                ↓ ${low24.toFixed(2)}
              </Text>
              <Text
                style={{
                  flex: 1,
                  color: change >= 0 ? "#10b981" : "#ef4444",
                }}
              >
                {change.toFixed(2)}%
              </Text>
            </View>
            <Text
              style={{
                color: "#9ca3af",
                fontSize: 12,
                marginBottom: 4,
              }}
            >
              Volatility Index: {(stock.volatility * 100).toFixed(1)} %
            </Text>
            <Text
              style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: 12,
              }}
            >
              Last event: {stock.currentNews}
            </Text>
          </View>
        )}

        {/* Buttons */}
        <View
          style={{
            flexDirection: "row",
            flexWrap: "wrap",
            gap: 8,
            marginTop: 12,
          }}
        >
          <TouchableOpacity
            onPress={() => onBuy(stock)}
            style={{
              flex: 1,
              backgroundColor: "rgba(16,185,129,0.2)",
              borderColor: "#10b981",
              borderWidth: 1,
              borderRadius: 10,
              alignItems: "center",
              paddingVertical: 8,
            }}
          >
            <Text style={{ color: "#10b981", fontWeight: "600" }}>
              Buy
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onSell(stock)}
            disabled={owned <= 0}
            style={{
              flex: 1,
              backgroundColor:
                owned > 0
                  ? "rgba(239,68,68,0.2)"
                  : "rgba(107,114,128,0.1)",
              borderColor: owned > 0 ? "#ef4444" : "#6b7280",
              borderWidth: 1,
              borderRadius: 10,
              alignItems: "center",
              paddingVertical: 8,
            }}
          >
            <Text
              style={{
                color: owned > 0 ? "#ef4444" : "#6b7280",
                fontWeight: "600",
              }}
            >
              Sell
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onBuyMax(stock)}
            style={{
              flex: 1,
              backgroundColor: "rgba(37,99,235,0.25)",
              borderColor: "#3b82f6",
              borderWidth: 1,
              borderRadius: 10,
              alignItems: "center",
              paddingVertical: 8,
            }}
          >
            <Text style={{ color: "#3b82f6", fontWeight: "600" }}>
              Buy Max
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => onSellAll(stock)}
            disabled={owned <= 0}
            style={{
              flex: 1,
              backgroundColor:
                owned > 0
                  ? "rgba(255,255,255,0.15)"
                  : "rgba(107,114,128,0.1)",
              borderColor: "rgba(255,255,255,0.3)",
              borderWidth: 1,
              borderRadius: 10,
              alignItems: "center",
              paddingVertical: 8,
            }}
          >
            <Text
              style={{
                color: owned > 0 ? "#fff" : "#6b7280",
                fontWeight: "600",
              }}
            >
              Sell All
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </Animated.View>
  );
}

/* ---------- main screen ---------- */
export default function StocksScreen() {
  const insets = useSafeAreaInsets();
  const { stocks, portfolio, balance, buyStock, sellStock } = useGameStore();
  const [modal, setModal] = useState({
    visible: false,
    stock: null,
    action: "buy",
  });

  useEffect(() => {
    const interval = setInterval(
      () => useGameStore.getState().updateStockPrices(),
      2500
    );
    return () => clearInterval(interval);
  }, []);

  const totalValue = useMemo(
    () =>
      Object.entries(portfolio).reduce(
        (t, [id, c]) =>
          t + (stocks[id]?.currentPrice || 0) * c,
        0
      ),
    [portfolio, stocks]
  );

  const marketTrend = useMemo(() => {
    const all = Object.values(stocks);
    const ups = all.filter((s) => s.trend === "up").length;
    const downs = all.filter((s) => s.trend === "down").length;
    if (ups > downs) return "up";
    if (downs > ups) return "down";
    return "stable";
  }, [stocks]);

  const handleConfirm = (shares) => {
    const { stock, action } = modal;
    if (action === "buy") buyStock(stock.id, shares);
    else sellStock(stock.id, shares);
  };

  const handleBuy = (stock) =>
    setModal({ visible: true, stock, action: "buy" });
  const handleSell = (stock) =>
    setModal({ visible: true, stock, action: "sell" });

  const handleBuyMax = (stock) => {
    const s = useGameStore.getState();
    const maxShares = Math.floor(s.balance / stock.currentPrice);
    if (maxShares > 0) s.buyStock(stock.id, maxShares);
  };

  const handleSellAll = (stock) => {
    const s = useGameStore.getState();
    const owned = s.portfolio[stock.id] || 0;
    if (owned > 0) s.sellStock(stock.id, owned);
  };

  const backgroundColors =
    marketTrend === "up"
      ? ["#0f172a", "#064e3b"]
      : marketTrend === "down"
      ? ["#0f172a", "#4c0519"]
      : ["#0f172a", "#1e293b"];

  return (
    <GameBackground wealth={balance + totalValue}>
      <LinearGradient
        colors={backgroundColors}
        style={{
          flex: 1,
          paddingTop: insets.top + 80,
          paddingHorizontal: 20,
        }}
      >
        <Text
          style={{
            color: "#fff",
            fontSize: 32,
            fontWeight: "800",
            marginBottom: 4,
          }}
        >
          Market
        </Text>
        <Text
          style={{
            color: "rgba(255,255,255,0.7)",
            marginBottom: 24,
          }}
        >
          Total Worth: ${(balance + totalValue).toLocaleString()}
        </Text>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingBottom: insets.bottom + 120,
          }}
          showsVerticalScrollIndicator={false}
        >
          {Object.values(stocks).map((s) => (
            <StockCard
              key={s.id}
              stock={s}
              holdings={portfolio[s.id] || 0}
              onBuy={handleBuy}
              onSell={handleSell}
              onBuyMax={handleBuyMax}
              onSellAll={handleSellAll}
            />
          ))}
        </ScrollView>
        <TradeModal
          visible={modal.visible}
          stock={modal.stock}
          action={modal.action}
          onClose={() => setModal({ ...modal, visible: false })}
          onConfirm={handleConfirm}
          balance={balance}
        />
      </LinearGradient>
    </GameBackground>
  );
}
