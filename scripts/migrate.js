// scripts/migrate.js
// Run with: node scripts/migrate.js
// Reads DATABASE_URL from .env.local automatically

const { neon } = require("@neondatabase/serverless");
const fs = require("fs");
const path = require("path");

// Manually parse .env.local without requiring dotenv
const envPath = path.join(__dirname, "../.env.local");
if (fs.existsSync(envPath)) {
  const lines = fs.readFileSync(envPath, "utf-8").split("\n");
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const value = trimmed
      .slice(eqIdx + 1)
      .trim()
      .replace(/^["']|["']$/g, "");
    if (!(key in process.env)) process.env[key] = value;
  }
}

// Execute a raw SQL string via the neon tagged-template API
function rawSql(sql, query) {
  // sql`string` is equivalent to sql(["string"])
  return sql([query]);
}

async function migrate() {
  if (!process.env.DATABASE_URL) {
    console.error("❌ DATABASE_URL is not set in .env.local");
    process.exit(1);
  }

  const sql = neon(process.env.DATABASE_URL);

  console.log("🚀 Running database migration...");

  try {
    // 1. Drop existing tables in reverse dependency order (safe re-run)
    console.log("  → Dropping existing tables...");
    const drops = [
      "DROP TABLE IF EXISTS owner_earnings CASCADE",
      "DROP TABLE IF EXISTS alerts CASCADE",
      "DROP TABLE IF EXISTS feedback CASCADE",
      "DROP TABLE IF EXISTS bookings CASCADE",
      "DROP TABLE IF EXISTS buses CASCADE",
      "DROP TABLE IF EXISTS routes CASCADE",
      "DROP TABLE IF EXISTS users CASCADE",
    ];
    for (const drop of drops) {
      await rawSql(sql, drop);
    }

    // 2. Read and execute schema
    const schemaPath = path.join(__dirname, "schema.sql");
    const schema = fs.readFileSync(schemaPath, "utf-8");
    console.log("  → Creating tables...");

    // Split on semicolons, skip empty lines and comment-only lines
    const statements = schema
      .split(";")
      .map((s) => s.trim())
      .filter((s) => {
        if (!s) return false;
        // Remove lines that are ONLY comments
        const nonComment = s
          .split("\n")
          .filter((l) => !l.trim().startsWith("--"))
          .join("\n")
          .trim();
        return nonComment.length > 0;
      });

    for (const statement of statements) {
      await rawSql(sql, statement);
    }

    console.log("✅ Migration completed successfully!");
    console.log(
      "📊 Tables: users, routes, buses, bookings, feedback, alerts, owner_earnings"
    );
    console.log("🌱 Seed data: 8 Sri Lanka routes inserted");
  } catch (error) {
    console.error("❌ Migration failed:", error.message ?? error);
    process.exit(1);
  }
}

migrate();
