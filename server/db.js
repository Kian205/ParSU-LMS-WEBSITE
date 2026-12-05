import pg from "pg";
import "dotenv/config";

if (!process.env.DATABASE_URL) {
  console.error("DATABASE_URL is missing. Copy .env.example to .env and fill it in.");
}

export const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false }, // Supabase requires an encrypted connection
  max: 3,                             // keep it small on serverless
});

// An idle connection can drop; log it instead of crashing the server
pool.on("error", (err) => console.error("Database pool error:", err));
