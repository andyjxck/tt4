import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useGameStore } from "../stores/gameStore";
import GameBackground from "../components/GameBackground";

// --- UPGRADE DEFINITIONS ---
const upgradeInfo = {
  tapPower: {
    title: "Tap Power",
    desc: "Earn more per tap.",
    icon: "hand-left",
    color: ["#2563eb", "#3b82f6"],
    baseEffect: 1,
    effectGrowth: 0.2,
    costGrowth: 1.15,
    statFn: (level, base) => `+$${(base + level * 0.2).toFixed(1)} / tap`,
  },
  autoTapper: {
    title: "Auto Tapper",
    desc: "Earn passively every second.",
    icon: "refresh",
    color: ["#059669", "#10b981"],
    baseEffect: 0.5,
    effectGrowth: 0.1,
    costGrowth: 1.14,
    statFn: (level, base) => `+$${(base + level * 0.1).toFixed(1)} /s`,
  },
  tapMultiplier: {
    title: "Tap Multiplier",
    desc: "Multiply tap earnings.",
    icon: "flash",
    color: ["#f59e0b", "#eab308"],
    baseEffect: 1.0,
    effectGrowth: 0.05,
    costGrowth: 1.17,
    statFn: (level, base) =>
      `x${(base + level * 0.05).toFixed(1)} multiplier`,
  },
  criticalChance: {
    title: "Critical Chance",
    desc: "Chance to earn double.",
    icon: "star",
    color: ["#8b5cf6", "#a855f7"],
    baseEffect: 0.01,
    effectGrowth: 0.002,
    costGrowth: 1.13,
    statFn: (level, base) =>
      `${((base + level * 0.002) * 100).toFixed(1)}% crit chance`,
  },
};

// --- SINGLE CARD ---
function UpgradeCard({ type, upgrade, balance, onPurchase }) {
  const info = upgradeInfo[type];
  const canAfford = balance >= upgrade.cost;
  const scale = useSharedValue(1);
  const flash = useSharedValue(0);

  const handlePress = () => {
    if (!canAfford) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      return;
    }

    // Animation
    scale.value = withSequence(
      withTiming(1.05, { duration: 80 }),
      withSpring(1)
    );
    flash.value = withSequence(
      withTiming(1, { duration: 100 }),
      withTiming(0, { duration: 250 })
    );

    // Purchase instantly (spam safe)
    const success = onPurchase(type);
    if (success) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
  };

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flash.value,
    backgroundColor: "rgba(255,255,255,0.25)",
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    borderRadius: 18,
  }));

  return (
    <Animated.View style={[{ marginBottom: 20 }, animStyle]}>
      <TouchableOpacity
        onPress={handlePress}
        disabled={!canAfford}
        activeOpacity={0.85}
        style={{
          borderRadius: 18,
          overflow: "hidden",
        }}
      >
        <LinearGradient
          colors={canAfford ? info.color : ["#1f2937", "#111827"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            padding: 20,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.15)",
          }}
        >
          <Animated.View style={flashStyle} />

          {/* Header */}
          <View style={{ flexDirection: "row", marginBottom: 10 }}>
            <View
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                backgroundColor: "rgba(255,255,255,0.15)",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 12,
              }}
            >
              <Ionicons name={info.icon} size={26} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={{ color: "#fff", fontSize: 18, fontWeight: "700" }}>
                {info.title}
              </Text>
              <Text
                style={{
                  color: "rgba(255,255,255,0.7)",
                  fontSize: 13,
                  marginTop: 2,
                }}
              >
                Level {upgrade.level} —{" "}
                {info.statFn(upgrade.level, info.baseEffect)}
              </Text>
            </View>
          </View>

          <Text
            style={{
              color: "rgba(255,255,255,0.6)",
              fontSize: 13,
              marginBottom: 14,
            }}
          >
            {info.desc}
          </Text>

          {/* Cost + Button */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View>
              <Text style={{ color: "#ccc", fontSize: 12 }}>Cost</Text>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: canAfford ? "#fff" : "#f87171",
                }}
              >
                ${upgrade.cost.toFixed(1)}
              </Text>
            </View>
            <LinearGradient
              colors={
                canAfford
                  ? ["rgba(255,255,255,0.2)", "rgba(255,255,255,0.1)"]
                  : ["rgba(255,255,255,0.05)", "rgba(255,255,255,0.02)"]
              }
              style={{
                paddingVertical: 8,
                paddingHorizontal: 20,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: canAfford
                  ? "rgba(255,255,255,0.3)"
                  : "rgba(255,255,255,0.1)",
              }}
            >
              <Text
                style={{
                  color: canAfford ? "#fff" : "#f87171",
                  fontWeight: "600",
                }}
              >
                {canAfford ? "Upgrade" : "Locked"}
              </Text>
            </LinearGradient>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

// --- SCREEN ---
export default function UpgradesScreen() {
  const insets = useSafeAreaInsets();
  const {
    balance,
    upgrades,
    tapPower,
    autoTapRate,
    tapMultiplier,
    criticalChance,
    purchaseUpgrade,
  } = useGameStore();

  return (
    <GameBackground wealth={balance}>
      <View style={{ flex: 1, paddingTop: insets.top + 70 }}>
        {/* Header */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text style={{ fontSize: 30, color: "#fff", fontWeight: "800" }}>
            Upgrades
          </Text>
          <Text style={{ color: "#ccc", fontSize: 15 }}>
            Reinvest to accelerate your growth.
          </Text>
        </View>

        {/* Stats */}
        <LinearGradient
          colors={["#1f2937", "#111827"]}
          style={{
            marginHorizontal: 20,
            marginBottom: 30,
            padding: 18,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.1)",
          }}
        >
          <Text
            style={{
              textAlign: "center",
              color: "#fff",
              fontSize: 17,
              fontWeight: "600",
              marginBottom: 14,
            }}
          >
            Current Stats
          </Text>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-around",
              flexWrap: "wrap",
            }}
          >
            <Stat label="Tap Power" value={`$${tapPower.toFixed(1)}`} />
            <Stat label="Auto Tapper" value={`${autoTapRate.toFixed(1)} taps/s`} />
            <Stat label="Multiplier" value={`x${tapMultiplier.toFixed(1)}`} />
            <Stat
              label="Crit Chance"
              value={`${(criticalChance * 100).toFixed(1)}%`}
            />
          </View>
        </LinearGradient>

        {/* Upgrade List */}
        <ScrollView
          contentContainerStyle={{
            paddingBottom: insets.bottom + 100,
            paddingHorizontal: 20,
          }}
        >
          {Object.entries(upgrades).map(([type, data]) => (
            <UpgradeCard
              key={type}
              type={type}
              upgrade={data}
              balance={balance}
              onPurchase={purchaseUpgrade}
            />
          ))}
        </ScrollView>
      </View>
    </GameBackground>
  );
}

// --- STAT DISPLAY ---
function Stat({ label, value }) {
  return (
    <View style={{ alignItems: "center", marginVertical: 8, minWidth: "42%" }}>
      <Text style={{ color: "#ccc", fontSize: 12 }}>{label}</Text>
      <Text style={{ color: "#fff", fontWeight: "700", fontSize: 18 }}>
        {value}
      </Text>
    </View>
  );
}
