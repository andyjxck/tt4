import React, { useEffect } from "react";
import { View, TouchableOpacity, Dimensions } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import { LinearGradient } from "expo-linear-gradient";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
} from "react-native-reanimated";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGameStore } from "../stores/gameStore";

const { width: screenWidth } = Dimensions.get("window");

const tabs = [
  { id: "tap", icon: "cash", label: "Tap" },
  { id: "upgrades", icon: "settings", label: "Upgrades" },
  { id: "stocks", icon: "trending-up", label: "Stocks" },
  { id: "vault", icon: "shield", label: "Vault" },
  { id: "business", icon: "business", label: "Business" },
];

function TabButton({ tab, index, isActive, isBusinessLocked, onPress, expandAnimation }) {
  const animatedStyle = useAnimatedStyle(() => {
    const delay = index * 0.1;
    const opacity = interpolate(expandAnimation.value, [delay, delay + 0.3], [0, 1], "clamp");
    const translateY = interpolate(expandAnimation.value, [delay, delay + 0.3], [20, 0], "clamp");

    return { opacity, transform: [{ translateY }] };
  });

  return (
    <Animated.View style={animatedStyle}>
      <TouchableOpacity
        onPress={() => !isBusinessLocked && onPress(tab.id)}
        disabled={isBusinessLocked}
        style={{
          width: 50,
          height: 50,
          borderRadius: 25,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: isActive ? "rgba(255, 255, 255, 0.25)" : "transparent",
          borderWidth: isActive ? 1 : 0,
          borderColor: "rgba(255, 255, 255, 0.4)",
          opacity: isBusinessLocked ? 0.4 : 1,
        }}
      >
        <Ionicons
          name={tab.icon}
          size={24}
          color={isActive ? "rgba(255, 255, 255, 1)" : "rgba(255, 255, 255, 0.7)"}
        />
        {isActive && (
          <View
            style={{
              position: "absolute",
              bottom: -2,
              width: 6,
              height: 6,
              borderRadius: 3,
              backgroundColor: "rgba(255, 255, 255, 0.9)",
            }}
          />
        )}
        {isBusinessLocked && (
          <View
            style={{
              position: "absolute",
              top: 2,
              right: 2,
              width: 12,
              height: 12,
              borderRadius: 6,
              backgroundColor: "rgba(239, 68, 68, 0.8)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons name="lock-closed" size={8} color="white" />
          </View>
        )}
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function GameNavigation() {
  const insets = useSafeAreaInsets();
const { currentTab, navigationExpanded, setCurrentTab, toggleNavigation, balance, hasBusinessUnlocked } = useGameStore();

  const expandAnimation = useSharedValue(0);
  const rotationAnimation = useSharedValue(0);

  useEffect(() => {
    if (navigationExpanded) {
      expandAnimation.value = withSpring(1, { damping: 20, stiffness: 300 });
      rotationAnimation.value = withTiming(180, { duration: 300 });

      const timeout = setTimeout(() => {
        expandAnimation.value = withSpring(0);
        rotationAnimation.value = withTiming(0, { duration: 300 });
        setTimeout(() => {
          const state = useGameStore.getState();
          if (state.navigationExpanded) state.toggleNavigation();
        }, 100);
      }, 5000);

      return () => clearTimeout(timeout);
    } else {
      expandAnimation.value = withSpring(0);
      rotationAnimation.value = withTiming(0, { duration: 300 });
    }
  }, [navigationExpanded]);

  const handleNavToggle = () => {
    try {
      Haptics.lightAsync();
    } catch {}
    toggleNavigation();
  };

  const handleTabPress = (tabId) => {
    try {
      Haptics.selectionAsync();
    } catch {}
    setCurrentTab(tabId);
  };

  const circularButtonStyle = useAnimatedStyle(() => {
    const opacity = interpolate(expandAnimation.value, [0, 1], [1, 0]);
    return { opacity, transform: [{ rotate: `${rotationAnimation.value}deg` }] };
  });

  const pillStyle = useAnimatedStyle(() => {
    const width = interpolate(expandAnimation.value, [0, 1], [60, screenWidth * 0.9]);
    const opacity = interpolate(expandAnimation.value, [0, 0.5, 1], [0, 0.5, 1]);
    return { width, opacity };
  });

  return (
    <View
      style={{
        position: "absolute",
        top: insets.top + 20,
        left: 0,
        right: 0,
        alignItems: "center",
        zIndex: 1000,
        pointerEvents: "box-none",
      }}
    >
      <Animated.View style={[circularButtonStyle, { zIndex: 1001 }]}>
        <TouchableOpacity
          onPress={handleNavToggle}
          activeOpacity={0.7}
          style={{
            width: 60,
            height: 60,
            borderRadius: 30,
            overflow: "hidden",
            elevation: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
          }}
        >
          <LinearGradient
            colors={["rgba(255, 255, 255, 0.2)", "rgba(255, 255, 255, 0.1)"]}
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              borderWidth: 1,
              borderColor: "rgba(255, 255, 255, 0.3)",
            }}
          >
            <Ionicons name="apps" size={24} color="rgba(255, 255, 255, 0.9)" />
          </LinearGradient>
        </TouchableOpacity>
      </Animated.View>

      <Animated.View
        style={[
          pillStyle,
          {
            position: "absolute",
            height: 70,
            borderRadius: 35,
            overflow: "hidden",
            elevation: 15,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 6 },
            shadowOpacity: 0.4,
            shadowRadius: 12,
            zIndex: 1002,
          },
        ]}
      >
        <LinearGradient
          colors={["rgba(255, 255, 255, 0.15)", "rgba(255, 255, 255, 0.05)"]}
          style={{
            flex: 1,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-around",
            paddingHorizontal: 20,
            borderWidth: 1,
            borderColor: "rgba(255, 255, 255, 0.2)",
          }}
        >
          {tabs.map((tab, index) => {
            const isActive = currentTab === tab.id;
const isBusinessLocked =
  tab.id === "business" && !hasBusinessUnlocked && balance < 10;

            return (
              <TabButton
                key={tab.id}
                tab={tab}
                index={index}
                isActive={isActive}
                isBusinessLocked={isBusinessLocked}
                onPress={handleTabPress}
                expandAnimation={expandAnimation}
              />
            );
          })}
        </LinearGradient>
      </Animated.View>

      {navigationExpanded && (
        <TouchableOpacity
          onPress={handleNavToggle}
          style={{
            position: "absolute",
            top: 100,
            left: -screenWidth / 2,
            width: screenWidth,
            height: 200,
            zIndex: -1,
          }}
        />
      )}
    </View>
  );
}
