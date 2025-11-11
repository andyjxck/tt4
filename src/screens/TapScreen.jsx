import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Dimensions,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGameStore } from "../stores/gameStore";
import GameBackground from "../components/GameBackground";

const { width, height } = Dimensions.get("window");

export default function TapScreen() {
  const insets = useSafeAreaInsets();
  const { performTap, balance, tapPower, autoTapRate, totalTaps } =
    useGameStore();

  const [floaters, setFloaters] = useState([]);
  const tapScale = useRef(new Animated.Value(1)).current;
  const autoTapTimer = useRef(null);

  // --- Safe Floater Spawn (prevents animation race conditions)
  const spawnFloater = (value, crit = false) => {
    const id = Date.now() + Math.random(); // unique id
    const x = Math.random() * (width * 0.6) + width * 0.2;
    const y = Math.random() * (height * 0.4) + height * 0.2;

    const opacity = new Animated.Value(1);
    const translateY = new Animated.Value(0);

    const floater = { id, x, y, value, crit, opacity, translateY };
    setFloaters((prev) => [...prev, floater]);

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: -50,
        duration: 800,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(opacity, {
        toValue: 0,
        duration: 900,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        // remove floater safely (no race)
        setFloaters((prev) => prev.filter((f) => f.id !== id));
      }
    });
  };

  // --- Auto Tap Handler (throttled + cleaned)
  useEffect(() => {
    if (autoTapTimer.current) clearInterval(autoTapTimer.current);
    if (autoTapRate > 0) {
      const interval = 1000 / Math.max(1, autoTapRate);
      autoTapTimer.current = setInterval(() => {
          const r = performTap(true); // tell it this is auto
  spawnFloater(r.earning, r.isCritical);
}, interval);
    }
    return () => clearInterval(autoTapTimer.current);
  }, [autoTapRate]);

  // --- Tap animation
  const handleTap = () => {
    const r = performTap();
    Haptics.impactAsync(
      r.isCritical
        ? Haptics.ImpactFeedbackStyle.Heavy
        : Haptics.ImpactFeedbackStyle.Light
    );
    Animated.sequence([
      Animated.timing(tapScale, {
        toValue: 0.9,
        duration: 80,
        useNativeDriver: true,
      }),
      Animated.spring(tapScale, {
        toValue: 1,
        friction: 3,
        tension: 100,
        useNativeDriver: true,
      }),
    ]).start();
    spawnFloater(r.earning, r.isCritical);
  };

  // --- Cleanup floaters if screen unmounts (prevents Hermes crash)
  useEffect(() => {
    return () => {
      if (autoTapTimer.current) clearInterval(autoTapTimer.current);
      setFloaters([]); // stop all animations cleanly
    };
  }, []);

  return (
  <GameBackground wealth={balance}>
    <View
      style={{
        flex: 1,
        justifyContent: "space-between",
        paddingTop: insets.top + 100,
        paddingBottom: insets.bottom + 60,
        alignItems: "center",
      }}
    >
      {/* Stats HUD */}
      <View
        style={{
          backgroundColor: "rgba(17,24,39,0.5)",
          borderRadius: 16,
          paddingVertical: 16,
          paddingHorizontal: 24,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "#22d3ee", fontSize: 18, fontWeight: "600" }}>
          Balance
        </Text>
        <Text
          style={{
            color: "#fff",
            fontSize: 36,
            fontWeight: "800",
            marginTop: 6,
          }}
        >
          ${balance.toLocaleString()}
        </Text>
        <Text
          style={{
            color: "rgba(255,255,255,0.7)",
            fontSize: 14,
            marginTop: 4,
          }}
        >
          Tap Power: {tapPower.toFixed(2)} | Auto: {autoTapRate.toFixed(1)}/s
        </Text>
        <Text
          style={{
            color: "rgba(255,255,255,0.5)",
            fontSize: 12,
            marginTop: 2,
          }}
        >
          Total Taps: {totalTaps.toLocaleString()}
        </Text>
      </View>

      {/* Floating Earnings */}
      {floaters.map((f) => (
        <Animated.View
          key={f.id}
          style={{
            position: "absolute",
            left: f.x,
            top: f.y,
            opacity: f.opacity,
            transform: [{ translateY: f.translateY }],
            pointerEvents: "none",
          }}
        >
          <Text
            style={{
              color: f.crit ? "#facc15" : "#22d3ee",
              fontSize: f.crit ? 24 : 18,
              fontWeight: "800",
              textShadowColor: "rgba(0,0,0,0.6)",
              textShadowOffset: { width: 0, height: 1 },
              textShadowRadius: 3,
            }}
          >
            +${f.value.toFixed(0)}
          </Text>
        </Animated.View>
      ))}

      {/* Tap Button */}
      <Animated.View
        style={{
          transform: [{ scale: tapScale }],
          shadowColor: "#22d3ee",
          shadowOpacity: 0.4,
          shadowRadius: 16,
        }}
      >
        <TouchableOpacity
          onPress={handleTap}
          activeOpacity={0.7}
          style={{
            width: width * 0.5,
            height: width * 0.5,
            borderRadius: width * 0.25,
            overflow: "hidden",
            borderWidth: 1.5,
            borderColor: "rgba(34,211,238,0.6)",
          }}
        >
          <LinearGradient
            colors={["#22d3ee", "#0ea5e9", "#0284c7"]}
            start={{ x: 0.2, y: 0 }}
            end={{ x: 0.8, y: 1 }}
            style={{ flex: 1, justifyContent: "center", alignItems: "center" }}
          >
            <Ionicons name="trending-up" size={72} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      {/* Tagline */}
      <View
        style={{
          backgroundColor: "rgba(17,24,39,0.4)",
          borderRadius: 12,
          paddingHorizontal: 16,
          paddingVertical: 8,
          marginTop: 16,
        }}
      >
        <Text
          style={{
            color: "rgba(255,255,255,0.6)",
            fontSize: 13,
            textAlign: "center",
          }}
        >
          “Each tap grows your wealth. Build, invest, and rise.”
        </Text>
      </View>
    </View>
  </GameBackground>
);
}
