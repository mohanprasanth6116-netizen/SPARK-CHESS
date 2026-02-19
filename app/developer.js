import React from "react";
import { View, Text, StyleSheet, StatusBar, Image, Platform, TouchableOpacity, Alert, ScrollView } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Footer from "../components/Footer";

export default function DeveloperScreen() {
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

        <ScrollView contentContainerStyle={styles.content}>
          <Text style={styles.pageTitle}>About Developer</Text>

          <View style={styles.card}>
            <Text style={styles.label}>Spark Chess</Text>
            <Text style={styles.value}>Version 1.0</Text>

            <Text style={[styles.label, { marginTop: 14 }]}>Developed by</Text>
            <Text style={styles.value}>Mohan Prasanth s</Text>

            <Text style={[styles.label, { marginTop: 14 }]}>Course</Text>
            <Text style={styles.value}>
              Bachelor of Computer Applications (BCA) - Data Science
            </Text>

            <Text style={[styles.label, { marginTop: 14 }]}>Institution</Text>
            <Text style={styles.value}>
              St. Peter's Institute of Higher Education and Research
            </Text>

            <Text style={[styles.label, { marginTop: 14 }]}>Role</Text>
            <Text style={styles.value}>Mobile Application Developer</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>About the Developer</Text>
            <Text style={styles.paragraph}>
              im a passionate mobile app developer and data science student with a strong
              interest in building modern, real-time applications. Spark Chess is designed to
              provide a smooth and competitive multiplayer chess experience with room creation
              and online gameplay features.
            </Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.label}>Contact</Text>
            <Text style={styles.value}>gmail-mohanprasanth0110@gmail.com</Text>
          </View>
        </ScrollView>

        <Footer
          style={styles.footer}
          onProfilePress={() => router.push("/profile")}
          onSettingsPress={() => router.push("/settings")}
          onDeveloperPress={() => Alert.alert("Developer", "You are already here.")}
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
  content: {
    padding: 20,
    paddingBottom: 140,
  },
  pageTitle: {
    color: "#e8f5fb",
    fontSize: 22,
    fontWeight: "700",
    marginBottom: 10,
  },
  card: {
    marginTop: 12,
    borderRadius: 16,
    padding: 16,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
  },
  label: { color: "#9ec0cf", fontSize: 12 },
  value: { marginTop: 6, color: "#eef8ff", fontWeight: "700" },
  paragraph: { marginTop: 8, color: "#c7d5dd", lineHeight: 18 },
});
