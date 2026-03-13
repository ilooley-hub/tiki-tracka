import type { VercelRequest, VercelResponse } from "@vercel/node";
import { neon } from "@neondatabase/serverless";

const VALID_MODES = ["daily", "practice"];
const VALID_DIFFICULTIES = ["sunday-league", "championship", "champions-league", "el-clasico"];

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const { name, score, correct, totalRounds, date, mode, difficulty } = req.body;

    if (!name || typeof name !== "string" || name.trim().length === 0 || name.trim().length > 20) {
      return res.status(400).json({ error: "Name must be 1-20 characters" });
    }
    if (typeof score !== "number" || score < 0 || score > 50000) {
      return res.status(400).json({ error: "Invalid score" });
    }
    if (typeof correct !== "number" || correct < 0 || correct > 100) {
      return res.status(400).json({ error: "Invalid correct count" });
    }
    if (typeof totalRounds !== "number" || totalRounds < 1 || totalRounds > 100) {
      return res.status(400).json({ error: "Invalid total rounds" });
    }
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ error: "Invalid date format (YYYY-MM-DD)" });
    }
    if (!VALID_MODES.includes(mode)) {
      return res.status(400).json({ error: "Invalid mode" });
    }
    if (!VALID_DIFFICULTIES.includes(difficulty)) {
      return res.status(400).json({ error: "Invalid difficulty" });
    }

    const sql = neon(process.env.DATABASE_URL!);
    const trimmedName = name.trim();

    const rows = await sql.query(
      `WITH inserted AS (
         INSERT INTO ballondtune (name, score, correct, total_rounds, date, mode, difficulty)
         VALUES ($1, $2, $3, $4, $5::date, $6, $7)
         RETURNING *
       )
       SELECT name, score, correct, total_rounds AS "totalRounds", date::text, mode, difficulty
       FROM ballondtune
       ORDER BY score DESC
       LIMIT 5`,
      [trimmedName, score, correct, totalRounds, date, mode, difficulty]
    );

    return res.status(200).json(rows);
  } catch (err) {
    console.error("Leaderboard submit error:", err);
    return res.status(500).json({ error: "Failed to submit score" });
  }
}
