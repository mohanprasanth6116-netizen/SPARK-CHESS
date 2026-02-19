export const normalizeTimeControl = (value) => {
  const normalized = (value ?? "").trim() || "10+5";
  const timeOk = /^\d+(\+\d+)?$/.test(normalized);
  if (!timeOk) {
    throw new Error("Enter a valid time control (example: 10+5).");
  }
  return normalized;
};

export const createRoom = async ({
  db,
  runTransaction,
  ref,
  serverTimestamp,
  generateCode,
  playerId,
  name,
  colorPref,
  timeControl,
  initialFen,
  maxAttempts = 5,
}) => {
  let code = "";
  let assignedColor = "w";
  let created = false;

  for (let i = 0; i < maxAttempts && !created; i += 1) {
    code = generateCode();
    assignedColor = colorPref === "auto" ? (Math.random() > 0.5 ? "w" : "b") : colorPref;
    const roomRef = ref(db, `games/${code}`);

    const result = await runTransaction(
      roomRef,
      (current) => {
        if (current) return;
        return {
          code,
          status: "waiting",
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
          fen: initialFen,
          turn: "w",
          white: assignedColor === "w" ? { id: playerId, name } : null,
          black: assignedColor === "b" ? { id: playerId, name } : null,
          lastMove: null,
          result: null,
          winner: null,
          timeControl,
        };
      },
      { applyLocally: false }
    );

    if (result.committed) {
      created = true;
    }
  }

  if (!created) throw new Error("Unable to create a unique room code.");

  return { code, assignedColor };
};
