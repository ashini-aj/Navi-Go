import { neon } from "@neondatabase/serverless";

// Use a placeholder at build time; real queries will fail gracefully at runtime if DATABASE_URL is not set.
const sql = neon(process.env.DATABASE_URL ?? "postgresql://placeholder:placeholder@placeholder/placeholder");

export default sql;
