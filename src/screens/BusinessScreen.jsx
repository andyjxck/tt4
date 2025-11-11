import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as Haptics from "expo-haptics";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGameStore } from "../stores/gameStore";

if (Platform.OS === "android" && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function BusinessScreen() {
  const insets = useSafeAreaInsets();
  const {
    balance,
    hasBusinessUnlocked,
    businessName,
    businessIcon,
    businessEquity,
    businessValue,
    businessEvents,
    businessProjects,
    createBusiness,
    sellBusinessEquity,
    buyBackEquity,
    startBusinessProject,
    completeBusinessProjects,
    getBusinessProjectsList,
  } = useGameStore();

  const [name, setName] = useState("");
  const [createVisible, setCreateVisible] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [projectModal, setProjectModal] = useState(false);
  const [availableProjects, setAvailableProjects] = useState([]);

  useEffect(() => {
    const interval = setInterval(() => completeBusinessProjects(), 5000);
    return () => clearInterval(interval);
  }, []);

  // 🔹 Open modal and generate 3 random project options
  const openProjectModal = () => {
    const allProjects = getBusinessProjectsList();
    const shuffled = [...allProjects].sort(() => 0.5 - Math.random());
    setAvailableProjects(shuffled.slice(0, 4)); // show 4 options
    setProjectModal(true);
  };

  const handleCreate = () => {
    if (name.trim().length >= 3 && balance >= 5000000) {
      createBusiness(name.trim(), "briefcase");
      setName("");
      setCreateVisible(false);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    }
  };

  const handleStartProject = (project) => {
    startBusinessProject(project.name, project.durationSec, project.cost, project.potentialReturn);
    setProjectModal(false);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const toggleExpand = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(!expanded);
  };

  return (
    <View style={{ flex: 1, paddingTop: insets.top + 80 }}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 150 }}>
        <Text style={{ color: "#fff", fontSize: 32, fontWeight: "800", marginBottom: 10 }}>
          Business
        </Text>

        {!hasBusinessUnlocked ? (
          <>
            <TouchableOpacity
              onPress={() => setCreateVisible(true)}
              disabled={balance < 5000000}
              style={{
                backgroundColor:
                  balance >= 5000000 ? "rgba(34,211,238,0.2)" : "rgba(107,114,128,0.2)",
                borderColor: balance >= 5000000 ? "#22d3ee" : "#6b7280",
                borderWidth: 1,
                borderRadius: 16,
                padding: 24,
                alignItems: "center",
              }}
            >
              <Ionicons name="business" size={50} color="#22d3ee" />
              <Text style={{ color: "#fff", fontSize: 22, marginTop: 10 }}>
                {balance >= 5000000 ? "Launch Business" : "Need $5,000,000"}
              </Text>
            </TouchableOpacity>

            <Modal visible={createVisible} transparent animationType="slide">
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  backgroundColor: "rgba(0,0,0,0.8)",
                }}
              >
                <View
                  style={{
                    backgroundColor: "rgba(255,255,255,0.1)",
                    margin: 30,
                    padding: 20,
                    borderRadius: 15,
                  }}
                >
                  <Text style={{ color: "#fff", fontSize: 20, marginBottom: 10 }}>
                    Name Your Business
                  </Text>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholder="Enter Name"
                    placeholderTextColor="#aaa"
                    style={{
                      borderColor: "#22d3ee",
                      borderWidth: 1,
                      borderRadius: 10,
                      color: "#fff",
                      padding: 10,
                      marginBottom: 20,
                    }}
                  />
                  <TouchableOpacity
                    onPress={handleCreate}
                    style={{
                      backgroundColor: "#22d3ee",
                      padding: 15,
                      borderRadius: 10,
                      alignItems: "center",
                    }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "700" }}>Launch ($5M)</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>
          </>
        ) : (
          <>
            {/* Company Summary */}
            <TouchableOpacity onPress={toggleExpand} activeOpacity={0.8}>
              <LinearGradient
                colors={["rgba(34,211,238,0.15)", "rgba(34,211,238,0.05)"]}
                style={{
                  padding: 20,
                  borderRadius: 16,
                  marginBottom: 16,
                  borderWidth: 1,
                  borderColor: "rgba(255,255,255,0.1)",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center" }}>
                  <Ionicons name={businessIcon} size={30} color="#22d3ee" />
                  <Text
                    style={{
                      color: "#fff",
                      fontSize: 22,
                      fontWeight: "700",
                      marginLeft: 10,
                    }}
                  >
                    {businessName}
                  </Text>
                </View>
                <Text style={{ color: "#fff", marginTop: 8 }}>
                  Company Value: ${businessValue.toLocaleString()}
                </Text>
                <Text style={{ color: "#22d3ee" }}>
                  Ownership: {businessEquity.toFixed(1)}%
                </Text>
                <Ionicons
                  name={expanded ? "chevron-up" : "chevron-down"}
                  size={22}
                  color="#22d3ee"
                  style={{ position: "absolute", right: 20, top: 20 }}
                />
              </LinearGradient>
            </TouchableOpacity>

            {/* Dropdown expansion */}
            {expanded && (
              <View
                style={{
                  backgroundColor: "rgba(255,255,255,0.05)",
                  borderColor: "rgba(255,255,255,0.2)",
                  borderWidth: 1,
                  borderRadius: 12,
                  padding: 16,
                  marginBottom: 20,
                }}
              >
                <Text style={{ color: "#fff", fontSize: 16, marginBottom: 8 }}>
                  📊 Market Overview
                </Text>
                <Text style={{ color: "#ccc" }}>
                  Estimated Market Cap: $
                  {(businessValue * (businessEquity / 100)).toLocaleString()}
                </Text>
                <Text style={{ color: "#ccc" }}>
                  Investor Interest:{" "}
                  {useGameStore.getState().investorInterest.toFixed(2)}x
                </Text>
                <Text style={{ color: "#ccc" }}>
                  Active Projects: {businessProjects.length}
                </Text>
                <Text style={{ color: "#ccc" }}>
                  Total Events Logged: {businessEvents.length}
                </Text>
              </View>
            )}

            {/* Equity Buttons */}
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                marginBottom: 24,
              }}
            >
              <TouchableOpacity
                onPress={() => sellBusinessEquity(10)}
                style={{
                  flex: 1,
                  marginRight: 8,
                  backgroundColor: "rgba(239,68,68,0.2)",
                  borderColor: "#ef4444",
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingVertical: 16,
                  alignItems: "center",
                }}
              >
                <Text style={{ color: "#ef4444", fontWeight: "600" }}>
                  Sell 10%
                </Text>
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
                <Text style={{ color: "#10b981", fontWeight: "600" }}>
                  Buy Back 10%
                </Text>
              </TouchableOpacity>
            </View>

            {/* Start Project Button */}
            <TouchableOpacity
              onPress={openProjectModal}
              style={{
                backgroundColor: "rgba(234,179,8,0.2)",
                borderColor: "#eab308",
                borderWidth: 1,
                borderRadius: 12,
                paddingVertical: 16,
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <Text style={{ color: "#eab308", fontWeight: "600" }}>
                Start New Project
              </Text>
            </TouchableOpacity>

            {/* Project Selection Modal */}
            <Modal visible={projectModal} transparent animationType="fade">
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                  backgroundColor: "rgba(0,0,0,0.8)",
                  padding: 20,
                }}
              >
                <View
                  style={{
                    backgroundColor: "rgba(255,255,255,0.1)",
                    borderRadius: 16,
                    padding: 20,
                    maxHeight: "80%",
                  }}
                >
                  <Text
                    style={{
                      color: "#fff",
                      fontSize: 20,
                      fontWeight: "700",
                      marginBottom: 12,
                    }}
                  >
                    Choose a Project
                  </Text>

                  <ScrollView>
                    {availableProjects.map((p, i) => (
                      <TouchableOpacity
                        key={i}
                        onPress={() => handleStartProject(p)}
                        style={{
                          backgroundColor: "rgba(255,255,255,0.08)",
                          borderRadius: 10,
                          padding: 12,
                          marginBottom: 10,
                          borderWidth: 1,
                          borderColor: "rgba(255,255,255,0.1)",
                        }}
                      >
                        <Text style={{ color: "#fff", fontWeight: "700" }}>
                          {p.name}
                        </Text>
                        <Text style={{ color: "#ccc" }}>
                          Cost: ${p.cost.toLocaleString()}
                        </Text>
                        <Text style={{ color: "#ccc" }}>
                          Potential Return: ${p.potentialReturn.toLocaleString()}
                        </Text>
                        <Text style={{ color: "#aaa" }}>
                          Duration: {p.durationSec}s
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>

                  <TouchableOpacity
                    onPress={() => setProjectModal(false)}
                    style={{
                      backgroundColor: "rgba(239,68,68,0.3)",
                      borderRadius: 10,
                      padding: 12,
                      alignItems: "center",
                      marginTop: 10,
                    }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "600" }}>Close</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </Modal>

            {/* Active Projects */}
            {businessProjects.length > 0 && (
              <View style={{ marginBottom: 24 }}>
                <Text
                  style={{
                    color: "#fff",
                    fontSize: 20,
                    fontWeight: "600",
                    marginBottom: 10,
                  }}
                >
                  Active Projects
                </Text>
                {businessProjects.map((p, i) => (
                  <View
                    key={i}
                    style={{
                      backgroundColor: "rgba(255,255,255,0.1)",
                      borderRadius: 10,
                      padding: 12,
                      marginBottom: 8,
                    }}
                  >
                    <Text style={{ color: "#fff", fontWeight: "600" }}>{p.name}</Text>
                    <Text style={{ color: "#ccc" }}>
                      Ends in {Math.max(0, Math.floor((p.endTime - Date.now()) / 1000))}s
                    </Text>
                  </View>
                ))}
              </View>
            )}

            {/* Event Log */}
            {businessEvents.length > 0 && (
              <View>
                <Text
                  style={{
                    color: "#fff",
                    fontSize: 20,
                    fontWeight: "600",
                    marginBottom: 10,
                  }}
                >
                  Recent Events
                </Text>
                {businessEvents
                  .slice(-5)
                  .reverse()
                  .map((e, i) => (
                    <View
                      key={i}
                      style={{
                        backgroundColor: "rgba(255,255,255,0.1)",
                        borderRadius: 10,
                        padding: 12,
                        marginBottom: 8,
                      }}
                    >
                      <Text style={{ color: "#fff", fontWeight: "600" }}>
                        {e.decision}
                      </Text>
                      <Text style={{ color: "rgba(255,255,255,0.7)" }}>
                        {e.choice}
                      </Text>
                    </View>
                  ))}
              </View>
            )}
          </>
        )}
      </ScrollView>
    </View>
  );
}
