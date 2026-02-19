import React from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export default function JoinRoomCard({
  active,
  onPress,
  displayName,
  setDisplayName,
  joinCode,
  setJoinCode,
  onJoin,
  loading,
  disabled,
}) {
  return (
    <View>
      <TouchableOpacity
        style={[styles.card, styles.cardJoin, active && styles.cardActive]}
        onPress={onPress}
        activeOpacity={0.9}
        disabled={disabled}
      >
        <View style={styles.cardTop}>
          <View style={styles.iconWrap}>
            <Ionicons name="log-in-outline" size={16} color="#cfe6ff" />
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>Guest</Text>
          </View>
        </View>
        <Text style={styles.title}>Join Room</Text>
        <Text style={styles.body}>Enter a code and jump in.</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.hint}>Fast entry</Text>
          <Text style={styles.arrow}>→</Text>
        </View>
      </TouchableOpacity>

      {active && (
        <View style={styles.formBlock}>
          <Text style={styles.label}>Display Name</Text>
          <TextInput
            value={displayName}
            onChangeText={setDisplayName}
            placeholder="Your name"
            placeholderTextColor="#9ca7b2"
            style={styles.input}
            editable={!disabled}
          />

          <Text style={styles.label}>Join With Code</Text>
          <TextInput
            value={joinCode}
            onChangeText={setJoinCode}
            placeholder="ROOM CODE"
            placeholderTextColor="#9ca7b2"
            autoCapitalize="characters"
            style={styles.input}
            editable={!disabled}
          />
          <TouchableOpacity
            style={[styles.primaryBtn, styles.secondaryBtn]}
            onPress={onJoin}
            activeOpacity={0.9}
            disabled={loading || disabled}
          >
            <Text style={styles.primaryBtnText}>
              {loading ? "Joining..." : "Join Room"}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
  },
  cardJoin: {
    backgroundColor: "rgba(12, 22, 34, 0.82)",
    borderColor: "rgba(120, 196, 255, 0.6)",
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 14,
    shadowOffset: { width: 0, height: 10 },
    elevation: 8,
  },
  cardActive: {
    borderColor: "rgba(255,255,255,0.8)",
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconWrap: {
    width: 28,
    height: 28,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(120, 196, 255, 0.18)",
    borderWidth: 1,
    borderColor: "rgba(120, 196, 255, 0.4)",
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(120, 196, 255, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(120, 196, 255, 0.5)",
  },
  tagText: { color: "#cfe6ff", fontSize: 11, fontWeight: "700" },
  title: { marginTop: 10, color: "#f5f9ff", fontSize: 17, fontWeight: "700" },
  body: { marginTop: 4, color: "#a7bac9", fontSize: 12, lineHeight: 18 },
  cardFooter: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  hint: { color: "#9ec0cf", fontSize: 12 },
  arrow: { color: "#ffb0ab", fontSize: 16, fontWeight: "700" },
  formBlock: { marginTop: 12 },
  label: { marginTop: 8, color: "#dbeff8", fontSize: 12, fontWeight: "600" },
  input: {
    marginTop: 6,
    height: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    paddingHorizontal: 12,
    color: "#fff",
  },
  primaryBtn: {
    marginTop: 16,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ff3b30",
  },
  secondaryBtn: { backgroundColor: "rgba(255,59,48,0.2)" },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
});
