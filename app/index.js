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
import { loginWithEmail } from "../backend/firebase";

const getLoginErrorMessage = (error) => {
  switch (error?.code) {
    case "auth/invalid-email":
      return "Please enter a valid email address.";
    case "auth/invalid-credential":
    case "auth/user-not-found":
    case "auth/wrong-password":
      return "Invalid email or password.";
    case "auth/network-request-failed":
      return "Network error. Check your internet connection.";
    default:
      return "Login failed. Please try again.";
  }
};

export default function LoginScreen() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
            <View style={styles.brandRow}>
              <View style={styles.logoCircle}>
                <Text style={styles.logoText}>S</Text>
              </View>
              <Text style={styles.brandText}>SPARK CHESS</Text>
            </View>

            <Text style={styles.title}>Login</Text>
            <Text style={styles.subtitle}>Access your workspace securely.</Text>

            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Ionicons name="mail-outline" size={18} color="#d6e6ee" />
              <TextInput
                placeholder="GMAIL"
                placeholderTextColor="#8ea4af"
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
              <Ionicons name="lock-closed-outline" size={18} color="#d6e6ee" />
              <TextInput
                placeholder="Your password"
                placeholderTextColor="#8ea4af"
                secureTextEntry={!showPassword}
                style={styles.input}
                value={password}
                onChangeText={setPassword}
                textContentType="password"
              />
              <TouchableOpacity
                onPress={() => setShowPassword((prev) => !prev)}
                style={styles.eyeButton}
                activeOpacity={0.7}
              >
                <Ionicons
                  name={showPassword ? "eye-off-outline" : "eye-outline"}
                  size={18}
                  color="#d6e6ee"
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
                setLoading(true);
                setError("");
                try {
                  await loginWithEmail(email.trim(), password);
                  router.replace("/home");
                } catch (e) {
                  setError(getLoginErrorMessage(e));
                } finally {
                  setLoading(false);
                }
              }}
            >
              <LinearGradient colors={["#ff4d4d", "#cc2323"]} style={styles.loginButton}>
                <Text style={styles.loginText}>{loading ? "Signing in..." : "Sign In"}</Text>
              </LinearGradient>
            </TouchableOpacity>

            {!!error && <Text style={styles.errorText}>{error}</Text>}

            <TouchableOpacity
              style={styles.forgotLink}
              onPress={() => router.push("/forgot")}
              activeOpacity={0.8}
            >
              <Text style={styles.forgotText}>Forgot password?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.signupLink}
              onPress={() => router.push("/signup")}
              activeOpacity={0.8}
            >
              <Text style={styles.signupText}>
                New here? <Text style={styles.signupTextStrong}>Create an account</Text>
              </Text>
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
  brandRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  logoCircle: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: "#ff4d4d",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  logoText: {
    color: "#120b0b",
    fontSize: 18,
    fontFamily: Platform.select({ ios: "AvenirNext-Bold", android: "sans-serif-black" }),
  },
  brandText: {
    color: "#f3f6f8",
    letterSpacing: 2,
    fontSize: 13,
    fontFamily: Platform.select({ ios: "AvenirNext-DemiBold", android: "sans-serif-medium" }),
  },
  title: {
    color: "#ffffff",
    fontSize: 30,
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
  loginButton: { height: 52, justifyContent: "center", alignItems: "center" },
  loginText: {
    color: "#ffffff",
    fontSize: 15,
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
  signupLink: {
    marginTop: 16,
    alignItems: "center",
  },
  signupText: {
    color: "#b8c7cf",
    fontSize: 12,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
  signupTextStrong: {
    color: "#ffb0ab",
    fontFamily: Platform.select({ ios: "AvenirNext-DemiBold", android: "sans-serif-medium" }),
  },
  forgotLink: {
    marginTop: 12,
    alignItems: "center",
  },
  forgotText: {
    color: "#9ecad8",
    fontSize: 12,
    fontFamily: Platform.select({ ios: "AvenirNext-Regular", android: "sans-serif" }),
  },
});
