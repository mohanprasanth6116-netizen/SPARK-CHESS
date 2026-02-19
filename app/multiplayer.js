import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  StatusBar,
  Image,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Chess } from "chess.js";
import NetInfo from "@react-native-community/netinfo";
import {
  endAt,
  get,
  onValue,
  orderByChild,
  query,
  ref,
  remove,
  runTransaction,
  update,
} from "firebase/database";
import MultiplayerBoard from "../components/MultiplayerBoard";
import CreateRoomCard from "../components/CreateRoomCard";
import JoinRoomCard from "../components/JoinRoomCard";
import Footer from "../components/Footer";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { auth, db, firebaseTimestamp } from "../backend/firebase";
import { createRoom, normalizeTimeControl } from "../services/multiplayerRoom";

const INITIAL_FEN = new Chess().fen();
const generateCode = () => {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  let code = "";
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
};

const getNetworkErrorMessage = (error) => {
  if (error?.code === "unavailable") {
    return "You appear to be offline. Please check your connection and try again.";
  }
  if (typeof error?.message === "string" && error.message.toLowerCase().includes("offline")) {
    return "You appear to be offline. Please check your connection and try again.";
  }
  return null;
};

export default function MultiplayerScreen() {
  const [mode, setMode] = useState("lobby");
  const [lobbyView, setLobbyView] = useState("create");
  const [gameId, setGameId] = useState("");
  const [gameData, setGameData] = useState(null);
  const [displayName, setDisplayName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [colorPref, setColorPref] = useState("auto");
  const [timeControl, setTimeControl] = useState("10+5");
  const [loading, setLoading] = useState(false);
  const [creatingRoom, setCreatingRoom] = useState(false);
  const [error, setError] = useState("");
  const [myColor, setMyColor] = useState("");
  const [isOnline, setIsOnline] = useState(true);
  const lastResultRef = useRef("");
  const cleanupRanRef = useRef(false);

  const [playerId] = useState(
    () => auth.currentUser?.uid ?? `guest_${Math.random().toString(36).slice(2, 10)}`
  );

  useEffect(() => {
    const unsub = NetInfo.addEventListener((state) => {
      setIsOnline(Boolean(state.isConnected));
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!gameId) return undefined;
    const roomRef = ref(db, `games/${gameId}`);
    const unsub = onValue(roomRef, (snapshot) => {
      if (!snapshot.exists()) {
        setGameData(null);
        setMode("lobby");
        return;
      }
      const data = snapshot.val();
      setGameData(data);
      const nextColor =
        data.white?.id === playerId ? "w" : data.black?.id === playerId ? "b" : "";
      setMyColor(nextColor);
      if (data.status === "waiting") setMode("waiting");
      if (data.status === "active") setMode("playing");
      if (data.status === "ended") setMode("ended");
    });
    return () => unsub();
  }, [gameId, myColor, playerId]);

  useEffect(() => {
    if (!isOnline || cleanupRanRef.current) return;
    if (mode !== "lobby") return;

    const cleanup = async () => {
      cleanupRanRef.current = true;
      const ttlMs = 24 * 60 * 60 * 1000;
      const cutoff = Date.now() - ttlMs;
      const gamesRef = ref(db, "games");
      const q = query(gamesRef, orderByChild("endedAt"), endAt(cutoff));
      const snapshot = await get(q);
      if (!snapshot.exists()) return;

      const deletes = [];
      snapshot.forEach((childSnap) => {
        const data = childSnap.val();
        if (data?.status === "ended" && typeof data?.endedAt === "number") {
          deletes.push(remove(childSnap.ref));
        }
      });
      await Promise.all(deletes);
    };

    cleanup().catch(() => {
      cleanupRanRef.current = false;
    });
  }, [db, isOnline, mode]);

  useEffect(() => {
    if (!gameData || gameData.status !== "ended") return;
    const resultKey = `${gameId}:${gameData.result || ""}:${gameData.winner || ""}`;
    if (lastResultRef.current === resultKey) return;
    lastResultRef.current = resultKey;

    if (gameData.winner === myColor) {
      Alert.alert("Victory", gameData.result || "You won!");
      return;
    }
    if (gameData.winner === "draw") {
      Alert.alert("Draw", gameData.result || "Game drawn.");
      return;
    }
    if (gameData.winner && myColor) {
      Alert.alert("Defeat", gameData.result || "You lost.");
    }
  }, [gameData, gameId, myColor]);

  const statusLabel = useMemo(() => {
    if (!gameData) return "";
    if (gameData.status === "waiting") return "Waiting for opponent...";
    if (gameData.status === "active") return "Match in progress";
    if (gameData.status === "ended") return gameData.result || "Game finished";
    return "";
  }, [gameData]);

  const createGame = async () => {
    if (!isOnline) {
      setError("You appear to be offline. Please check your connection.");
      return;
    }
    const name = displayName.trim();
    if (!name) {
      setError("Enter your display name.");
      return;
    }
    const normalizedTime = normalizeTimeControl(timeControl);
    setLoading(true);
    setError("");
    setLobbyView("create");
    setCreatingRoom(true);
    setMode("waiting");

    try {
      const result = await createRoom({
        db,
        runTransaction,
        ref,
        serverTimestamp: firebaseTimestamp,
        generateCode,
        playerId,
        name,
        colorPref,
        timeControl: normalizedTime,
        initialFen: INITIAL_FEN,
      });

      setGameId(result.code);
      setMyColor(result.assignedColor);
      setMode("waiting");
    } catch (err) {
      setError(getNetworkErrorMessage(err) || err?.message || "Failed to create game.");
      setMode("lobby");
    } finally {
      setLoading(false);
      setCreatingRoom(false);
    }
  };

  const joinGame = async () => {
    if (!isOnline) {
      setError("You appear to be offline. Please check your connection.");
      return;
    }
    const name = displayName.trim();
    if (!name) {
      setError("Enter your display name.");
      return;
    }
    const code = joinCode.trim().toUpperCase();
    if (!code) {
      setError("Enter a room code.");
      return;
    }
    setLoading(true);
    setError("");

    try {
      const roomRef = ref(db, `games/${code}`);
      let assignedSeat = "";

      await runTransaction(
        roomRef,
        (data) => {
          if (!data) throw new Error("Room not found.");
          if (data.status === "ended") throw new Error("That game has already ended.");

          const existingSeat =
            data.white?.id === playerId ? "w" : data.black?.id === playerId ? "b" : "";
          if (existingSeat) {
            assignedSeat = existingSeat;
            const hasWhite = existingSeat === "w" ? true : Boolean(data.white?.id);
            const hasBlack = existingSeat === "b" ? true : Boolean(data.black?.id);
            return {
              ...data,
              updatedAt: firebaseTimestamp(),
              [existingSeat === "w" ? "white" : "black"]: { id: playerId, name },
              status: hasWhite && hasBlack ? "active" : data.status,
            };
          }

          const whiteTaken = Boolean(data.white?.id);
          const blackTaken = Boolean(data.black?.id);
          if (whiteTaken && blackTaken) throw new Error("Room is full.");

          assignedSeat = whiteTaken ? "b" : "w";
          const hasWhite = assignedSeat === "w" ? true : whiteTaken;
          const hasBlack = assignedSeat === "b" ? true : blackTaken;
          return {
            ...data,
            updatedAt: firebaseTimestamp(),
            [assignedSeat === "w" ? "white" : "black"]: { id: playerId, name },
            status: hasWhite && hasBlack ? "active" : "waiting",
          };
        },
        { applyLocally: false }
      );

      setGameId(code);
      setMyColor(assignedSeat);
    } catch (err) {
      setError(getNetworkErrorMessage(err) || err?.message || "Failed to join game.");
    } finally {
      setLoading(false);
    }
  };

  const submitMove = async (from, to) => {
    if (!gameId || !myColor) return;
    const roomRef = ref(db, `games/${gameId}`);

    try {
      await runTransaction(roomRef, (data) => {
        if (!data) throw new Error("Game not found.");
        if (data.status !== "active") throw new Error("Game is not active.");

        const isMyTurn = data.turn === myColor;
        const isPlayer =
          (myColor === "w" && data.white?.id === playerId) ||
          (myColor === "b" && data.black?.id === playerId);
        if (!isMyTurn || !isPlayer) throw new Error("Not your turn.");

        const game = new Chess(data.fen);
        const move = game.move({ from, to, promotion: "q" });
        if (!move) throw new Error("Illegal move.");

        const updateData = {
          fen: game.fen(),
          turn: game.turn(),
          updatedAt: firebaseTimestamp(),
          lastMove: {
            from: move.from,
            to: move.to,
            san: move.san,
            by: myColor,
            at: firebaseTimestamp(),
          },
        };

        if (game.isGameOver()) {
          updateData.status = "ended";
          updateData.endedAt = firebaseTimestamp();
          if (game.isCheckmate()) {
            updateData.winner = myColor;
            updateData.result = `${myColor === "w" ? "White" : "Black"} wins by checkmate`;
          } else {
            updateData.winner = "draw";
            updateData.result = "Draw";
          }
        }

        return { ...data, ...updateData };
      });
    } catch (err) {
      setError(err?.message || "Unable to submit move.");
    }
  };

  const resignGame = async () => {
    if (!gameId || !gameData) return;
    const winner = myColor === "w" ? "b" : "w";
    await update(ref(db, `games/${gameId}`), {
      status: "ended",
      winner,
      result: `${winner === "w" ? "White" : "Black"} wins by resignation`,
      endedAt: firebaseTimestamp(),
      updatedAt: firebaseTimestamp(),
    });
  };

  const leaveGame = () => {
    setGameId("");
    setGameData(null);
    setMyColor("");
    setMode("lobby");
    setCreatingRoom(false);
  };

  const isMyTurn = gameData?.turn === myColor && gameData?.status === "active";
  const myName =
    myColor === "w"
      ? gameData?.white?.name
      : myColor === "b"
        ? gameData?.black?.name
        : "";
  const oppName =
    myColor === "w"
      ? gameData?.black?.name
      : myColor === "b"
        ? gameData?.white?.name
        : "";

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

        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 }}>

        {mode === "lobby" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Create or Join a Match</Text>
            <Text style={styles.cardSubtitle}>Play a friend in real time.</Text>

            <View style={styles.lobbyCards}>
              {lobbyView === "create" ? (
                <CreateRoomCard
                  active
                  onPress={() => setLobbyView("create")}
                  displayName={displayName}
                  setDisplayName={setDisplayName}
                  colorPref={colorPref}
                  setColorPref={setColorPref}
                  timeControl={timeControl}
                  setTimeControl={setTimeControl}
                  onCreate={createGame}
                  loading={loading}
                  disabled={!isOnline}
                />
              ) : (
                <JoinRoomCard
                  active
                  onPress={() => setLobbyView("join")}
                  displayName={displayName}
                  setDisplayName={setDisplayName}
                  joinCode={joinCode}
                  setJoinCode={setJoinCode}
                  onJoin={joinGame}
                  loading={loading}
                  disabled={!isOnline}
                />
              )}
            </View>

            <View style={styles.switchRow}>
              <Text style={styles.switchText}>
                {lobbyView === "create" ? "Want to join instead?" : "Want to host instead?"}
              </Text>
              <TouchableOpacity
                onPress={() => setLobbyView(lobbyView === "create" ? "join" : "create")}
                activeOpacity={0.8}
              >
                <Text style={styles.switchLink}>
                  {lobbyView === "create" ? "Join Room" : "Create Room"}
                </Text>
              </TouchableOpacity>
            </View>

            {!!error && <Text style={styles.errorText}>{error}</Text>}
            {!isOnline && (
              <Text style={styles.offlineText}>Offline: connect to the internet to continue.</Text>
            )}
          </View>
        )}

        {((mode !== "lobby" && gameData) || creatingRoom) && (
          <>
            {gameData && (
              <View style={styles.matchHeader}>
                <View>
                  <Text style={styles.matchLabel}>Room Code</Text>
                  <Text style={styles.matchValue}>{gameId}</Text>
                </View>
                <View>
                  <Text style={styles.matchLabel}>Status</Text>
                  <Text style={styles.matchValue}>{statusLabel}</Text>
                </View>
                <View>
                  <Text style={styles.matchLabel}>You</Text>
                  <Text style={styles.matchValue}>
                    {myName || "Player"}{" "}
                    {myColor ? `(${myColor === "w" ? "White" : "Black"})` : "(Spectator)"}
                  </Text>
                </View>
              </View>
            )}

            {(mode === "waiting" || creatingRoom) && (
              <View style={styles.waitCard}>
                <Text style={styles.waitTitle}>Waiting for Opponent</Text>
                <Text style={styles.waitText}>
                  {creatingRoom
                    ? "Generating room code..."
                    : "Share the room code to invite a friend."}
                </Text>
                {!!gameId && <Text style={styles.codeBadge}>{gameId}</Text>}
                <View style={styles.waitRow}>
                  <ActivityIndicator size="small" color="#ffb0ab" />
                  <Text style={styles.waitSpinnerText}>
                    {creatingRoom ? "Creating room..." : "Waiting for opponent..."}
                  </Text>
                </View>
                <TouchableOpacity style={styles.ghostBtn} onPress={leaveGame} activeOpacity={0.85}>
                  <Text style={styles.ghostText}>Leave Room</Text>
                </TouchableOpacity>
              </View>
            )}

            {(mode === "playing" || mode === "ended") && gameData && (
              <>
                <View style={styles.playerRow}>
                  <View style={styles.playerCard}>
                    <Text style={styles.playerLabel}>White</Text>
                    <Text style={styles.playerName}>{gameData.white?.name || "Open"}</Text>
                  </View>
                  <View style={styles.playerCard}>
                    <Text style={styles.playerLabel}>Black</Text>
                    <Text style={styles.playerName}>{gameData.black?.name || "Open"}</Text>
                  </View>
                </View>

                <MultiplayerBoard
                  fen={gameData.fen}
                  myColor={myColor || "w"}
                  lastMove={gameData.lastMove}
                  disabled={!isMyTurn || gameData.status !== "active"}
                  onMove={submitMove}
                />

                <View style={styles.matchActions}>
                  <TouchableOpacity
                    style={[styles.optionBtn, styles.actionBtn]}
                    onPress={() =>
                      Alert.alert(
                        "Opponent",
                        oppName ? `${oppName} is thinking...` : "Waiting for opponent."
                      )
                    }
                    activeOpacity={0.85}
                  >
                    <Text style={styles.optionText}>
                      {isMyTurn ? "Your Move" : "Opponent Turn"}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.optionBtn, styles.actionBtn, styles.resignBtn]}
                    onPress={() =>
                      Alert.alert("Resign", "Resign this game?", [
                        { text: "Cancel", style: "cancel" },
                        { text: "Resign", style: "destructive", onPress: resignGame },
                      ])
                    }
                    activeOpacity={0.85}
                  >
                    <Text style={styles.optionText}>Resign</Text>
                  </TouchableOpacity>
                </View>

                <TouchableOpacity style={styles.ghostBtn} onPress={leaveGame} activeOpacity={0.85}>
                  <Text style={styles.ghostText}>Back to Lobby</Text>
                </TouchableOpacity>
              </>
            )}

            {!!error && <Text style={styles.errorText}>{error}</Text>}
          </>
        )}
        </ScrollView>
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
  card: {
    marginTop: 18,
    borderRadius: 18,
    padding: 18,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
  },
  cardTitle: { color: "#e8f5fb", fontSize: 20, fontWeight: "700" },
  cardSubtitle: { marginTop: 4, color: "#9ec0cf" },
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
  lobbyCards: { marginTop: 14, gap: 12 },
  switchRow: {
    marginTop: 12,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  switchText: { color: "#9ec0cf", fontSize: 12 },
  switchLink: { color: "#ffb0ab", fontSize: 12, fontWeight: "700" },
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
  separator: {
    marginVertical: 16,
    height: 1,
    backgroundColor: "rgba(255, 255, 255, 0.12)",
  },
  errorText: {
    marginTop: 12,
    textAlign: "center",
    color: "#ff9f9f",
    fontSize: 12,
  },
  offlineText: {
    marginTop: 8,
    textAlign: "center",
    color: "#ffd1a8",
    fontSize: 12,
  },
  matchHeader: {
    marginTop: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    padding: 14,
    borderRadius: 16,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
  },
  matchLabel: { color: "#9ec0cf", fontSize: 11 },
  matchValue: { color: "#eef8ff", fontWeight: "700", fontSize: 12 },
  waitCard: {
    marginTop: 16,
    borderRadius: 18,
    padding: 18,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
    alignItems: "center",
  },
  waitTitle: { color: "#e8f5fb", fontSize: 18, fontWeight: "700" },
  waitText: { marginTop: 6, color: "#9ec0cf", textAlign: "center" },
  codeBadge: {
    marginTop: 12,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    color: "#fff",
    fontWeight: "700",
    letterSpacing: 2,
  },
  waitRow: {
    marginTop: 10,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  waitSpinnerText: { color: "#ffb0ab", fontSize: 12 },
  playerRow: { marginTop: 16, flexDirection: "row", gap: 10 },
  playerCard: {
    flex: 1,
    borderRadius: 14,
    padding: 12,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
  },
  playerLabel: { color: "#9ec0cf", fontSize: 11 },
  playerName: { marginTop: 4, color: "#eef8ff", fontWeight: "700" },
  matchActions: { marginTop: 12, flexDirection: "row", gap: 10 },
  actionBtn: {
    flex: 1,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  resignBtn: {
    backgroundColor: "rgba(255,0,0,0.2)",
    borderColor: "rgba(255,0,0,0.5)",
  },
  ghostBtn: {
    marginTop: 14,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  ghostText: { color: "#e8f5fb", fontWeight: "700" },
});
