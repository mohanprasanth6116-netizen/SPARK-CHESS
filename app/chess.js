import React, { useState } from "react";
import {
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  Alert,
  StatusBar,
  Image,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import ChessBoard from "../components/ChessBoard";
import Footer from "../components/Footer";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const LEVELS = [
  { label: "Easy", depth: 1 },
  { label: "Medium", depth: 2 },
  { label: "Hard", depth: 3 },
];

export default function ChessScreen() {
  const [playerColor, setPlayerColor] = useState("w");
  const [botDepth, setBotDepth] = useState(2);
  const [timing, setTiming] = useState("10+5");
  const [started, setStarted] = useState(false);

  const handleStart = () => {
    setStarted(true);
  };

  return (
    <LinearGradient colors={["#080808", "#111111", "#1a1a1a"]} style={{ flex: 1 }}>
      <View style={{ flex: 1 }}>
        <View style={styles.headerWrapper}>
          <StatusBar backgroundColor="#000000" barStyle="light-content" />
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.replace("/home")}
              activeOpacity={0.8}
            >
              <Ionicons name="arrow-back" size={20} color="#ffffff" />
            </TouchableOpacity>
            <View style={styles.headerBrand}>
              <Image source={require("../assets/logo1.jpg")} style={styles.headerLogo} />
              <Text style={styles.headerTitle}>SPARK CHESS</Text>
            </View>
            <View style={styles.headerSpacer} />
          </View>
        </View>

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 }}>
          {started ? (
            <>
              <View style={styles.matchInfo}>
                <View>
                  <Text style={styles.matchLabel}>You play as</Text>
                  <Text style={styles.matchValue}>{playerColor === "w" ? "White" : "Black"}</Text>
                </View>
                <View>
                  <Text style={styles.matchLabel}>Bot level</Text>
                  <Text style={styles.matchValue}>
                    {LEVELS.find((lvl) => lvl.depth === botDepth)?.label}
                  </Text>
                </View>
                <View>
                  <Text style={styles.matchLabel}>Time control</Text>
                  <Text style={styles.matchValue}>{timing}</Text>
                </View>
              </View>

              <ChessBoard playerColor={playerColor} botDepth={botDepth} />

              <View style={styles.matchActions}>
                <TouchableOpacity
                  style={[styles.optionBtn, styles.actionBtn, styles.resignBtn]}
                  onPress={() =>
                    Alert.alert("Resign", "You resigned. Bot wins.", [
                      {
                        text: "OK",
                        style: "destructive",
                        onPress: () => setStarted(false),
                      },
                    ])
                  }
                  activeOpacity={0.85}
                >
                  <Text style={styles.optionText}>Resign</Text>
                </TouchableOpacity>
              </View>
            </>
          ) : (
            <View style={styles.formCard}>
              <Text style={styles.formLabel}>Play As</Text>
              <View style={styles.optionRow}>
                {["w", "b"].map((color) => (
                <TouchableOpacity
                  key={color}
                  style={[
                    styles.optionBtn,
                    playerColor === color && styles.optionBtnActive,
                  ]}
                  onPress={() => setPlayerColor(color)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.optionText}>
                    {color === "w" ? "White" : "Black"}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.formLabel, { marginTop: 16 }]}>Bot Level</Text>
            <View style={styles.optionRow}>
              {LEVELS.map((level) => (
                <TouchableOpacity
                  key={level.depth}
                  style={[
                    styles.optionBtn,
                    botDepth === level.depth && styles.optionBtnActive,
                  ]}
                  onPress={() => setBotDepth(level.depth)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.optionText}>{level.label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={[styles.formLabel, { marginTop: 16 }]}>Timings</Text>
            <TextInput
              style={styles.input}
              value={timing}
              onChangeText={setTiming}
              placeholder="Example: 10+5"
              placeholderTextColor="#9ca7b2"
            />

            <TouchableOpacity style={styles.startBtn} onPress={handleStart} activeOpacity={0.9}>
              <Text style={styles.startBtnText}>Create Game</Text>
            </TouchableOpacity>
          </View>
        )}
        </ScrollView>
        <Footer
          style={styles.footer}
          onProfilePress={() => router.push("/profile")}
          onSettingsPress={() => router.push("/settings")}
          onDeveloperPress={() => router.push("/developer")}
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  headerWrapper: {
    width: "100%",
    backgroundColor: "#000000",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    paddingTop: Platform.OS === "android" ? StatusBar.currentHeight + 6 : 50,
  },
  headerBar: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    backgroundColor: "#000000",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
  },
  headerSpacer: {
    width: 36,
    height: 36,
  },
  headerBrand: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  headerLogo: {
    width: 26,
    height: 26,
    resizeMode: "contain",
  },
  headerTitle: {
    textAlign: "center",
    color: "#ff3b30",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  formCard: {
    width: "100%",
    maxWidth: 440,
    alignSelf: "center",
    marginTop: 100,
    borderRadius: 18,
    padding: 18,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
  },
  formLabel: {
    color: "#dbeff8",
    fontSize: 12,
    fontWeight: "600",
  },
  optionRow: {
    flexDirection: "row",
    gap: 8,
    marginTop: 8,
  },
  optionBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.04)",
  },
  optionBtnActive: {
    backgroundColor: "rgba(255,59,48,0.35)",
    borderColor: "rgba(255,127,120,0.8)",
  },
  optionText: {
    color: "#f4f7f9",
    fontSize: 12,
    fontWeight: "600",
  },
  input: {
    marginTop: 8,
    height: 40,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 10,
    color: "#fff",
  },
  startBtn: {
    marginTop: 18,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ff3b30",
  },
  startBtnText: { color: "#fff", fontWeight: "700" },
  matchInfo: {
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
    marginBottom: 12,
  },
  matchLabel: { color: "#9ec0cf", fontSize: 11 },
  matchValue: { color: "#eef8ff", fontWeight: "700", fontSize: 12 },
  matchActions: {
    marginTop: 12,
    flexDirection: "row",
    gap: 10,
  },
  actionBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  resignBtn: {
    backgroundColor: "rgba(255,0,0,0.2)",
    borderColor: "rgba(255,0,0,0.5)",
  },
});
