const fs = require("node:fs");
const path = require("node:path");
const { Pool } = require("pg");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

async function main() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is missing. Copy .env.example to .env first.");
  }

  const pool = new Pool({ connectionString, max: 2 });

  try {
    const sql = fs.readFileSync(path.join(__dirname, "../db/init.sql"), "utf8");
    await pool.query(sql);
    console.log("PostgreSQL is ready: the notes table exists.");
  } finally {
    await pool.end();
  }
}

main().catch((error) => {
  console.error("Could not initialize the database:", error.message);
  process.exitCode = 1;
});
