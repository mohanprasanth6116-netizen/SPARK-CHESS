import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
  ScrollView,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { sendResetEmail } from "../backend/firebase";

const getResetErrorMessage = (error) => {
  switch (error?.code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/user-not-found":
      return "No account found for that email.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";
    default:
      return "Unable to send reset email. Please try again.";
  }
};

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const windowHeight = Dimensions.get("window").height;

  const handleReset = async () => {
    if (!email.trim()) {
      setError("Please enter your email.");
      setSuccess("");
      return;
    }
    setLoading(true);
    setError("");
    setSuccess("");
    try {
      await sendResetEmail(email.trim());
      setSuccess("Password reset email sent. Check your inbox.");
    } catch (e) {
      setError(getResetErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <LinearGradient colors={["#080808", "#111111", "#1a1a1a"]} style={styles.container}>
      <StatusBar barStyle="light-content" />
      <View style={styles.glowA} />
      <View style={styles.glowB} />

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={Platform.OS === "ios" ? 40 : 0}
        style={styles.kav}
      >
        <ScrollView
          contentContainerStyle={[styles.scrollContent, { minHeight: windowHeight, paddingBottom: 140 }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <View style={styles.brandRow}>
              <TouchableOpacity
                style={styles.backBtn}
                onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              >
                <Ionicons name="arrow-back" size={18} color="#d6e6ee" />
              </TouchableOpacity>
              <Text style={styles.brandText}>SPARK Chess</Text>
            </View>

            <Text style={styles.title}>Reset Password</Text>
            <Text style={styles.subtitle}>
              Enter your email to receive a reset link.
            </Text>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={18} color="#d6e6ee" />
              <TextInput
                placeholder="you@example.com"
                placeholderTextColor="#8ea4af"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                textContentType="emailAddress"
              />
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.buttonWrap}
              onPress={handleReset}
              disabled={loading}
            >
              <LinearGradient colors={["#ff4d4d", "#cc2323"]} style={styles.resetButton}>
                <Text style={styles.resetText}>
                  {loading ? "Sending..." : "Send Reset Email"}
                </Text>
              </LinearGradient>
            </TouchableOpacity>

            {!!error && <Text style={styles.errorText}>{error}</Text>}
            {!!success && <Text style={styles.successText}>{success}</Text>}

            <TouchableOpacity
              style={styles.secondaryLink}
              onPress={() => router.replace("/")}
              activeOpacity={0.8}
            >
              <Text style={styles.secondaryText}>Back to Login</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  kav: { width: "100%", flex: 1 },
  scrollContent: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 40,
  },
  glowA: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(255, 77, 77, 0.16)",
    top: -40,
    right: -50,
  },
  glowB: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(255, 77, 77, 0.12)",
    bottom: -100,
    left: -70,
  },
  card: {
    width: "88%",
    borderRadius: 24,
    padding: 22,
    backgroundColor: "rgba(18, 25, 32, 0.88)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
  },
  brandText: {
    color: "#f3f6f8",
    letterSpacing: 2,
    fontSize: 12,
    fontFamily: Platform.select({ ios: "AvenirNext-DemiBold", android: "sans-serif-medium" }),
  },
  title: {
    color: "#ffffff",
    fontSize: 28,
    marginBottom: 6,
    fontFamily: Platform.select({ ios: "AvenirNext-Bold", android: "sans-serif-black" }),
  },
  subtitle: {
    color: "#b8c7cf",
    fontSize: 13,
    marginBottom: 18,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
  label: {
    color: "#cddce5",
    fontSize: 12,
    letterSpacing: 1,
    marginBottom: 6,
    fontFamily: Platform.select({ ios: "AvenirNext-DemiBold", android: "sans-serif-medium" }),
  },
  inputContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.16)",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 52,
    marginBottom: 12,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: "#ffffff",
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
  buttonWrap: { borderRadius: 14, overflow: "hidden", marginTop: 6 },
  resetButton: { height: 52, justifyContent: "center", alignItems: "center" },
  resetText: {
    color: "#ffffff",
    fontSize: 14,
    letterSpacing: 1,
    fontFamily: Platform.select({ ios: "AvenirNext-DemiBold", android: "sans-serif-bold" }),
  },
  errorText: {
    marginTop: 12,
    textAlign: "center",
    color: "#ff9f9f",
    fontSize: 12,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
  successText: {
    marginTop: 12,
    textAlign: "center",
    color: "#9ff5c8",
    fontSize: 12,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
  secondaryLink: {
    marginTop: 16,
    alignItems: "center",
  },
  secondaryText: {
    color: "#b8c7cf",
    fontSize: 12,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
});
