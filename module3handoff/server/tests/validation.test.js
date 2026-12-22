import { describe, it, expect } from "vitest";

process.env.DB_PATH = ":memory:";

const { validate } = await import("../services/teamList.js");

describe("Game validation", () => {
  it("accepts a valid sports game", () => {
    const problems = validate({
      team1: "Patriots",
      team2: "Bills",
      category: "NFL"
    });

    expect(problems).toEqual([]);
  });

  it("rejects an empty team name", () => {
    const problems = validate({
      team1: "",
      team2: "Bills",
      category: "NFL"
    });

    expect(problems).toContain("Team 1 is required");
  });

  it("rejects an unsupported league", () => {
    const problems = validate({
      team1: "Patriots",
      team2: "Bills",
      category: "InvalidLeague"
    });

    expect(problems.length).toBeGreaterThan(0);
  });
});