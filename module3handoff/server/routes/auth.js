import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { rows } from "../db.js";

const router = Router();

router.post("/register", async (req, res) => {
    const { username, password } = req.body ?? {};

    if (
        typeof username !== "string" ||
        !username.trim() ||
        typeof password !== "string" ||
        password.length < 8 ||
        Buffer.byteLength(password, "utf8") > 72
    ) {
        return res.status(400).json({
            error: {
                message: "Invalid username or password"
            }
        });
    }

    // OWASP: A03 Injection - bind request values separately.
    const [existing] = await rows(
        "SELECT id FROM User WHERE username = ?",
        username.trim()
    );

    if (existing) {
        return res.status(409).json({
            error: { message: "Username already exists" }
        });
    }

    // OWASP: A02 Cryptographic Failures - hash passwords.
    const hash = await bcrypt.hash(password, 12);

    const [user] = await rows(
        `INSERT INTO User (username, password_hash)
         VALUES (?, ?) RETURNING id, username`,
        username.trim(), hash
    );

    res.status(201).json(user);
});

router.post("/login", async (req, res) => {
    const { username, password } = req.body ?? {};

    if (
        typeof username !== "string" ||
        typeof password !== "string"
    ) {
        return res.status(400).json({
            error: { message: "Invalid request" }
        });
    }

    const [user] = await rows(
        "SELECT * FROM User WHERE username = ?",
        username.trim()
    );

    if (!user || !(await bcrypt.compare(
        password, user.password_hash
    ))) {
        return res.status(401).json({
            error: { message: "Invalid credentials" }
        });
    }

    const token = jwt.sign(
        { id: user.id },
        process.env.JWT_SECRET,
        { expiresIn: "1h", algorithm: "HS256" }
    );

    res.json({ token });
});

export default router;