import React, { useMemo, useState } from "react";
import { LinearGradient } from "expo-linear-gradient";
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
  StyleSheet,
  Alert,
  StatusBar,
  Image,
  Platform,
} from "react-native";
import Footer from "../components/Footer";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";

const QUESTION_BANK = [
  {
    id: "rules_1",
    category: "Rules",
    prompt: "Which piece can move in an L-shape and jump over other pieces?",
    options: ["Bishop", "Knight", "Rook", "Queen"],
    answer: 1,
    explanation: "The knight moves in an L-shape and can jump over pieces.",
  },
  {
    id: "rules_2",
    category: "Rules",
    prompt: "What is the only move where two pieces move at once?",
    options: ["En passant", "Castling", "Promotion", "Check"],
    answer: 1,
    explanation: "Castling moves both the king and rook.",
  },
  {
    id: "rules_3",
    category: "Rules",
    prompt: "When can a pawn promote?",
    options: ["On the 5th rank", "On the 6th rank", "On the 7th rank", "On the 8th rank"],
    answer: 3,
    explanation: "A pawn promotes upon reaching the 8th rank.",
  },
  {
    id: "tactics_1",
    category: "Tactics",
    prompt: "A tactic that attacks two pieces at the same time is called a:",
    options: ["Pin", "Fork", "Skewer", "Discovered attack"],
    answer: 1,
    explanation: "A fork attacks two or more pieces simultaneously.",
  },
  {
    id: "tactics_2",
    category: "Tactics",
    prompt: "What is a pin?",
    options: [
      "Attacking two pieces at once",
      "Forcing a piece to move away",
      "A piece can't move because it would expose a more valuable piece",
      "Sacrificing a piece for initiative",
    ],
    answer: 2,
    explanation: "A pinned piece cannot move without exposing a more valuable piece.",
  },
  {
    id: "tactics_3",
    category: "Tactics",
    prompt: "A tactic where a valuable piece is forced to move, exposing a less valuable piece behind it is a:",
    options: ["Skewer", "Fork", "Pin", "Zugzwang"],
    answer: 0,
    explanation: "A skewer is like an inverted pin.",
  },
  {
    id: "openings_1",
    category: "Openings",
    prompt: "What opening begins with 1.e4 e5 2.Nf3 Nc6 3.Bb5?",
    options: ["Italian Game", "Ruy Lopez", "French Defense", "Sicilian Defense"],
    answer: 1,
    explanation: "Those moves define the Ruy Lopez.",
  },
  {
    id: "openings_2",
    category: "Openings",
    prompt: "The Sicilian Defense starts with:",
    options: ["1.d4 d5", "1.e4 c5", "1.e4 e5", "1.c4 e5"],
    answer: 1,
    explanation: "The Sicilian Defense is 1.e4 c5.",
  },
  {
    id: "openings_3",
    category: "Openings",
    prompt: "In the French Defense, Black responds to 1.e4 with:",
    options: ["1...e5", "1...c5", "1...e6", "1...d6"],
    answer: 2,
    explanation: "The French Defense begins with 1...e6.",
  },
  {
    id: "endgame_1",
    category: "Endgame",
    prompt: "Which endgame is generally a theoretical draw with correct play?",
    options: ["King and queen vs king", "King and rook vs king", "King and bishop vs king", "King and two bishops vs king"],
    answer: 2,
    explanation: "King and bishop vs king is a draw with correct play.",
  },
  {
    id: "endgame_2",
    category: "Endgame",
    prompt: "What is the fastest checkmate possible in chess?",
    options: ["Scholar's mate", "Fool's mate", "Smothered mate", "Back rank mate"],
    answer: 1,
    explanation: "Fool's mate is the fastest checkmate in two moves.",
  },
  {
    id: "endgame_3",
    category: "Endgame",
    prompt: "A passed pawn is a pawn that:",
    options: [
      "Is protected by another pawn",
      "Has no opposing pawns on its file or adjacent files",
      "Can promote on the next move",
      "Is on the 7th rank",
    ],
    answer: 1,
    explanation: "Passed pawns have no opposing pawns on their file or adjacent files.",
  },
];

const CATEGORIES = ["Mixed", "Rules", "Tactics", "Openings", "Endgame"];

export default function QuizScreen() {
  const [phase, setPhase] = useState("setup");
  const [category, setCategory] = useState("Mixed");
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [score, setScore] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const questions = useMemo(() => {
    if (category === "Mixed") return QUESTION_BANK;
    return QUESTION_BANK.filter((q) => q.category === category);
  }, [category]);

  const current = questions[currentIndex];

  const startQuiz = () => {
    setCurrentIndex(0);
    setSelected(null);
    setScore(0);
    setShowAnswer(false);
    setPhase("quiz");
  };

  const submitAnswer = (index) => {
    if (showAnswer) return;
    setSelected(index);
    setShowAnswer(true);
    if (index === current.answer) setScore((prev) => prev + 1);
  };

  const nextQuestion = () => {
    if (currentIndex + 1 >= questions.length) {
      setPhase("result");
      return;
    }
    setCurrentIndex((prev) => prev + 1);
    setSelected(null);
    setShowAnswer(false);
  };

  const resetQuiz = () => {
    setPhase("setup");
    setSelected(null);
    setShowAnswer(false);
    setScore(0);
    setCurrentIndex(0);
  };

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

        {phase === "setup" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Sharpen Your Chess IQ</Text>
            <Text style={styles.cardSubtitle}>
              Choose a category and test your knowledge.
            </Text>

            <Text style={styles.label}>Category</Text>
            <View style={styles.row}>
              {CATEGORIES.map((item) => (
                <TouchableOpacity
                  key={item}
                  style={[styles.optionBtn, category === item && styles.optionBtnActive]}
                  onPress={() => setCategory(item)}
                  activeOpacity={0.85}
                >
                  <Text style={styles.optionText}>{item}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity style={styles.primaryBtn} onPress={startQuiz} activeOpacity={0.9}>
              <Text style={styles.primaryBtnText}>Start Quiz</Text>
            </TouchableOpacity>
          </View>
        )}

        {phase === "quiz" && current && (
          <>
            <View style={styles.progressCard}>
              <Text style={styles.progressText}>
                Question {currentIndex + 1} of {questions.length}
              </Text>
              <Text style={styles.progressSub}>{current.category}</Text>
            </View>

            <View style={styles.card}>
              <Text style={styles.question}>{current.prompt}</Text>
              <View style={{ gap: 10, marginTop: 14 }}>
                {current.options.map((option, index) => {
                  const isCorrect = index === current.answer;
                  const isSelected = index === selected;
                  return (
                    <TouchableOpacity
                      key={option}
                      style={[
                        styles.answerBtn,
                        isSelected && styles.answerBtnSelected,
                        showAnswer && isCorrect && styles.answerBtnCorrect,
                        showAnswer && isSelected && !isCorrect && styles.answerBtnWrong,
                      ]}
                      onPress={() => submitAnswer(index)}
                      activeOpacity={0.85}
                    >
                      <Text style={styles.answerText}>{option}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {showAnswer && (
                <View style={styles.explainCard}>
                  <Text style={styles.explainTitle}>Explanation</Text>
                  <Text style={styles.explainText}>{current.explanation}</Text>
                </View>
              )}

              <TouchableOpacity
                style={styles.primaryBtn}
                onPress={nextQuestion}
                activeOpacity={0.9}
                disabled={!showAnswer}
              >
                <Text style={styles.primaryBtnText}>
                  {currentIndex + 1 >= questions.length ? "Finish" : "Next"}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {phase === "result" && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Quiz Complete</Text>
            <Text style={styles.cardSubtitle}>You scored</Text>
            <Text style={styles.scoreText}>
              {score} / {questions.length}
            </Text>
            <Text style={styles.resultMessage}>
              {score === questions.length
                ? "Perfect score. Grandmaster mindset."
                : score >= Math.ceil(questions.length * 0.7)
                ? "Great job. Keep pushing!"
                : "Good effort. Review and try again."}
            </Text>
            <TouchableOpacity style={styles.primaryBtn} onPress={startQuiz} activeOpacity={0.9}>
              <Text style={styles.primaryBtnText}>Play Again</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.ghostBtn} onPress={resetQuiz} activeOpacity={0.85}>
              <Text style={styles.ghostText}>Choose Category</Text>
            </TouchableOpacity>
          </View>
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
  label: { marginTop: 14, color: "#dbeff8", fontSize: 12, fontWeight: "600" },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 8 },
  optionBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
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
    marginTop: 18,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#ff3b30",
  },
  primaryBtnText: { color: "#fff", fontWeight: "700" },
  progressCard: {
    marginTop: 18,
    borderRadius: 14,
    padding: 14,
    backgroundColor: "rgba(10, 35, 51, 0.82)",
    borderWidth: 1,
    borderColor: "rgba(160, 198, 214, 0.22)",
  },
  progressText: { color: "#eef8ff", fontSize: 13, fontWeight: "700" },
  progressSub: { marginTop: 4, color: "#9ec0cf", fontSize: 12 },
  question: { marginTop: 6, color: "#eef8ff", fontSize: 16, fontWeight: "600" },
  answerBtn: {
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    backgroundColor: "rgba(255,255,255,0.06)",
  },
  answerBtnSelected: {
    borderColor: "rgba(255,127,120,0.8)",
    backgroundColor: "rgba(255,59,48,0.25)",
  },
  answerBtnCorrect: {
    borderColor: "rgba(131, 232, 155, 0.8)",
    backgroundColor: "rgba(95, 210, 125, 0.2)",
  },
  answerBtnWrong: {
    borderColor: "rgba(255, 120, 120, 0.9)",
    backgroundColor: "rgba(255, 80, 80, 0.25)",
  },
  answerText: { color: "#f4f7f9", fontWeight: "600" },
  explainCard: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "rgba(255,255,255,0.06)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.12)",
  },
  explainTitle: { color: "#ffb0ab", fontWeight: "700", marginBottom: 4 },
  explainText: { color: "#d9e6ee", fontSize: 12 },
  scoreText: {
    marginTop: 12,
    fontSize: 32,
    color: "#fff",
    fontWeight: "700",
  },
  resultMessage: { marginTop: 8, color: "#9ec0cf", textAlign: "center" },
  ghostBtn: {
    marginTop: 12,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.2)",
  },
  ghostText: { color: "#e8f5fb", fontWeight: "700" },
});
