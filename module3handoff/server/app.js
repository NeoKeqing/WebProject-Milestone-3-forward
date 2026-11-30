import express from "express";
import gamesRouter from "./routes/games.js";
import authRouter from "./routes/auth.js";

const app = express();

app.use(express.json());

// OWASP: A05 Security Misconfiguration
// Disable unnecessary framework identification.
app.disable("x-powered-by");

// Register routes
app.use("/auth", authRouter);
app.use("/api/games", gamesRouter);

// Handle nonexistent API endpoints
app.use("/api", (req, res) => {
  res.status(404).json({
    error: {
      code: "NOT_FOUND",
      message: "No such endpoint"
    }
  });
});

// OWASP: A05 Security Misconfiguration
// Log internal errors without exposing stack traces.
app.use((err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      error: {
        code: "BAD_JSON",
        message: "The request body is not valid JSON"
      }
    });
  }

  console.error(err);

  res.status(500).json({
    error: {
      code: "SERVER_ERROR",
      message: "Something went wrong"
    }
  });
});

export default app;