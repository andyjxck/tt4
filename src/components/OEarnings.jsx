import React from "react";
import { Modal, View, Text, Pressable } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useGameStore } from "../stores/gameStore";

export default function OfflineEarningsModal() {
  const {
    offlineEarnings,
    offlineDuration,
    showOfflineModal,
    clearOfflineEarnings,
  } = useGameStore();

  // Convert seconds to readable hours/minutes
  const hours = Math.floor(offlineDuration / 3600);
  const minutes = Math.floor((offlineDuration % 3600) / 60);

  const timeText =
    hours > 0
      ? `${hours}h ${minutes}m`
      : `${minutes} minute${minutes !== 1 ? "s" : ""}`;

  return (
    <Modal visible={showOfflineModal} transparent animationType="fade">
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "rgba(0,0,0,0.6)",
        }}
      >
        <LinearGradient
          colors={["#1e3a8a", "#2563eb"]}
          style={{
            width: "80%",
            padding: 24,
            borderRadius: 20,
            alignItems: "center",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.2)",
          }}
        >
          <Text
            style={{
              fontSize: 20,
              color: "#fff",
              fontWeight: "700",
              marginBottom: 12,
            }}
          >
            Welcome Back!
          </Text>
          <Text
            style={{
              fontSize: 16,
              color: "#fff",
              marginBottom: 24,
              textAlign: "center",
            }}
          >
            You were away for {timeText} and earned $
            {offlineEarnings.toLocaleString()} while offline.
          </Text>
          <Pressable
            onPress={clearOfflineEarnings}
            style={{
              paddingHorizontal: 24,
              paddingVertical: 10,
              borderRadius: 12,
              backgroundColor: "rgba(255,255,255,0.2)",
            }}
          >
            <Text style={{ color: "#fff", fontWeight: "600" }}>Awesome</Text>
          </Pressable>
        </LinearGradient>
      </View>
    </Modal>
  );
}
