import React, { useEffect } from "react";
import { View, Dimensions } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  withRepeat,
  interpolateColor,
} from "react-native-reanimated";

const { width: w, height: h } = Dimensions.get("window");

export default function GameBackground({ children, wealth = 0, flash = false }) {
  const hue = useSharedValue(0);
  const wealthVal = useSharedValue(wealth);
  const flashOpacity = useSharedValue(0);

  // continuous slow hue motion
  useEffect(() => {
    hue.value = withRepeat(withTiming(1, { duration: 25000 }), -1, false);
  }, []);

  // smooth wealth tone
  useEffect(() => {
    wealthVal.value = withTiming(wealth, { duration: 1000 });
  }, [wealth]);

  // flash for criticals
  useEffect(() => {
    if (flash) flashOpacity.value = withTiming(0.5, { duration: 60 }, () =>
      (flashOpacity.value = withTiming(0, { duration: 400 }))
    );
  }, [flash]);

  const bgStyle = useAnimatedStyle(() => {
    const base = interpolateColor(
      wealthVal.value,
      [0, 100000, 1000000, 5000000, 20000000],
      ["#020617", "#1e3a8a", "#0f766e", "#16a34a", "#facc15"]
    );
    const pulse = 0.6 + Math.sin(hue.value * Math.PI * 2) * 0.4;
    return { backgroundColor: base, opacity: 1 };
  });

  const flashStyle = useAnimatedStyle(() => ({
    opacity: flashOpacity.value,
    backgroundColor: "white",
  }));

  return (
    <Animated.View style={[{ flex: 1, overflow: "hidden" }, bgStyle]}>
      {/* main animated gradient */}
      <LinearGradient
        colors={["#0f172a", "#1e3a8a", "#0ea5e9"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          position: "absolute",
          width: "120%",
          height: "120%",
          transform: [{ rotate: "25deg" }],
        }}
      />

      {/* ambient glow */}
      <View
        style={{
          position: "absolute",
          top: h * 0.2,
          left: -w * 0.2,
          width: w * 0.8,
          height: w * 0.8,
          borderRadius: w * 0.4,
          backgroundColor: "rgba(59,130,246,0.15)",
        }}
      />
      <View
        style={{
          position: "absolute",
          bottom: h * 0.1,
          right: -w * 0.2,
          width: w * 0.8,
          height: w * 0.8,
          borderRadius: w * 0.4,
          backgroundColor: "rgba(34,197,94,0.12)",
        }}
      />

      {/* flash overlay */}
      <Animated.View
        style={[
          {
            position: "absolute",
            width: "100%",
            height: "100%",
          },
          flashStyle,
        ]}
      />

      <View style={{ flex: 1 }}>{children}</View>
    </Animated.View>
  );
}
