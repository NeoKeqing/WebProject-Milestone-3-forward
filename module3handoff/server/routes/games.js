// Routing only: translate HTTP into calls to the store, and results into status codes.
import { Router } from "express";
import * as store from "../services/teamList.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

const notFound = id => ({ error: { code: "NOT_FOUND", message: `No game with id ${id}` } });
const invalid = details => ({ error: { code: "VALIDATION_FAILED", message: "The game is not valid", details } });

// An id must be written as a positive whole number, e.g., "3", but not "3.0", "03", or "abc".
// Anything else becomes null, which matches no games, so the route answers 404.
const toId = text => (/^[1-9][0-9]*$/.test(text) ? Number(text) : null);

// OWASP: A01 Broken Access Control
// Prevent users from modifying records they do not own.
async function requireOwner(req, res, next) {
    const game = await store.getOwner(
        toId(req.params.id)
    );

    if (!game) {
        return res.status(404).json(
            notFound(req.params.id)
        );
    }

    if (game.user_id !== req.user.id) {
        return res.status(403).json({
            error: {
                code: "FORBIDDEN",
                message: "You do not own this record"
            }
        });
    }

    next();
}

// GET /api/games: 200 and the list
router.get("/", async (req, res) => {
    res.status(200).json(await store.list());
});

router.get("/:id", async (req, res) => {
    const game = await store.get(toId(req.params.id));

    if (!game)
        return res.status(404).json(notFound(req.params.id));

    res.status(200).json(game);
});

router.post("/", requireAuth, async (req, res) => {
    const problems = store.validate(req.body);

    if (problems.length > 0)
        return res.status(400).json(invalid(problems));

    res.status(201).json(
        await store.create(req.body, req.user.id)
    );
});

router.put("/:id", requireAuth, requireOwner,
    async (req, res) => {
        const problems = store.validate(req.body);

        if (problems.length > 0)
            return res.status(400).json(invalid(problems));

        const updated = await store.update(
            toId(req.params.id), req.body
        );

        if (!updated)
            return res.status(404).json(
                notFound(req.params.id)
            );

        res.status(200).json(updated);
    }
);

router.delete("/:id", requireAuth, requireOwner,
    async (req, res) => {
        if (!(await store.remove(toId(req.params.id))))
            return res.status(404).json(
                notFound(req.params.id)
            );

        res.status(204).end();
    }
);

export default router;
