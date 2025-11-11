import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useGameStore } from "../stores/gameStore";

/* 🔹 Expanded Industry List */
const businessIcons = [
  { name: "rocket", label: "Tech" },
  { name: "leaf", label: "Green Energy" },
  { name: "medical", label: "Health" },
  { name: "car", label: "Auto" },
  { name: "restaurant", label: "Food" },
  { name: "home", label: "Real Estate" },
  { name: "cash", label: "Finance" },
  { name: "game-controller", label: "Gaming" },
  { name: "film", label: "Media" },
  { name: "airplane", label: "Travel" },
  { name: "basket", label: "Retail" },
  { name: "planet", label: "Aerospace" },
];

/* 🔹 Expanded Business Decisions */
const businessDecisions = [
  {
    id: "charity",
    title: "Sponsor a Charity Event?",
    description: "Boosts reputation but costs money.",
    options: [
      { text: "Yes", cost: 100000, effect: "reputation", impact: "positive" },
      { text: "No", cost: 0, effect: "none", impact: "neutral" },
    ],
  },
  {
    id: "merger",
    title: "Merge with Competitor?",
    description: "High risk, high reward move.",
    options: [
      { text: "Merge", cost: 0, effect: "volatility", impact: "risky" },
      { text: "Decline", cost: 0, effect: "stability", impact: "safe" },
    ],
  },
  {
    id: "layoffs",
    title: "Lay Off Staff to Cut Costs?",
    description: "Immediate profit but morale drop.",
    options: [
      { text: "Layoff Staff", cost: -150000, effect: "morale", impact: "negative" },
      { text: "Keep Everyone", cost: 0, effect: "loyalty", impact: "positive" },
    ],
  },
  {
    id: "innovation",
    title: "Invest in New Tech R&D?",
    description: "Boosts innovation, expensive upfront.",
    options: [
      { text: "Invest", cost: 300000, effect: "innovation", impact: "positive" },
      { text: "Skip", cost: 0, effect: "missed_opportunity", impact: "neutral" },
    ],
  },
  {
    id: "crisis",
    title: "Handle a PR Crisis?",
    description: "Media backlash requires quick action.",
    options: [
      { text: "Public Apology", cost: 50000, effect: "reputation", impact: "positive" },
      { text: "Ignore", cost: 0, effect: "reputation_loss", impact: "negative" },
    ],
  },
  {
    id: "green",
    title: "Adopt Sustainable Practices?",
    description: "Good for the planet, but costs money.",
    options: [
      { text: "Go Green", cost: 250000, effect: "sustainability", impact: "positive" },
      { text: "Stay Cheap", cost: 0, effect: "environmental_impact", impact: "negative" },
    ],
  },
  {
    id: "expansion",
    title: "Expand Into a New Market?",
    description: "Risky expansion with potential growth.",
    options: [
      { text: "Expand", cost: 400000, effect: "market_share", impact: "risky" },
      { text: "Hold Off", cost: 0, effect: "stability", impact: "safe" },
    ],
  },
  {
    id: "ai",
    title: "Replace Workers with AI?",
    description: "Massive profit but poor public image.",
    options: [
      { text: "Automate", cost: -200000, effect: "efficiency", impact: "negative" },
      { text: "Keep Staff", cost: 0, effect: "morale", impact: "positive" },
    ],
  },
];

/* 🔹 Create Business Modal */
function CreateBusinessModal({ visible, onClose, onCreateBusiness, balance }) {
  const [businessName, setBusinessName] = useState("");
  const [selectedIcon, setSelectedIcon] = useState(businessIcons[0]);
  const canCreate = businessName.length >= 3 && balance >= 10;

  const handleCreate = () => {
    if (canCreate) {
      onCreateBusiness(businessName.trim(), selectedIcon.name);
      setBusinessName("");
      setSelectedIcon(businessIcons[0]);
      onClose();
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  };

  return (
    <Modal visible={visible} transparent animationType="slide">
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "flex-end" }}>
        <LinearGradient colors={["rgba(255,255,255,0.15)", "rgba(255,255,255,0.05)"]} style={{ padding: 24, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 20 }}>
            <Text style={{ fontSize: 22, fontWeight: "700", color: "#fff" }}>Create Your Business</Text>
            <TouchableOpacity onPress={onClose}>
              <Ionicons name="close" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
          <TextInput
            value={businessName}
            onChangeText={setBusinessName}
            placeholder="Enter Company Name"
            placeholderTextColor="rgba(255,255,255,0.5)"
            style={{
              backgroundColor: "rgba(255,255,255,0.1)",
              color: "#fff",
              padding: 12,
              borderRadius: 10,
              marginBottom: 16,
              borderWidth: 1,
              borderColor: "rgba(255,255,255,0.2)",
            }}
          />
          <Text style={{ color: "#fff", marginBottom: 8 }}>Select Industry:</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 20 }}>
            {businessIcons.map((icon) => (
              <TouchableOpacity
                key={icon.name}
                onPress={() => setSelectedIcon(icon)}
                style={{
                  backgroundColor:
                    selectedIcon.name === icon.name ? "rgba(34,211,238,0.3)" : "rgba(255,255,255,0.1)",
                  borderColor:
                    selectedIcon.name === icon.name ? "#22d3ee" : "rgba(255,255,255,0.2)",
                  borderWidth: 1,
                  borderRadius: 12,
                  padding: 12,
                  marginRight: 8,
                  alignItems: "center",
                }}
              >
                <Ionicons
                  name={icon.name}
                  size={26}
                  color={selectedIcon.name === icon.name ? "#22d3ee" : "#ccc"}
                />
                <Text
                  style={{
                    color: selectedIcon.name === icon.name ? "#22d3ee" : "#ccc",
                    marginTop: 4,
                    fontSize: 12,
                  }}
                >
                  {icon.label}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
          <TouchableOpacity
            onPress={handleCreate}
            disabled={!canCreate}
            style={{
              backgroundColor: canCreate ? "rgba(34,211,238,0.3)" : "rgba(107,114,128,0.2)",
              borderColor: canCreate ? "#22d3ee" : "#6b7280",
              borderWidth: 1,
              borderRadius: 12,
              paddingVertical: 16,
              alignItems: "center",
            }}
          >
            <Text style={{ fontSize: 18, fontWeight: "600", color: canCreate ? "#22d3ee" : "#6b7280" }}>
              Launch Business ($5,000,000)
            </Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>
    </Modal>
  );
}

/* 🔹 Decision Modal */
function BusinessDecisionModal({ visible, decision, onClose, onDecision, businessName }) {
  if (!decision) return null;
  return (
    <Modal visible={visible} transparent animationType="fade">
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.8)", justifyContent: "center", padding: 30 }}>
        <LinearGradient colors={["rgba(255,255,255,0.15)", "rgba(255,255,255,0.05)"]} style={{ borderRadius: 20, padding: 24 }}>
          <Text style={{ color: "#22d3ee", fontSize: 16, textAlign: "center", marginBottom: 8 }}>{businessName}</Text>
          <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700", marginBottom: 8, textAlign: "center" }}>
            {decision.title}
          </Text>
          <Text style={{ color: "rgba(255,255,255,0.7)", textAlign: "center", marginBottom: 20 }}>
            {decision.description}
          </Text>
          {decision.options.map((opt, i) => (
            <TouchableOpacity
              key={i}
              onPress={() => onDecision(opt)}
              style={{
                backgroundColor:
                  opt.impact === "positive"
                    ? "rgba(16,185,129,0.2)"
                    : opt.impact === "negative"
                    ? "rgba(239,68,68,0.2)"
                    : opt.impact === "risky"
                    ? "rgba(234,179,8,0.2)"
                    : "rgba(255,255,255,0.1)",
                borderColor:
                  opt.impact === "positive"
                    ? "#10b981"
                    : opt.impact === "negative"
                    ? "#ef4444"
                    : opt.impact === "risky"
                    ? "#eab308"
                    : "rgba(255,255,255,0.3)",
                borderWidth: 1,
                borderRadius: 12,
                padding: 14,
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <Text style={{ color: "#fff", fontSize: 16, fontWeight: "600" }}>{opt.text}</Text>
              {opt.cost !== 0 && (
                <Text style={{ color: "rgba(255,255,255,0.7)", fontSize: 12 }}>
                  {opt.cost > 0 ? `Cost: $${opt.cost.toLocaleString()}` : `Profit: $${Math.abs(opt.cost).toLocaleString()}`}
                </Text>
              )}
            </TouchableOpacity>
          ))}
        </LinearGradient>
      </View>
    </Modal>
  );
}

/* 🔹 Main Business Screen */
export default function BusinessScreen() {
  const insets = useSafeAreaInsets();
  const {
    balance,
    hasBusinessUnlocked,
    businessName,
    businessIcon,
    businessEvents,
    businessEquity,
    businessValue,
    businessLostControl,
    createBusiness,
    makeBusinessDecision,
    sellBusinessEquity,
    buyBackEquity,
  } = useGameStore();

  const [createVisible, setCreateVisible] = useState(false);
  const [decisionVisible, setDecisionVisible] = useState(false);
  const [currentDecision, setCurrentDecision] = useState(null);
  const [lastDecisionTime, setLastDecisionTime] = useState(Date.now());

  const showRandomDecision = () => {
    if (!hasBusinessUnlocked) return;
    const decision = businessDecisions[Math.floor(Math.random() * businessDecisions.length)];
    setCurrentDecision(decision);
    setDecisionVisible(true);
  };

  const handleDecision = (option) => {
    makeBusinessDecision({
      decision: currentDecision.title,
      choice: option.text,
      impact: option.impact,
      cost: option.cost,
    });
    setDecisionVisible(false);
    setCurrentDecision(null);
    setLastDecisionTime(Date.now());
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  useEffect(() => {
    if (!hasBusinessUnlocked) return;
    const interval = setInterval(() => {
      if (Date.now() - lastDecisionTime > 30000 && !decisionVisible) showRandomDecision();
    }, 5000);
    return () => clearInterval(interval);
  }, [hasBusinessUnlocked, lastDecisionTime, decisionVisible]);

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 100 }}>
      <View style={{ paddingHorizontal: 20, marginBottom: 30 }}>
        <Text style={{ fontSize: 32, fontWeight: "800", color: "#fff", marginBottom: 6 }}>Business</Text>
        <Text style={{ color: "rgba(255,255,255,0.7)" }}>
          {hasBusinessUnlocked ? "Manage your empire" : "Start your company"}
        </Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 120 }}>
        {!hasBusinessUnlocked ? (
          <TouchableOpacity
            onPress={() => setCreateVisible(true)}
            disabled={balance < 10}
            style={{
              backgroundColor: balance >= 10 ? "rgba(34,211,238,0.2)" : "rgba(107,114,128,0.2)",
              borderColor: balance >= 10 ? "#22d3ee" : "#6b7280",
              borderWidth: 1,
              borderRadius: 16,
              padding: 24,
              alignItems: "center",
            }}
          >
            <Ionicons name="business" size={50} color="#22d3ee" />
            <Text style={{ color: "#fff", fontSize: 22, marginTop: 10 }}>
              {balance >= 10 ? "Launch Business" : "Insufficient Funds"}
            </Text>
          </TouchableOpacity>
        ) : (
          <>
            <LinearGradient colors={["rgba(34,211,238,0.15)", "rgba(34,211,238,0.05)"]} style={{ padding: 20, borderRadius: 16, marginBottom: 24 }}>
              <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
                <Ionicons name={businessIcon} size={30} color="#22d3ee" />
                <Text style={{ color: "#fff", fontSize: 22, fontWeight: "700", marginLeft: 10 }}>{businessName}</Text>
              </View>
              <Text style={{ color: "rgba(255,255,255,0.7)", marginBottom: 10 }}>
                Company Value: ${businessValue.toLocaleString()}
              </Text>
              <Text style={{ color: "#22d3ee", fontWeight: "600", marginBottom: 10 }}>
                Ownership: {businessEquity.toFixed(1)}%
              </Text>
              <Text style={{ color: businessLostControl ? "#ef4444" : "#10b981", fontWeight: "600" }}>
                {businessLostControl ? "❌ Control Lost to Investors" : "✅ You Control the Company"}
              </Text>
            </LinearGradient>

            <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 24 }}>
              <TouchableOpacity
                onPress={() => sellBusinessEquity(10)}
                disabled={businessLostControl}
                style={{
                  flex: 1,
                  marginRight: 8,
                  backgroundColor: businessLostControl ? "rgba(107,114,128,0.2)" : "rgba(239,68,68,0.2)",
                  borderColor: businessLostControl ? "#6b7280" : "#ef4444",
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#ef4444", fontWeight: "600" }}>Sell 10% Equity</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => buyBackEquity(10)}
                style={{
                  flex: 1,
                  marginLeft: 8,
                  backgroundColor: "rgba(16,185,129,0.2)",
                  borderColor: "#10b981",
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#10b981", fontWeight: "600" }}>Buy Back 10%</Text>
              </TouchableOpacity>
            </View>

            {businessEvents.length > 0 && (
              <View style={{ marginBottom: 24 }}>
                <Text style={{ color: "#fff", fontSize: 20, fontWeight: "600", marginBottom: 10 }}>Recent Events</Text>
                {businessEvents.slice(-4).reverse().map((e, i) => (
                  <View key={i} style={{ backgroundColor: "rgba(255,255,255,0.1)", borderRadius: 10, padding: 12, marginBottom: 8 }}>
                    <Text style={{ color: "#fff", fontWeight: "600" }}>{e.decision}</Text>
                    <Text style={{ color: "rgba(255,255,255,0.7)" }}>Choice: {e.choice}</Text>
                  </View>
                ))}
              </View>
            )}

            <TouchableOpacity
              onPress={showRandomDecision}
              style={{
                backgroundColor: "rgba(255,255,255,0.1)",
                borderColor: "rgba(255,255,255,0.3)",
                borderWidth: 1,
                borderRadius: 12,
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              <Text style={{ color: "#fff", fontWeight: "600", fontSize: 16 }}>Make Business Decision</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>

      <CreateBusinessModal
        visible={createVisible}
        onClose={() => setCreateVisible(false)}
        onCreateBusiness={createBusiness}
        balance={balance}
      />

      <BusinessDecisionModal
        visible={decisionVisible}
        decision={currentDecision}
        onClose={() => setDecisionVisible(false)}
        onDecision={handleDecision}
        businessName={businessName}
      />
    </View>
  );
}
