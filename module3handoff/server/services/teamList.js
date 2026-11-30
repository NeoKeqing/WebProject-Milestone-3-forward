import { rows, run } from "../db.js";

//complete overhaul of this controller to incorperate sql database. :(

const LEAGUES = ["NFL", "NBA", "NHL"];

// OWASP: A03 Injection - SQL statements use
// placeholders to bind request values separately.
const GAME_QUERY = `
    SELECT Game.id, Game.team1, Game.team2,
           Game.isOpen, League.name AS category
    FROM Game
    JOIN League ON Game.league_id = League.id
`;

export async function list() {
    return rows(GAME_QUERY + " ORDER BY Game.id");
}

export async function get(id) {
    const [game] = await rows(
        GAME_QUERY + " WHERE Game.id = ?", id
    );

    return game ?? null;
}

export function validate(body) {
    const problems = [];

    if (typeof body?.team1 !== "string" || body.team1.trim() === "") {
        problems.push("Team 1 is required");
    }

    if (typeof body?.team2 !== "string" || body.team2.trim() === "") {
        problems.push("Team 2 is required");
    }

    if (!LEAGUES.includes(body?.category)) {
        problems.push("League must be NFL, NBA, or NHL");
    }

    return problems;
}

export async function getOwner(id) {
    const [game] = await rows(
        "SELECT user_id FROM Game WHERE id = ?", id
    );

    return game ?? null;
}

export async function create(
    { team1, team2, category }, userId
) {
    const [game] = await rows(
        `INSERT INTO Game
         (team1, team2, league_id, user_id)
         VALUES (?, ?, 
         (SELECT id FROM League WHERE name = ?), ?)
         RETURNING id, team1, team2, isOpen`,
        team1.trim(), team2.trim(), category, userId
    );

    return { ...game, category };
}

export async function update(id, { team1, team2, category }) {
    const [game] = await rows(
        `UPDATE Game
         SET team1 = ?, team2 = ?,
             league_id = (SELECT id FROM League WHERE name = ?)
         WHERE id = ?
         RETURNING id, team1, team2, isOpen`,
        team1.trim(), team2.trim(), category, id
    );

    return game ? { ...game, category } : null;
}

export async function remove(id) {
    const changed = await run(
        "DELETE FROM Game WHERE id = ?", id
    );

    return changed > 0;
}