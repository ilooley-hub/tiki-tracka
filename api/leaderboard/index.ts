import type { VercelRequest, VercelResponse } from "@vercel/node";
import { neon } from "@neondatabase/serverless";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const sql = neon(process.env.DATABASE_URL!);
    const tab = (req.query.tab as string) || "all";
    const limit = Math.min(Number(req.query.limit) || 20, 100);

    let rows;

    switch (tab) {
      case "daily": {
        const date = (req.query.date as string) || new Date().toISOString().split("T")[0];
        rows = await sql.query(
          `SELECT name, score, correct, total_rounds AS "totalRounds", date::text, mode, difficulty
           FROM ballondtune
           WHERE date = $1
           ORDER BY score DESC
           LIMIT $2`,
          [date, limit]
        );
        break;
      }
      case "weekly": {
        rows = await sql.query(
          `SELECT name, score, correct, total_rounds AS "totalRounds", date::text, mode, difficulty
           FROM ballondtune
           WHERE date >= CURRENT_DATE - INTERVAL '7 days'
           ORDER BY score DESC
           LIMIT $1`,
          [limit]
        );
        break;
      }
      default: {
        rows = await sql.query(
          `SELECT name, score, correct, total_rounds AS "totalRounds", date::text, mode, difficulty
           FROM ballondtune
           ORDER BY score DESC
           LIMIT $1`,
          [limit]
        );
      }
    }

    res.setHeader("Cache-Control", "s-maxage=10, stale-while-revalidate=30");
    return res.status(200).json(rows);
  } catch (err) {
    console.error("Leaderboard GET error:", err);
    return res.status(500).json({ error: "Failed to fetch leaderboard" });
  }
}
