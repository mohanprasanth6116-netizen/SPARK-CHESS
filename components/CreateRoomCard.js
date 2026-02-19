import React from "react";
import { View, Text, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

const COLORS = [
  { label: "White", value: "w" },
  { label: "Black", value: "b" },
  { label: "Auto", value: "auto" },
];

export default function CreateRoomCard({
  active,
  onPress,
  displayName,
  setDisplayName,
  colorPref,
  setColorPref,
  timeControl,
  setTimeControl,
  onCreate,
  loading,
  disabled,
}) {
  return (
    <View>
      <TouchableOpacity
        style={[styles.card, styles.cardCreate, active && styles.cardActive]}
        onPress={onPress}
        activeOpacity={0.9}
        disabled={disabled}
      >
        <View style={styles.cardTop}>
          <View style={styles.iconWrap}>
            <Ionicons name="trophy-outline" size={16} color="#ffd7c4" />
          </View>
          <View style={styles.tag}>
            <Text style={styles.tagText}>Host</Text>
          </View>
        </View>
        <Text style={styles.title}>Create Room</Text>
        <Text style={styles.body}>Set your color and invite a friend.</Text>
        <View style={styles.cardFooter}>
          <Text style={styles.hint}>Be the organizer</Text>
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

          <Text style={styles.label}>Play As</Text>
          <View style={styles.row}>
            {COLORS.map((color) => (
              <TouchableOpacity
                key={color.value}
                style={[
                  styles.optionBtn,
                  colorPref === color.value && styles.optionBtnActive,
                ]}
                onPress={() => setColorPref(color.value)}
                activeOpacity={0.85}
                disabled={disabled}
              >
                <Text style={styles.optionText}>{color.label}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={[styles.label, { marginTop: 12 }]}>Time Control</Text>
          <TextInput
            value={timeControl}
            onChangeText={setTimeControl}
            placeholder="Example: 10+5"
            placeholderTextColor="#9ca7b2"
            style={styles.input}
            editable={!disabled}
          />

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={onCreate}
            activeOpacity={0.9}
            disabled={loading || disabled}
          >
            <Text style={styles.primaryBtnText}>
              {loading ? "Creating..." : "Create Room"}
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
  cardCreate: {
    backgroundColor: "rgba(28, 18, 16, 0.82)",
    borderColor: "rgba(255, 140, 120, 0.6)",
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
    backgroundColor: "rgba(255, 140, 120, 0.22)",
    borderWidth: 1,
    borderColor: "rgba(255, 140, 120, 0.4)",
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(255, 140, 120, 0.2)",
    borderWidth: 1,
    borderColor: "rgba(255, 140, 120, 0.5)",
  },
  tagText: { color: "#ffd7c4", fontSize: 11, fontWeight: "700" },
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
  row: { flexDirection: "row", gap: 8, marginTop: 8 },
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
  optionText: { color: "#f4f7f9", fontSize: 12, fontWeight: "600" },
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
  primaryBtnText: { color: "#fff", fontWeight: "700" },
});
