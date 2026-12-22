import { DatabaseSync } from "node:sqlite";
import { fileURLToPath } from "node:url";

// db.js is a simple wrapper around the sqlite3 database, providing a few convenience functions for running queries and returning results. 
// It uses the DatabaseSync class from the node:sqlite module to create a synchronous database connection.

export const db = new DatabaseSync(
  process.env.DB_PATH ||
  fileURLToPath(new URL("./dev.db", import.meta.url))
);

export async function rows(sql, ...values) {
  return db.prepare(sql).all(...values).map(row => ({ ...row }));
}

export async function run(sql, ...values) {
  return Number(db.prepare(sql).run(...values).changes);
}