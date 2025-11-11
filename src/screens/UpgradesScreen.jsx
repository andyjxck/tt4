import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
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

const upgradeInfo = {
  tapPower: {
    title: "Tap Power",
    desc: "Increase the amount of money you earn each tap.",
    color: ["#2563eb", "#3b82f6"],
    icon: "hand-left",
    stat: "+$1 per tap",
  },
  autoTapper: {
    title: "Auto Tapper",
    desc: "Generates passive income every second.",
    color: ["#059669", "#10b981"],
    icon: "refresh",
    stat: "+$0.5/s",
  },
  tapMultiplier: {
    title: "Tap Multiplier",
    desc: "Multiplies all tap earnings by a percentage.",
    color: ["#f59e0b", "#eab308"],
    icon: "flash",
    stat: "+0.1x earnings",
  },
  criticalChance: {
    title: "Critical Chance",
    desc: "Increases chance for critical double-value taps.",
    color: ["#8b5cf6", "#a855f7"],
    icon: "star",
    stat: "+1% critical chance",
  },
};

function UpgradeCard({ type, upgrade, balance, onPurchase }) {
  const info = upgradeInfo[type];
  const canAfford = balance >= upgrade.cost;
  const scale = useSharedValue(1);
  const flash = useSharedValue(0);
  const [disabled, setDisabled] = useState(false);

  const handlePress = async () => {
    if (!canAfford || disabled) return;
    setDisabled(true);
    Haptics.selectionAsync();

    // Animate
    scale.value = withSequence(
      withTiming(1.05, { duration: 100 }),
      withSpring(1, { damping: 15, stiffness: 250 })
    );
    flash.value = withSequence(
      withTiming(1, { duration: 120 }),
      withTiming(0, { duration: 400 })
    );

    const success = onPurchase(type);
    if (success) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    }
    setTimeout(() => setDisabled(false), 600);
  };

  const style = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));
  const flashStyle = useAnimatedStyle(() => ({
    opacity: flash.value,
  }));

  return (
    <Animated.View style={[style, { marginBottom: 20 }]}>
      <TouchableOpacity
        activeOpacity={0.85}
        onPress={handlePress}
        disabled={!canAfford || disabled}
        style={{
          overflow: "hidden",
          borderRadius: 18,
        }}
      >
        <LinearGradient
          colors={
            canAfford
              ? info.color
              : ["rgba(255,255,255,0.1)", "rgba(255,255,255,0.05)"]
          }
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            padding: 20,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.2)",
          }}
        >
          {/* flash overlay */}
          <Animated.View
            style={[
              {
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                borderRadius: 18,
                backgroundColor: "rgba(255,255,255,0.25)",
              },
              flashStyle,
            ]}
          />

          {/* top row */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: 12,
            }}
          >
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: "rgba(255,255,255,0.15)",
                alignItems: "center",
                justifyContent: "center",
                marginRight: 15,
              }}
            >
              <Ionicons name={info.icon} size={26} color="#fff" />
            </View>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "700",
                  color: "#fff",
                  marginBottom: 4,
                }}
              >
                {info.title}
              </Text>
              <Text
                style={{
                  color: "rgba(255,255,255,0.7)",
                  fontSize: 13,
                }}
              >
                Level {upgrade.level} — {info.stat}
              </Text>
            </View>
          </View>

          {/* description */}
          <Text
            style={{
              color: "rgba(255,255,255,0.75)",
              marginBottom: 16,
              lineHeight: 18,
            }}
          >
            {info.desc}
          </Text>

          {/* bottom row */}
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
            }}
          >
            <View>
              <Text style={{ color: "rgba(255,255,255,0.5)", fontSize: 12 }}>
                Cost
              </Text>
              <Text
                style={{
                  color: canAfford ? "#fff" : "#f87171",
                  fontWeight: "700",
                  fontSize: 20,
                }}
              >
                ${upgrade.cost.toLocaleString()}
              </Text>
            </View>

            <LinearGradient
              colors={
                canAfford
                  ? ["rgba(255,255,255,0.2)", "rgba(255,255,255,0.1)"]
                  : ["rgba(255,255,255,0.05)", "rgba(255,255,255,0.02)"]
              }
              style={{
                paddingHorizontal: 20,
                paddingVertical: 10,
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

  const handlePurchase = (type) => purchaseUpgrade(type);

  return (
    <GameBackground wealth={balance}>
      <View style={{ flex: 1, paddingTop: insets.top + 80 }}>
        {/* header */}
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <Text
            style={{
              fontSize: 32,
              fontWeight: "800",
              color: "#fff",
              marginBottom: 6,
            }}
          >
            Upgrades
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: "rgba(255,255,255,0.7)",
            }}
          >
            Reinvest your wealth to grow faster.
          </Text>
        </View>

        {/* current stats */}
        <LinearGradient
          colors={["rgba(255,255,255,0.08)", "rgba(255,255,255,0.03)"]}
          style={{
            marginHorizontal: 20,
            marginBottom: 30,
            padding: 20,
            borderRadius: 18,
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.15)",
          }}
        >
          <Text
            style={{
              textAlign: "center",
              fontSize: 18,
              color: "#fff",
              marginBottom: 16,
              fontWeight: "600",
            }}
          >
            Current Stats
          </Text>

          <View
            style={{
              flexDirection: "row",
              flexWrap: "wrap",
              justifyContent: "space-around",
            }}
          >
            <Stat label="Tap Power" value={`$${tapPower}`} color="#3b82f6" />
            <Stat
              label="Auto Income/s"
              value={`$${autoTapRate.toFixed(1)}`}
              color="#10b981"
            />
            <Stat
              label="Multiplier"
              value={`x${tapMultiplier.toFixed(1)}`}
              color="#f59e0b"
            />
            <Stat
              label="Critical Chance"
              value={`${(criticalChance * 100).toFixed(1)}%`}
              color="#8b5cf6"
            />
          </View>
        </LinearGradient>

        {/* list */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 20,
            paddingBottom: insets.bottom + 120,
          }}
          showsVerticalScrollIndicator={false}
        >
          {Object.entries(upgrades).map(([type, upgrade]) => (
            <UpgradeCard
              key={type}
              type={type}
              upgrade={upgrade}
              balance={balance}
              onPurchase={handlePurchase}
            />
          ))}
        </ScrollView>
      </View>
    </GameBackground>
  );
}

function Stat({ label, value, color }) {
  return (
    <View style={{ alignItems: "center", marginBottom: 12, minWidth: "40%" }}>
      <Text style={{ fontSize: 12, color: "rgba(255,255,255,0.6)" }}>
        {label}
      </Text>
      <Text style={{ fontSize: 18, fontWeight: "700", color }}>{value}</Text>
    </View>
  );
}
