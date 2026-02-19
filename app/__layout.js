import { Stack } from "expo-router";
import React, { useEffect, useRef, useState } from "react";
import { StatusBar, StyleSheet, Text, View } from "react-native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import NetInfo from "@react-native-community/netinfo";
import * as SplashScreen from "expo-splash-screen";

export default function Layout() {
  const [isOnline, setIsOnline] = useState(true);
  const splashReadyRef = useRef(false);

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOnline(Boolean(state.isConnected));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    let timeoutId;
    const prepare = async () => {
      if (splashReadyRef.current) return;
      splashReadyRef.current = true;
      await SplashScreen.preventAutoHideAsync();
      timeoutId = setTimeout(() => {
        SplashScreen.hideAsync().catch(() => {});
      }, 3000);
    };

    prepare();
    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);


  return (
    <SafeAreaProvider>
      <SafeAreaView style={{ flex: 1 }} edges={["top", "right", "bottom", "left"]}>
        <StatusBar barStyle="light-content" />
        <Stack screenOptions={{ headerShown: false }} />
        {!isOnline && (
          <View style={styles.offlineOverlay} pointerEvents="auto">
            <View style={styles.offlineCard}>
              <Text style={styles.offlineTitle}>You are offline</Text>
              <Text style={styles.offlineBody}>
                Connect to the internet to continue using SPARK Chess.
              </Text>
            </View>
          </View>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  offlineOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "rgba(5, 8, 12, 0.82)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  offlineCard: {
    width: "100%",
    maxWidth: 420,
    borderRadius: 18,
    padding: 20,
    backgroundColor: "rgba(18, 25, 32, 0.95)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.18)",
  },
  offlineTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 6,
  },
  offlineBody: {
    color: "#c7d5dd",
    fontSize: 13,
    lineHeight: 18,
  },
});
