import fs from "node:fs";
import { db } from "../db.js";

//resets the database to the initial state, as defined in schema.sql

db.exec(
    fs.readFileSync(
        new URL("../schema.sql", import.meta.url),
        "utf8"
    )
);

console.log("Database ready");