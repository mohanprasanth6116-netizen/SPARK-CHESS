import React, { useEffect, useRef } from "react";
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";

const SIDEBAR_WIDTH = Math.min(320, Dimensions.get("window").width * 0.82);

function MenuItem({ icon, label, onPress, danger = false }) {
  return (
    <TouchableOpacity style={styles.menuItem} onPress={onPress} activeOpacity={0.85}>
      <View
        style={[
          styles.menuIconWrap,
          danger ? styles.menuIconWrapDanger : styles.menuIconWrapNormal,
        ]}
      >
        <Ionicons name={icon} size={18} color={danger ? "#ffddd6" : "#dff4fb"} />
      </View>
      <Text style={[styles.menuText, danger && styles.menuTextDanger]}>{label}</Text>
      <Ionicons
        style={styles.menuChevron}
        name="chevron-forward"
        size={16}
        color={danger ? "#ffddd6" : "#9ecad8"}
      />
    </TouchableOpacity>
  );
}

export default function Sidebar({
  visible,
  onClose,
  onProfilePress,
  onSettingsPress,
  onDeveloperPress,
  onLogoutPress,
}) {
  const translateX = useRef(new Animated.Value(-SIDEBAR_WIDTH)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(translateX, {
        toValue: visible ? 0 : -SIDEBAR_WIDTH,
        duration: visible ? 250 : 200,
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: visible ? 1 : 0,
        duration: visible ? 250 : 200,
        useNativeDriver: true,
      }),
    ]).start();
  }, [visible, backdropOpacity, translateX]);

  return (
    <View pointerEvents={visible ? "auto" : "none"} style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.backdrop, { opacity: backdropOpacity }]}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      </Animated.View>

      <Animated.View style={[styles.sidebarWrap, { transform: [{ translateX }] }]}>
        <LinearGradient colors={["#080808", "#111111", "#1a1a1a"]} style={styles.sidebar}>
          <View style={styles.header}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>S</Text>
            </View>
            <View style={styles.headerTextWrap}>
              <Text style={styles.name}>SPARK User</Text>
              <Text style={styles.email}>you@example.com</Text>
            </View>
            <TouchableOpacity onPress={onClose} activeOpacity={0.8}>
              <Ionicons name="close" size={20} color="#f2f2f2" />
            </TouchableOpacity>
          </View>

          <View style={styles.menuWrap}>
            <MenuItem icon="person-outline" label="Profile" onPress={onProfilePress} />
            <MenuItem icon="settings-outline" label="Settings" onPress={onSettingsPress} />
            <MenuItem
              icon="code-slash-outline"
              label="Developer Details"
              onPress={onDeveloperPress}
            />
            <View style={styles.separator} />
            <MenuItem
              icon="log-out-outline"
              label="Logout"
              onPress={onLogoutPress}
              danger
            />
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  sidebarWrap: {
    width: SIDEBAR_WIDTH,
    height: "100%",
  },
  sidebar: {
    flex: 1,
    paddingTop: 18,
    paddingHorizontal: 16,
    borderTopRightRadius: 26,
    borderBottomRightRadius: 26,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    shadowColor: "#000",
    shadowOpacity: 0.38,
    shadowRadius: 18,
    shadowOffset: { width: 8, height: 0 },
    elevation: 18,
  },
  header: {
    flexDirection: "column",
    alignItems: "center",
    paddingBottom: 18,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255, 255, 255, 0.14)",
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#ff3b30",
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    color: "#102638",
    fontSize: 20,
    fontFamily: Platform.select({
      ios: "AvenirNext-Bold",
      android: "sans-serif-black",
    }),
  },
  headerTextWrap: {
    marginTop: 29,
    alignItems: "center",
  },
  name: {
    color: "#f3f3f3",
    fontSize: 16,
    fontFamily: Platform.select({
      ios: "AvenirNext-DemiBold",
      android: "sans-serif-medium",
    }),
  },
  email: {
    color: "#a9a9a9",
    fontSize: 12,
    marginTop: 2,
    fontFamily: Platform.select({
      ios: "AvenirNext-Regular",
      android: "sans-serif",
    }),
  },
  menuWrap: {
    marginTop: 48,
    gap: 10,
    alignItems: "center",
  },
  menuItem: {
    width: "94%",
    height: 52,
    borderRadius: 14,
    paddingHorizontal: 12,
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.12)",
    justifyContent: "center",
  },
  menuIconWrap: {
    position: "absolute",
    left: 12,
    width: 30,
    height: 30,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  menuIconWrapNormal: {
    backgroundColor: "rgba(255, 255, 255, 0.14)",
  },
  menuIconWrapDanger: {
    backgroundColor: "rgba(255, 107, 90, 0.38)",
  },
  menuText: {
    textAlign: "center",
    color: "#f3f3f3",
    fontSize: 14,
    fontFamily: Platform.select({
      ios: "AvenirNext-DemiBold",
      android: "sans-serif-medium",
    }),
  },
  menuTextDanger: {
    color: "#ffddd6",
  },
  menuChevron: {
    position: "absolute",
    right: 12,
  },
  separator: {
    width: "94%",
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.18)",
    marginVertical: 4,
  },
});
