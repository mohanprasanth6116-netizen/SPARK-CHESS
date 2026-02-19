const { createRoom, normalizeTimeControl } = require("../services/multiplayerRoom");

describe("multiplayer room creation", () => {
  test("normalizeTimeControl accepts valid values", () => {
    expect(normalizeTimeControl("10+5")).toBe("10+5");
    expect(normalizeTimeControl("15")).toBe("15");
  });

  test("normalizeTimeControl rejects invalid values", () => {
    expect(() => normalizeTimeControl("10+")).toThrow("Enter a valid time control");
    expect(() => normalizeTimeControl("abc")).toThrow("Enter a valid time control");
  });

  test("createRoom retries on collision and returns code/color", async () => {
    const db = {};
    const ref = (_db, path) => path;
    const serverTimestamp = () => "ts";
    const generateCode = jest
      .fn()
      .mockReturnValueOnce("AAAAAA")
      .mockReturnValueOnce("BBBBBB");

    const runTransaction = jest.fn(async (roomRef, updater) => {
      if (roomRef.includes("AAAAAA")) {
        updater({ existing: true });
        return { committed: false };
      }
      const next = updater(null);
      expect(next.code).toBe("BBBBBB");
      return { committed: true };
    });

    const result = await createRoom({
      db,
      runTransaction,
      ref,
      serverTimestamp,
      generateCode,
      playerId: "p1",
      name: "Host",
      colorPref: "w",
      timeControl: "10+5",
      initialFen: "initial",
      maxAttempts: 2,
    });

    expect(result.code).toBe("BBBBBB");
    expect(result.assignedColor).toBe("w");
    expect(generateCode).toHaveBeenCalledTimes(2);
  });
});
