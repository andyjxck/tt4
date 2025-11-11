import React from "react";
import { View, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

const { width: w, height: h } = Dimensions.get("window");

export default function GameBackground({ children }) {
  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a" }}>
      {/* Background sky gradient */}
      <LinearGradient
        colors={["#0f172a", "#1e293b", "#1e3a8a"]}
        start={{ x: 0.5, y: 0 }}
        end={{ x: 0.5, y: 1 }}
        style={{
          position: "absolute",
          width: w,
          height: h,
        }}
      />

      {/* Sun - dark pastel peach */}
      <View
        style={{
          position: "absolute",
          top: h * 0.1,
          left: w * 0.3,
          width: 100,
          height: 100,
          borderRadius: 50,
          backgroundColor: "#fcd34d", // muted golden-peach
          opacity: 0.1,
        }}
      />

      {/* Cloud-like fog blobs */}
      <View
        style={{
          position: "absolute",
          top: h * 0.25,
          left: -w * 0.15,
          width: w * 0.6,
          height: 120,
          borderRadius: 60,
          backgroundColor: "rgba(255, 255, 255, 0.04)",
        }}
      />
      <View
        style={{
          position: "absolute",
          top: h * 0.4,
          right: -w * 0.2,
          width: w * 0.7,
          height: 140,
          borderRadius: 70,
          backgroundColor: "rgba(255, 255, 255, 0.03)",
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: h * 0.1,
          left: w * 0.1,
          width: w * 0.6,
          height: 100,
          borderRadius: 50,
          backgroundColor: "rgba(255, 255, 255, 0.035)",
        }}
      />

      {/* Children layer */}
      <View style={{ flex: 1 }}>{children}</View>
    </View>
  );
}
