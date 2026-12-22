import fs from "node:fs";
import { db } from "../db.js";

const tables = ["Game", "League", "User", "Prediction"];

const existing = tables.filter(name =>
  db.prepare(
    "SELECT name FROM sqlite_master WHERE type = 'table' AND name = ?"
  ).get(name)
);

if (existing.length === 0) {
  db.exec(
    fs.readFileSync(
      new URL("../schema.sql", import.meta.url),
      "utf8"
    )
  );

  console.log("Database initialized");
} else if (existing.length !== tables.length) {
  throw new Error("Database schema is incomplete");
} else {
  console.log("Database already initialized");
}

db.close();