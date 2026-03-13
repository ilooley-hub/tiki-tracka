import { neon } from "@neondatabase/serverless";

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error("DATABASE_URL not set");
  process.exit(1);
}

const sql = neon(DATABASE_URL);

async function setup() {
  console.log("Creating ballondtune table...");

  await sql`
    CREATE TABLE IF NOT EXISTS ballondtune (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      score INTEGER NOT NULL,
      correct INTEGER NOT NULL,
      total_rounds INTEGER NOT NULL,
      difficulty TEXT NOT NULL DEFAULT 'sunday-league',
      date DATE NOT NULL DEFAULT CURRENT_DATE,
      mode TEXT NOT NULL DEFAULT 'daily',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `;

  await sql`CREATE INDEX IF NOT EXISTS idx_ballondtune_score ON ballondtune (score DESC)`;
  await sql`CREATE INDEX IF NOT EXISTS idx_ballondtune_date ON ballondtune (date)`;

  console.log("Done! Ballon'd'Tune leaderboard is ready.");

  const count = await sql`SELECT COUNT(*) FROM ballondtune`;
  console.log("Current entries:", count[0].count);
}

setup().catch(console.error);
