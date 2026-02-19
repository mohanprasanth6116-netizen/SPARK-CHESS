import React, { useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import { Chess } from "chess.js";
import { useAudioPlayer } from "expo-audio";

const FILES = ["a", "b", "c", "d", "e", "f", "g", "h"];
const RANKS = ["8", "7", "6", "5", "4", "3", "2", "1"];
const PIECE_VALUES = {
  p: 100,
  n: 320,
  b: 330,
  r: 500,
  q: 900,
  k: 20000,
};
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

const evaluateBoard = (game, botColor) => {
  if (game.isCheckmate()) {
    return game.turn() === botColor ? -999999 : 999999;
  }
  if (game.isDraw()) return 0;

  const board = game.board();
  let score = 0;
  for (let r = 0; r < board.length; r += 1) {
    for (let f = 0; f < board[r].length; f += 1) {
      const piece = board[r][f];
      if (!piece) continue;
      const val = PIECE_VALUES[piece.type] || 0;
      score += piece.color === botColor ? val : -val;
    }
  }
  return score;
};

const minimax = (game, depth, alpha, beta, maximizingPlayer, botColor) => {
  if (depth === 0 || game.isGameOver()) {
    return evaluateBoard(game, botColor);
  }

  const legalMoves = game.moves({ verbose: true });
  if (maximizingPlayer) {
    let maxEval = -Infinity;
    for (let i = 0; i < legalMoves.length; i += 1) {
      game.move(legalMoves[i]);
      const evalScore = minimax(game, depth - 1, alpha, beta, false, botColor);
      game.undo();
      if (evalScore > maxEval) maxEval = evalScore;
      if (evalScore > alpha) alpha = evalScore;
      if (beta <= alpha) break;
    }
    return maxEval;
  }

  let minEval = Infinity;
  for (let i = 0; i < legalMoves.length; i += 1) {
    game.move(legalMoves[i]);
    const evalScore = minimax(game, depth - 1, alpha, beta, true, botColor);
    game.undo();
    if (evalScore < minEval) minEval = evalScore;
    if (evalScore < beta) beta = evalScore;
    if (beta <= alpha) break;
  }
  return minEval;
};

const getBestMove = (game, depth, botColor) => {
  const legalMoves = game.moves({ verbose: true });
  if (!legalMoves.length) return null;

  let bestScore = -Infinity;
  let bestMoves = [];

  for (let i = 0; i < legalMoves.length; i += 1) {
    const move = legalMoves[i];
    game.move(move);
    const score = minimax(game, depth - 1, -Infinity, Infinity, false, botColor);
    game.undo();

    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move);
    }
  }

  return bestMoves[Math.floor(Math.random() * bestMoves.length)];
};

export default function ChessBoard({
  playerColor,
  botDepth,
  onBoardUpdate,
}) {
  const [game, setGame] = useState(() => new Chess());
  const [selectedSquare, setSelectedSquare] = useState(null);
  const [legalTargets, setLegalTargets] = useState([]);
  const [thinking, setThinking] = useState(false);
  const movePlayer = useAudioPlayer(require("../assets/chesss.mp3"));

  const fen = game.fen();
  const botColor = playerColor === "w" ? "b" : "w";
  const history = game.history({ verbose: true });
  const lastMove = history.length ? history[history.length - 1] : null;

  const orderedRanks = useMemo(
    () => (playerColor === "w" ? RANKS : [...RANKS].reverse()),
    [playerColor]
  );
  const orderedFiles = useMemo(
    () => (playerColor === "w" ? FILES : [...FILES].reverse()),
    [playerColor]
  );

  useEffect(() => {
    if (!movePlayer) return;
    movePlayer.loop = false;
    movePlayer.volume = 1.0;
  }, [movePlayer]);

  const playMoveSound = async () => {
    try {
      if (!movePlayer) return;
      if (typeof movePlayer.seekTo === "function") {
        movePlayer.seekTo(0);
      }
      await movePlayer.play();
    } catch {
      // Ignore playback failures to avoid interrupting game flow.
    }
  };

  const selectSquare = (square) => {
    const piece = game.get(square);
    const isPlayersTurn = game.turn() === playerColor;
    if (!piece || piece.color !== playerColor || !isPlayersTurn || thinking) {
      setSelectedSquare(null);
      setLegalTargets([]);
      return;
    }

    const moves = game.moves({ square, verbose: true }).map((move) => move.to);
    setSelectedSquare(square);
    setLegalTargets(moves);
  };

  const tryPlayerMove = (from, to) => {
    const next = new Chess(game.fen());
    const move = next.move({ from, to, promotion: "q" });
    if (!move) return false;

    setGame(next);
    setSelectedSquare(null);
    setLegalTargets([]);
    onBoardUpdate?.(next.fen());
    playMoveSound();
    return true;
  };

  const handleSquarePress = (square) => {
    if (game.isGameOver() || thinking) return;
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
      tryPlayerMove(selectedSquare, square);
      return;
    }

    if (piece && piece.color === playerColor) {
      selectSquare(square);
      return;
    }

    setSelectedSquare(null);
    setLegalTargets([]);
  };

  useEffect(() => {
    const current = new Chess(fen);
    if (current.isGameOver()) return;
    if (current.turn() !== botColor) return;

    setThinking(true);
    const timer = setTimeout(() => {
      const calculationGame = new Chess(fen);
      const bestMove = getBestMove(calculationGame, botDepth, botColor);
      if (bestMove) {
        calculationGame.move(bestMove);
        setGame(calculationGame);
        onBoardUpdate?.(calculationGame.fen());
        playMoveSound();
      }
      setThinking(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [fen, botColor, botDepth, onBoardUpdate]);

  return (
    <View>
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
                  ]}
                >
                  <Text style={styles.pieceText}>{symbol}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        ))}
      </View>

      <View style={styles.statusCard}>
        <Text style={styles.statusText}>{getStatusText(game)}</Text>
        {lastMove && (
          <Text style={styles.lastMoveText}>
            Last move: {lastMove.san} ({lastMove.from} to {lastMove.to})
          </Text>
        )}
        {thinking && (
          <View style={styles.thinkingRow}>
            <ActivityIndicator size="small" color="#ffb0ab" />
            <Text style={styles.thinkingText}>Bot is thinking...</Text>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  statusCard: {
    marginTop: 12,
    borderRadius: 16,
    padding: 12,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
  },
  statusText: { color: "#eef8ff", fontSize: 13, fontWeight: "700" },
  lastMoveText: { marginTop: 4, color: "#9ec0cf", fontSize: 12 },
  thinkingRow: { marginTop: 8, flexDirection: "row", alignItems: "center", gap: 8 },
  thinkingText: { color: "#ffb0ab", fontSize: 12 },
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
  pieceText: { fontSize: 32 },
});
