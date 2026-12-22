import fs from "node:fs";
import { randomBytes } from "node:crypto";

process.env.DB_PATH = ":memory:";
process.env.JWT_SECRET = randomBytes(32).toString("hex");

const { db } = await import("../db.js");
const { default: app } = await import("../app.js");

db.exec(
  fs.readFileSync(
    new URL("../schema.sql", import.meta.url),
    "utf8"
  )
);

app.listen(3101, () => {
  console.log("E2E test server running on port 3101");
});