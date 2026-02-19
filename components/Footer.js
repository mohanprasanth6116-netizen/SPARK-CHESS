import React from "react";
import { View, Text, StyleSheet, Platform, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function Footer({ onProfilePress, onSettingsPress, onDeveloperPress, style }) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.row}>
        <TouchableOpacity style={styles.item} onPress={onProfilePress} activeOpacity={0.85}>
          <Ionicons name="person-outline" size={18} color="#dff4fb" />
          <Text style={styles.label}>Profile</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.item} onPress={onSettingsPress} activeOpacity={0.85}>
          <Ionicons name="settings-outline" size={18} color="#dff4fb" />
          <Text style={styles.label}>Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.item} onPress={onDeveloperPress} activeOpacity={0.85}>
          <Ionicons name="code-slash-outline" size={18} color="#dff4fb" />
          <Text style={styles.label}>Developer</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.text}>SPARK - Build your momentum</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    backgroundColor: "#000000",
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 10,
  },
  item: {
    flex: 1,
    height: 48,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.14)",
    backgroundColor: "rgba(255, 255, 255, 0.06)",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  label: {
    color: "#e7f2f7",
    fontSize: 11,
    letterSpacing: 0.6,
    fontFamily: Platform.select({
      ios: "AvenirNext-DemiBold",
      android: "sans-serif-medium",
    }),
  },
  text: {
    marginTop: 12,
    color: "#8eb0c0",
    fontSize: 12,
    letterSpacing: 1,
    textAlign: "center",
    fontFamily: Platform.select({
      ios: "AvenirNext-Regular",
      android: "sans-serif",
    }),
  },
});
