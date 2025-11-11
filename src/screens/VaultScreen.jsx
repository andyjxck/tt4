

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withSequence,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useGameStore } from "../stores/gameStore";
import GameBackground from "../components/GameBackground";

/* ---------------- Deposit Section ---------------- */
function VaultDepositSection() {
  const [depositAmount, setDepositAmount] = useState("");
  const [isAnimating, setIsAnimating] = useState(false);
  const { balance, vaultBalance, depositToVault } = useGameStore();

  const glow = useSharedValue(0);
  const num = parseInt(depositAmount.replace(/,/g, "")) || 0;
  const retain = Math.floor(num * 0.1);
  const MIN_DEPOSIT = 25000;
  const canDeposit = num >= MIN_DEPOSIT && num <= balance;

  const handleDeposit = () => {
    if (!canDeposit || isAnimating) return;
    setIsAnimating(true);
    const ok = depositToVault(num);
    if (ok) {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
      glow.value = withSequence(withTiming(1, { duration: 150 }), withTiming(0, { duration: 700 }));
      setDepositAmount("");
    }
    setTimeout(() => setIsAnimating(false), 1000);
  };

  const setQuick = (p) => {
    const amt = Math.floor(balance * p);
    setDepositAmount(amt.toLocaleString());
  };

  const glowStyle = useAnimatedStyle(() => ({
    shadowColor: "#10b981",
    shadowOpacity: glow.value * 0.8,
    shadowRadius: glow.value * 25,
  }));

  return (
    <Animated.View style={[{ marginBottom: 32 }, glowStyle]}>
      <LinearGradient
        colors={["#1e293b", "#111827"]}
        style={{
          padding: 26,
          borderWidth: 1.5,
          borderColor: "rgba(255,255,255,0.15)",
          borderRadius: 20,
          shadowColor: "#0ea5e9",
          shadowOpacity: 0.4,
          shadowRadius: 20,
        }}
      >
        {/* Header */}
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
          <LinearGradient
            colors={["#0f172a", "#1e3a8a"]}
            style={{
              padding: 10,
              borderRadius: 50,
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.1)",
              marginRight: 16,
            }}
          >
            <Ionicons name="lock-closed" size={30} color="#38bdf8" />
          </LinearGradient>
          <View>
            <Text style={{ fontSize: 26, fontWeight: "800", color: "#fff" }}>
              Secure Vault
            </Text>
            <Text style={{ color: "rgba(255,255,255,0.6)" }}>
              Store & grow your empire safely
            </Text>
          </View>
        </View>

        {/* Input */}
        <Text style={{ color: "#fff", marginBottom: 8, fontWeight: "600" }}>
          Deposit Amount
        </Text>
        <TextInput
          style={{
            backgroundColor: "rgba(255,255,255,0.08)",
            borderColor: "rgba(255,255,255,0.25)",
            borderWidth: 1,
            borderRadius: 10,
            color: "#fff",
            fontSize: 18,
            padding: 14,
            marginBottom: 8,
          }}
          value={depositAmount}
          onChangeText={(t) => {
            const clean = t.replace(/[^0-9]/g, "");
            setDepositAmount(clean ? parseInt(clean).toLocaleString() : "");
          }}
          keyboardType="numeric"
          placeholder="0"
          placeholderTextColor="rgba(255,255,255,0.3)"
        />

        {/* Minimum Notice */}
        <Text style={{ color: "#f87171", fontSize: 13, marginBottom: 12 }}>
          Minimum deposit: ${MIN_DEPOSIT.toLocaleString()}
        </Text>

        {/* Quick Buttons */}
        <View style={{ flexDirection: "row", gap: 8, marginBottom: 14 }}>
          {[0.25, 0.5, 0.75, 1].map((p) => (
            <TouchableOpacity
              key={p}
              onPress={() => setQuick(p)}
              style={{
                flex: 1,
                backgroundColor: "rgba(255,255,255,0.08)",
                borderRadius: 8,
                paddingVertical: 8,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontSize: 12, fontWeight: "600" }}>
                {p === 1 ? "MAX" : `${p * 100}%`}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {num > 0 && (
          <Text
            style={{
              color: "rgba(255,255,255,0.6)",
              textAlign: "center",
              marginBottom: 12,
            }}
          >
            You’ll retain ${retain.toLocaleString()} (10%) on your next run
          </Text>
        )}

        {/* Deposit Button */}
        <TouchableOpacity
          onPress={handleDeposit}
          disabled={!canDeposit || isAnimating}
          style={{
            backgroundColor: canDeposit
              ? "rgba(34,197,94,0.25)"
              : "rgba(107,114,128,0.15)",
            borderColor: canDeposit ? "#22c55e" : "#6b7280",
            borderWidth: 1,
            borderRadius: 12,
            paddingVertical: 14,
            alignItems: "center",
          }}
        >
          <Text
            style={{
              color: canDeposit ? "#22c55e" : "#6b7280",
              fontSize: 18,
              fontWeight: "700",
            }}
          >
            {canDeposit ? "Deposit" : "Invalid"}
          </Text>
        </TouchableOpacity>
      </LinearGradient>
    </Animated.View>
  );
}

/* ---------------- Reset Modal ---------------- */
function ResetModal({ visible, onClose, onConfirm, vaultBonus }) {
  const glow = useSharedValue(0);
  const glowStyle = useAnimatedStyle(() => ({
    shadowColor: "#ef4444",
    shadowOpacity: glow.value,
    shadowRadius: glow.value * 20,
  }));

  const confirm = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    glow.value = withSequence(withTiming(1), withTiming(0, { duration: 600 }));
    setTimeout(() => {
      onConfirm();
      onClose();
    }, 300);
  };

  return (
    <Modal visible={visible} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(0,0,0,0.9)",
          paddingHorizontal: 40,
        }}
      >
        <LinearGradient
          colors={["rgba(239,68,68,0.15)", "rgba(239,68,68,0.05)"]}
          style={{
            padding: 32,
            borderRadius: 20,
            borderWidth: 1,
            borderColor: "rgba(239,68,68,0.3)",
            width: "100%",
          }}
        >
          <View style={{ alignItems: "center", marginBottom: 24 }}>
            <Ionicons name="warning" size={48} color="#ef4444" />
            <Text
              style={{
                color: "#fff",
                fontSize: 26,
                fontWeight: "800",
                textAlign: "center",
                marginTop: 12,
              }}
            >
              Reset Empire?
            </Text>
          </View>
          <Text
            style={{
              color: "rgba(255,255,255,0.7)",
              textAlign: "center",
              marginBottom: 24,
              lineHeight: 22,
            }}
          >
            You’ll lose all progress but keep 10% of your vault as a starting
            bonus next run.
          </Text>
          <View
            style={{
              backgroundColor: "rgba(16,185,129,0.1)",
              padding: 14,
              borderRadius: 10,
              marginBottom: 24,
            }}
          >
            <Text
              style={{
                textAlign: "center",
                color: "#10b981",
                fontWeight: "700",
                fontSize: 18,
              }}
            >
              Bonus: ${vaultBonus.toLocaleString()}
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 10 }}>
            <TouchableOpacity
              onPress={onClose}
              style={{
                flex: 1,
                backgroundColor: "rgba(107,114,128,0.2)",
                borderRadius: 10,
                padding: 14,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#9ca3af", fontWeight: "600" }}>Cancel</Text>
            </TouchableOpacity>
            <Animated.View style={[{ flex: 1 }, glowStyle]}>
              <TouchableOpacity
                onPress={confirm}
                style={{
                  flex: 1,
                  backgroundColor: "rgba(239,68,68,0.25)",
                  borderColor: "#ef4444",
                  borderWidth: 1,
                  borderRadius: 10,
                  padding: 14,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#ef4444", fontWeight: "700" }}>
                  Confirm Reset
                </Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </LinearGradient>
      </View>
    </Modal>
  );
}

/* ---------------- Vault Screen ---------------- */
export default function VaultScreen() {
  const insets = useSafeAreaInsets();
  const { vaultBalance, resetCount, resetGame, saveGame, loadGame } = useGameStore();
  const [visible, setVisible] = useState(false);
  const vaultBonus = Math.floor(vaultBalance * 0.1);

  const glow = useSharedValue(0);
  const glowStyle = useAnimatedStyle(() => ({
    opacity: glow.value,
  }));

  // 🟢 Passive interest every 60s (+1%)
  useEffect(() => {
    const interval = setInterval(() => {
      useGameStore.setState((state) => ({
        vaultBalance: state.vaultBalance * 1.01,
      }));
      saveGame();
      glow.value = withSequence(withTiming(1), withTiming(0, { duration: 2000 }));
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  const handleReset = () => {
    resetGame();
    Alert.alert(
      "Empire Reset Complete",
      `You started fresh with a bonus of $${vaultBonus.toLocaleString()}`,
      [{ text: "Continue", style: "default" }]
    );
  };

  useEffect(() => {
    loadGame();
  }, []);

  return (
    <GameBackground wealth={vaultBalance}>
      <ScrollView
        style={{ flex: 1, paddingTop: insets.top + 100 }}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
      >
        <Animated.View style={[{ marginBottom: 20 }, glowStyle]}>
          <Text
            style={{
              fontSize: 36,
              fontWeight: "800",
              color: "#fff",
              marginBottom: 6,
              textShadowColor: "rgba(255,255,255,0.3)",
              textShadowRadius: 4,
            }}
          >
            The Vault
          </Text>
          <Text style={{ color: "rgba(255,255,255,0.7)" }}>
            Safeguard and grow your fortune
          </Text>
        </Animated.View>

        {/* Vault Summary */}
        <LinearGradient
          colors={["#1f2937", "#0f172a"]}
          style={{
            borderRadius: 20,
            borderWidth: 1.5,
            borderColor: "rgba(255,255,255,0.1)",
            padding: 22,
            marginBottom: 26,
            shadowColor: "#38bdf8",
            shadowOpacity: 0.3,
            shadowRadius: 15,
          }}
        >
          <Text style={{ fontSize: 16, color: "rgba(255,255,255,0.6)", marginBottom: 6 }}>
            Vault Balance
          </Text>
          <Text style={{ fontSize: 34, fontWeight: "800", color: "#fff" }}>
            ${vaultBalance.toLocaleString()}
          </Text>
          <Text style={{ color: "#22d3ee", marginTop: 4, fontWeight: "600" }}>
            +1% interest every minute
          </Text>
          <Text style={{ color: "#9ca3af", fontSize: 12, marginTop: 6 }}>
            Resets: {resetCount} | Next bonus: ${vaultBonus.toLocaleString()}
          </Text>
        </LinearGradient>

        <VaultDepositSection />

        {/* Reset Button */}
        <TouchableOpacity
          onPress={() => setVisible(true)}
          style={{
            backgroundColor: "rgba(239,68,68,0.25)",
            borderColor: "#ef4444",
            borderWidth: 1,
            borderRadius: 14,
            paddingVertical: 16,
            alignItems: "center",
            marginTop: 10,
          }}
        >
          <Text style={{ color: "#ef4444", fontSize: 18, fontWeight: "700" }}>
            Reset Empire
          </Text>
        </TouchableOpacity>

        <ResetModal
          visible={visible}
          onClose={() => setVisible(false)}
          onConfirm={handleReset}
          vaultBonus={vaultBonus}
        />
      </ScrollView>
    </GameBackground>
  );
}
