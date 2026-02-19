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
import { registerWithEmail } from "../backend/firebase";

const getSignupErrorMessage = (error) => {
  switch (error?.code) {
    case "auth/email-already-in-use":
      return "This email is already in use.";
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/weak-password":
      return "Password must be at least 6 characters.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";
    default:
      return "Sign up failed. Please try again.";
  }
};

export default function SignupScreen() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const windowHeight = Dimensions.get("window").height;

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
          contentContainerStyle={[styles.scrollContent, { minHeight: windowHeight }]}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.card}>
            <TouchableOpacity
              style={styles.backRow}
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
              activeOpacity={0.85}
            >
              <Ionicons name="chevron-back" size={18} color="#ffd9a8" />
              <Text style={styles.backText}>Back to login</Text>
            </TouchableOpacity>

            <Text style={styles.title}>Create account</Text>
            <Text style={styles.subtitle}>Join SPARK Chess and start playing.</Text>

            <Text style={styles.label}>Full name</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="person-outline" size={18} color="#f0dec6" />
              <TextInput
                placeholder="Your name"
                placeholderTextColor="#ab9e8d"
                style={styles.input}
                value={name}
                onChangeText={setName}
                textContentType="name"
              />
            </View>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={18} color="#f0dec6" />
              <TextInput
                placeholder="you@example.com"
                placeholderTextColor="#ab9e8d"
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                textContentType="emailAddress"
              />
            </View>

            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="lock-closed-outline" size={18} color="#f0dec6" />
              <TextInput
                placeholder="Create a password"
                placeholderTextColor="#ab9e8d"
                secureTextEntry={!showPassword}
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                textContentType="newPassword"
              />
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                style={styles.eyeButton}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color="#f0dec6"
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.label}>Confirm password</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="shield-checkmark-outline" size={18} color="#f0dec6" />
              <TextInput
                placeholder="Repeat your password"
                placeholderTextColor="#ab9e8d"
                secureTextEntry={!showConfirm}
                style={styles.input}
                value={confirm}
                onChangeText={setConfirm}
                textContentType="password"
              />
              <TouchableOpacity
                onPress={() => setShowConfirm((prev) => !prev)}
                style={styles.eyeButton}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={showConfirm ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color="#f0dec6"
                />
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.buttonWrap}
              onPress={async () => {
                if (!email || !password) {
                  setError("Please enter email and password.");
                  return;
                }
                if (password !== confirm) {
                  setError("Passwords do not match.");
                  return;
                }
                setLoading(true);
                setError("");
                try {
                  await registerWithEmail(email.trim(), password);
                  router.push("/home");
                } catch (e) {
                  setError(getSignupErrorMessage(e));
                } finally {
                  setLoading(false);
                }
              }}
            >
              <LinearGradient colors={["#ffb347", "#ff8c2a"]} style={styles.signupButton}>
                <Text style={styles.signupText}>{loading ? "Creating..." : "Create Account"}</Text>
              </LinearGradient>
            </TouchableOpacity>

            <View style={styles.signupRow}>
              <Text style={styles.helperText}>
                Already have an account?{" "}
                <Text style={styles.linkTextStrong} onPress={() => router.push("/")}>
                  Sign in
                </Text>
              </Text>
            </View>
            {!!error && <Text style={styles.errorText}>{error}</Text>}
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
    paddingVertical: 34,
  },
  glowA: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: "rgba(255, 179, 71, 0.16)",
    top: -40,
    right: -50,
  },
  glowB: {
    position: "absolute",
    width: 320,
    height: 320,
    borderRadius: 160,
    backgroundColor: "rgba(255, 179, 71, 0.12)",
    bottom: -100,
    left: -70,
  },
  card: {
    width: "88%",
    borderRadius: 24,
    padding: 22,
    backgroundColor: "rgba(30, 24, 15, 0.9)",
    borderWidth: 1,
    borderColor: "rgba(255, 201, 130, 0.25)",
    shadowColor: "#000",
    shadowOpacity: 0.35,
    shadowRadius: 16,
    shadowOffset: { width: 0, height: 10 },
    elevation: 12,
  },
  backRow: { flexDirection: "row", alignItems: "center", marginBottom: 12 },
  backText: {
    color: "#ffd9a8",
    fontSize: 12,
    marginLeft: 6,
    fontFamily: Platform.select({ ios: "AvenirNext-DemiBold", android: "sans-serif-medium" }),
  },
  title: {
    color: "#fff7eb",
    fontSize: 30,
    marginBottom: 6,
    fontFamily: Platform.select({ ios: "AvenirNext-Bold", android: "sans-serif-black" }),
  },
  subtitle: {
    color: "#dac8b1",
    fontSize: 13,
    marginBottom: 18,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
  label: {
    color: "#f0dec6",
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
    borderColor: "rgba(255, 201, 130, 0.22)",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 52,
    marginBottom: 14,
  },
  input: {
    flex: 1,
    marginLeft: 10,
    fontSize: 14,
    color: "#ffffff",
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
  eyeButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
  },
  buttonWrap: { borderRadius: 14, overflow: "hidden", marginTop: 6 },
  signupButton: { height: 52, justifyContent: "center", alignItems: "center" },
  signupText: {
    color: "#291600",
    fontSize: 15,
    letterSpacing: 1,
    fontFamily: Platform.select({ ios: "AvenirNext-DemiBold", android: "sans-serif-bold" }),
  },
  signupRow: { marginTop: 16, alignItems: "center" },
  helperText: {
    color: "#c5b39a",
    fontSize: 12,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
  linkTextStrong: {
    color: "#ffbe69",
    fontFamily: Platform.select({ ios: "AvenirNext-Bold", android: "sans-serif-bold" }),
  },
  errorText: {
    marginTop: 12,
    textAlign: "center",
    color: "#ffc891",
    fontSize: 12,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
});
