import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is missing. See the Database section in README.md.");
}

// Reused when `next dev` reloads this file, so connections don't pile up.
const globals = globalThis as { pool?: Pool };
const pool =
  globals.pool ?? new Pool({ connectionString: process.env.DATABASE_URL });
if (process.env.NODE_ENV !== "production") globals.pool = pool;

// Without a listener, losing an idle connection would stop the server.
if (pool.listenerCount("error") === 0) {
  pool.on("error", (error) => console.error("Database connection lost", error));
}

export const db = drizzle(pool, { schema });
