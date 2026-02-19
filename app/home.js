import React, { useEffect } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import Header from "../components/Header";
import Footer from "../components/Footer";
import { useAudioPlayer } from "expo-audio";
export default function HomeScreen() {
  const backgroundPlayer = useAudioPlayer(require("../assets/back.mp3"));

  useEffect(() => {
    if (!backgroundPlayer) return undefined;
    backgroundPlayer.loop = true;
    backgroundPlayer.volume = 0.6;

    const start = async () => {
      try {
        await backgroundPlayer.play();
      } catch {
        // ignore
      }
    };

    start();
    return () => {
      try {
        backgroundPlayer.pause();
      } catch {
        // ignore
      }
    };
  }, [backgroundPlayer]);

  return (
    <LinearGradient colors={["#000000", "#000000"]} style={styles.container}>
      <View style={styles.glowA} />
      <View style={styles.glowB} />
      <View style={{ flex: 1 }}>
        <Header title="SPARK CHESS" />
        <ScrollView contentContainerStyle={styles.content}>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Play Modes</Text>
          <Text style={styles.sectionSubtitle}>Pick a lane and commit.</Text>
        </View>

        <View style={styles.modeGrid}>
          <TouchableOpacity
            style={[styles.modeCard, styles.modeCardPrimary]}
            onPress={() => router.push("/multiplayer")}
            activeOpacity={0.9}
          >
            <View style={styles.modeTop}>
              <Text style={styles.modeEyebrow}>Live Arena</Text>
              <View style={styles.modeTag}>
                <Text style={styles.modeTagText}>Real-time</Text>
              </View>
            </View>
            <Text style={styles.modeTitle}>Multiplayer</Text>
            <Text style={styles.modeBody}>Create a room and duel a friend move by move.</Text>
            <View style={styles.modeFooter}>
              <Text style={styles.modeHint}>Invite code enabled</Text>
              <Text style={styles.modeArrow}>→</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeCard, styles.modeCardSecondary]}
            onPress={() => router.push("/chess")}
            activeOpacity={0.9}
          >
            <View style={styles.modeTop}>
              <Text style={styles.modeEyebrow}>Training</Text>
              <View style={styles.modeTag}>
                <Text style={styles.modeTagText}>Adaptive</Text>
              </View>
            </View>
            <Text style={styles.modeTitle}>Play a Bot</Text>
            <Text style={styles.modeBody}>Pick a color, set depth, and grind lines.</Text>
            <View style={styles.modeFooter}>
              <Text style={styles.modeHint}>Easy to Hard</Text>
              <Text style={styles.modeArrow}>→</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.modeCard, styles.modeCardTertiary]}
            onPress={() => router.push("/quiz")}
            activeOpacity={0.9}
          >
            <View style={styles.modeTop}>
              <Text style={styles.modeEyebrow}>Rapid Fire</Text>
              <View style={styles.modeTag}>
                <Text style={styles.modeTagText}>10 Qs</Text>
              </View>
            </View>
            <Text style={styles.modeTitle}>Quiz</Text>
            <Text style={styles.modeBody}>Test rules, tactics, openings, endgames.</Text>
            <View style={styles.modeFooter}>
              <Text style={styles.modeHint}>Track your score</Text>
              <Text style={styles.modeArrow}>→</Text>
            </View>
          </TouchableOpacity>
        </View>
        </ScrollView>
      </View>

      <Footer
        style={styles.footer}
        onProfilePress={() => router.push("/profile")}
        onSettingsPress={() => router.push("/settings")}
        onDeveloperPress={() => router.push("/developer")}
      />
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
  container: {
    flex: 1,
  },
  content: {
    paddingVertical: 16,
    paddingHorizontal: 16,
    paddingBottom: 120,
  },
  glowA: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(255, 85, 60, 0.18)",
    top: -80,
    right: -60,
  },
  glowB: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(84, 197, 255, 0.12)",
    bottom: -120,
    left: -70,
  },
  sectionHeader: {
    marginTop: 18,
    marginBottom: 6,
  },
  sectionTitle: { color: "#eef8ff", fontSize: 18, fontWeight: "700" },
  sectionSubtitle: { marginTop: 4, color: "#8ea4b2" },
  modeGrid: {
    marginTop: 10,
    gap: 12,
  },
  modeCard: {
    borderRadius: 18,
    padding: 18,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
  },
  modeCardPrimary: {
    borderColor: "rgba(255, 140, 120, 0.6)",
    backgroundColor: "rgba(28, 18, 16, 0.82)",
  },
  modeCardSecondary: {
    borderColor: "rgba(120, 196, 255, 0.6)",
    backgroundColor: "rgba(12, 22, 34, 0.82)",
  },
  modeCardTertiary: {
    borderColor: "rgba(170, 255, 160, 0.6)",
    backgroundColor: "rgba(14, 26, 18, 0.82)",
  },
  modeTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modeEyebrow: { color: "#9ec0cf", fontSize: 11, letterSpacing: 1 },
  modeTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255, 85, 60, 0.25)",
    borderWidth: 1,
    borderColor: "rgba(255, 140, 120, 0.6)",
  },
  modeTagGhost: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(255,255,255,0.18)",
  },
  modeTagText: { color: "#f5f9ff", fontSize: 11, fontWeight: "700" },
  modeTitle: { marginTop: 10, color: "#f5f9ff", fontSize: 20, fontWeight: "700" },
  modeBody: { marginTop: 6, color: "#a7bac9", lineHeight: 20 },
  modeFooter: {
    marginTop: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modeHint: { color: "#9ec0cf", fontSize: 12 },
  modeArrow: { color: "#ffb0ab", fontSize: 18, fontWeight: "700" },
});
