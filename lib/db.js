import { Pool } from "pg";

const globalForPostgres = globalThis;

const CREATE_NOTES_TABLE_SQL = `
  CREATE TABLE IF NOT EXISTS notes (
    id BIGSERIAL PRIMARY KEY,
    text VARCHAR(240) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT notes_text_not_blank CHECK (length(trim(text)) > 0)
  )
`;

export function getPool() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not configured.");
  }

  if (!globalForPostgres.postgresPool) {
    globalForPostgres.postgresPool = new Pool({
      connectionString: process.env.DATABASE_URL,
      max: 5,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 5_000,
    });
  }

  return globalForPostgres.postgresPool;
}

/**
 * Create the table once for this Node.js process. The promise is shared by
 * concurrent requests and cleared after failure so a later request can retry.
 */
export function ensureNotesTable() {
  if (!globalForPostgres.notesTablePromise) {
    globalForPostgres.notesTablePromise = getPool()
      .query(CREATE_NOTES_TABLE_SQL)
      .catch((error) => {
        globalForPostgres.notesTablePromise = null;
        throw error;
      });
  }

  return globalForPostgres.notesTablePromise;
}
