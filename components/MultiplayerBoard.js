import React, { useEffect, useMemo, useRef, useState } from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Chess } from "chess.js";
import { useAudioPlayer } from "expo-audio";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"];
const PIECE_SYMBOLS = {
  white: {
    p: "\u2659",
    n: "\u2658",
    b: "\u2657",
    r: "\u2656",
    q: "\u2655",
    k: "\u2654",
  },
  black: {
    p: "\u265F",
    n: "\u265E",
    b: "\u265D",
    r: "\u265C",
    q: "\u265B",
    k: "\u265A",
  },
};

const getStatusText = (game) => {
  if (game.isCheckmate()) {
    return `Checkmate: ${game.turn() === "w" ? "Black" : "White"} wins`;
  }
  if (game.isStalemate()) return "Draw: Stalemate";
  if (game.isThreefoldRepetition()) return "Draw: Threefold repetition";
  if (game.isInsufficientMaterial()) return "Draw: Insufficient material";
  if (game.isDraw()) return "Draw";
  if (game.inCheck()) return `${game.turn() === "w" ? "White" : "Black"} is in check`;
  return `${game.turn() === "w" ? "White" : "Black"} to move`;
};

export default function MultiplayerBoard({
  fen,
  myColor,
  lastMove,
  disabled,
  onMove,
}) {
  const game = useMemo(() => new Chess(fen), [fen]);
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalTargets, setLegalTargets] = useState([]);
  const lastMoveRef = useRef(null);
  const movePlayer = useAudioPlayer(require("../assets/chesss.mp3"));

  useEffect(() => {
    if (!movePlayer) return;
    movePlayer.loop = false;
    movePlayer.volume = 1.0;
  }, [movePlayer]);

  useEffect(() => {
    if (!lastMove) return;
    const moveKey = `${lastMove.from}${lastMove.to}${lastMove.san || ""}`;
    if (lastMoveRef.current === moveKey) return;
    lastMoveRef.current = moveKey;

    const play = async () => {
      try {
        if (!movePlayer) return;
        if (typeof movePlayer.seekTo === "function") {
          movePlayer.seekTo(0);
        }
        await movePlayer.play();
      } catch {
        // ignore
      }
    };

    play();
  }, [lastMove]);

  const orderedRanks = useMemo(
    () => (myColor === "w" ? RANKS : [...RANKS].reverse()),
    [myColor]
  );
  const orderedFiles = useMemo(
    () => (myColor === "w" ? FILES : [...FILES].reverse()),
    [myColor]
  );

  const selectSquare = (square) => {
    const piece = game.get(square);
    const isMyTurn = game.turn() === myColor;
    if (!piece || piece.color !== myColor || !isMyTurn || disabled) {
      setSelectedSquare(null);
      setLegalTargets([]);
      return;
    }

    const moves = game.moves({ square, verbose: true }).map((move) => move.to);
    setSelectedSquare(square);
    setLegalTargets(moves);
  };

  const handleSquarePress = async (square) => {
    if (game.isGameOver() || disabled) return;
    const piece = game.get(square);

    if (!selectedSquare) {
      selectSquare(square);
      return;
    }

    if (square === selectedSquare) {
      setSelectedSquare(null);
      setLegalTargets([]);
      return;
    }

    if (legalTargets.includes(square)) {
      const from = selectedSquare;
      setSelectedSquare(null);
      setLegalTargets([]);
      onMove?.(from, square);
      return;
    }

    if (piece && piece.color === myColor) {
      selectSquare(square);
      return;
    }

    setSelectedSquare(null);
    setLegalTargets([]);
  };

  return (
    <View>
      <View style={styles.statusCard}>
        <Text style={styles.statusText}>{getStatusText(game)}</Text>
        {lastMove && (
          <Text style={styles.lastMoveText}>
            Last move: {lastMove.san} ({lastMove.from} to {lastMove.to})
          </Text>
        )}
      </View>

      <View style={styles.board}>
        {orderedRanks.map((rank, rowIndex) => (
          <View key={rank} style={styles.boardRow}>
            {orderedFiles.map((file, colIndex) => {
              const square = `${file}${rank}`;
              const piece = game.get(square);
              const symbol =
                piece && PIECE_SYMBOLS[piece.color === "w" ? "white" : "black"]
                  ? PIECE_SYMBOLS[piece.color === "w" ? "white" : "black"][piece.type]
                  : "";
              const baseDark = (rowIndex + colIndex) % 2 === 1;
              const isSelected = selectedSquare === square;
              const isLegal = legalTargets.includes(square);

              return (
                <TouchableOpacity
                  key={square}
                  onPress={() => handleSquarePress(square)}
                  activeOpacity={0.85}
                  style={[
                    styles.square,
                    baseDark ? styles.darkSquare : styles.lightSquare,
                    isSelected && styles.selectedSquare,
                    isLegal && styles.legalSquare,
                    disabled && styles.disabledSquare,
                  ]}
                >
                  <Text style={styles.pieceText}>{symbol}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    borderRadius: 16,
    padding: 12,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
    marginBottom: 12,
  },
  statusText: { color: "#eef8ff", fontSize: 13, fontWeight: "700" },
  lastMoveText: { marginTop: 4, color: "#9ec0cf", fontSize: 12 },
  board: {
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
    width: "100%",
    aspectRatio: 1,
  },
  boardRow: { flex: 1, flexDirection: "row" },
  square: { flex: 1, alignItems: "center", justifyContent: "center" },
  lightSquare: { backgroundColor: "#e9d7b5" },
  darkSquare: { backgroundColor: "#7b5238" },
  selectedSquare: { backgroundColor: "#e35f40" },
  legalSquare: { borderWidth: 2, borderColor: "#9fe870" },
  disabledSquare: { opacity: 0.85 },
  pieceText: { fontSize: 32 },
});
