import React from "react";
import { View, Text, StyleSheet, StatusBar, Image, Platform, TouchableOpacity, Alert } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import Footer from "../components/Footer";
import { logout } from "../backend/firebase";

export default function SettingsScreen() {
  const handleLogout = async () => {
    try {
      await logout();
      router.replace("/");
    } catch {
      Alert.alert("Logout failed", "Please try again.");
    }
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

        <View style={styles.content}>
          <Text style={styles.pageTitle}>Settings</Text>
          <Text style={styles.pageSubtitle}>Manage your account and preferences.</Text>

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.85}>
            <Ionicons name="log-out-outline" size={18} color="#fff" />
            <Text style={styles.logoutText}>Logout</Text>
          </TouchableOpacity>
        </View>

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
  content: {
    flex: 1,
    padding: 20,
    paddingBottom: 140,
  },
  pageTitle: { color: "#e8f5fb", fontSize: 22, fontWeight: "700" },
  pageSubtitle: { marginTop: 6, color: "#9ec0cf" },
  logoutBtn: {
    marginTop: 20,
    height: 46,
    borderRadius: 12,
    backgroundColor: "#ff3b30",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  logoutText: { color: "#fff", fontWeight: "700" },
});
