import { Router } from "express";
import { rows } from "../db.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const CHOICES = [
    "team1_close",
    "team1_comfortable",
    "team2_close",
    "team2_comfortable"
];

// Get the authenticated user's predictions
router.get("/", requireAuth, async (req, res) => {
    const predictions = await rows(
        "SELECT * FROM Prediction WHERE user_id = ?",
        req.user.id
    );

    res.json(predictions);
});

// Save or change a fan prediction
router.put("/:gameId", requireAuth, async (req, res) => {
    const gameId = Number(req.params.gameId);
    const { choice } = req.body ?? {};

    if (!Number.isSafeInteger(gameId) || gameId <= 0) {
        return res.status(400).json({
            error: { message: "Invalid game ID" }
        });
    }

    if (!CHOICES.includes(choice)) {
        return res.status(400).json({
            error: { message: "Invalid prediction" }
        });
    }

    const [game] = await rows(
        "SELECT id FROM Game WHERE id = ?", gameId
    );

    if (!game) {
        return res.status(404).json({
            error: { message: "Game not found" }
        });
    }

    // OWASP: A01 Broken Access Control
    // Ownership comes from the verified token.
    // OWASP: A03 Injection
    // Request values are bound using placeholders.
    const [prediction] = await rows(
        `INSERT INTO Prediction (user_id, game_id, choice)
         VALUES (?, ?, ?)
         ON CONFLICT(user_id, game_id)
         DO UPDATE SET choice = excluded.choice
         RETURNING *`,
        req.user.id, gameId, choice
    );

    res.status(200).json(prediction);
});

export default router;