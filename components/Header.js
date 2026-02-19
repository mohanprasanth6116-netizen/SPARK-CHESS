import React from "react";
import { View, Text, StyleSheet, StatusBar, Platform, Image } from "react-native";

export default function Header({
  title = "SPARK CHESS",
}) {
  return (
    <View style={styles.wrapper}>

      <StatusBar
        backgroundColor="#000000"
        barStyle="light-content"
      />

      <View style={styles.header}>
        <View style={styles.brandRow}>
          <Image source={require("../assets/logo1.jpg")} style={styles.logo} />
          <Text style={styles.title}>{title}</Text>
        </View>
      </View>

    </View>
  );
}

const styles = StyleSheet.create({

  wrapper: {
    width: "100%",
    backgroundColor: "#000000",
    borderTopWidth: 1,
    borderTopColor: "rgba(255,255,255,0.08)",
    paddingTop:
      Platform.OS === "android"
        ? StatusBar.currentHeight + 6   // LOWER HEADER
        : 50,
  },

  header: {
    height: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 18,
    backgroundColor: "#000000",
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.08)",
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logo: {
    width: 26,
    height: 26,
    resizeMode: "contain",
  },

  title: {
    textAlign: "center",   // PERFECT CENTER
    color: "#ff3b30",
    fontSize: 18,
    fontWeight: "700",
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },

});
