import { describe, it, expect, beforeAll, afterAll } from "vitest";
import request from "supertest";
import fs from "node:fs";
import { randomBytes } from "node:crypto";

process.env.DB_PATH = ":memory:";
process.env.JWT_SECRET = randomBytes(32).toString("hex");

const { db } = await import("../db.js");
const { default: app } = await import("../app.js");

beforeAll(() => {
  db.exec(
    fs.readFileSync(
      new URL("../schema.sql", import.meta.url),
      "utf8"
    )
  );
});

afterAll(() => {
  db.close();
});

describe("Games API", () => {
  it("returns the seeded game records", async () => {
    const res = await request(app).get("/api/games");

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(6);

    expect(res.body[0]).toMatchObject({
      team1: "Patriots",
      team2: "Bills",
      category: "NFL"
    });
  });

  it("rejects a prediction without authentication", async () => {
    const res = await request(app)
      .put("/api/predictions/1")
      .send({ choice: "team1_close" });

    expect(res.status).toBe(401);
    expect(res.body.error).toBeDefined();
  });

  it("registers, logs in and saves a fan prediction", async () => {
    const credentials = {
      username: "integration_test",
      password: "TestPassword123"
    };

    const registration = await request(app)
      .post("/auth/register")
      .send(credentials);

    expect(registration.status).toBe(201);

    const login = await request(app)
      .post("/auth/login")
      .send(credentials);

    expect(login.status).toBe(200);
    expect(login.body.token).toBeDefined();

    const token = login.body.token;

    const saved = await request(app)
      .put("/api/predictions/1")
      .set("Authorization", `Bearer ${token}`)
      .send({ choice: "team1_close" });

    expect(saved.status).toBe(200);
    expect(saved.body.choice).toBe("team1_close");

    const predictions = await request(app)
      .get("/api/predictions")
      .set("Authorization", `Bearer ${token}`);

    expect(predictions.status).toBe(200);
    expect(predictions.body).toHaveLength(1);

    expect(predictions.body[0]).toMatchObject({
      game_id: 1,
      choice: "team1_close"
    });
  });
});