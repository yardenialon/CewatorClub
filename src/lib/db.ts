import "server-only";
import { Pool, types, type PoolClient } from "pg";

// Keep DATE as 'YYYY-MM-DD' strings (no timezone shifting) and bigint sums as numbers.
types.setTypeParser(1082, (v) => v);
types.setTypeParser(20, (v) => parseInt(v, 10));

import type { Queryable } from "./types";
export type { Queryable };

const globalForPg = globalThis as unknown as { __pnimaPool?: Pool };

export function getPool(): Pool {
  if (!globalForPg.__pnimaPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new Error("DATABASE_URL is not set. See .env.example.");
    globalForPg.__pnimaPool = new Pool({
      connectionString,
      max: Number(process.env.DATABASE_POOL_MAX ?? 5),
      ssl: process.env.DATABASE_SSL === "true" ? { rejectUnauthorized: false } : undefined,
    });
  }
  return globalForPg.__pnimaPool;
}

export const db: Queryable = {
  query: (text, params) => getPool().query(text, params as unknown[]) as never,
};

/** Run fn inside a single transaction. Rolls back on any thrown error. */
export async function tx<T>(fn: (client: Queryable) => Promise<T>): Promise<T> {
  const client: PoolClient = await getPool().connect();
  try {
    await client.query("begin");
    const result = await fn(client as unknown as Queryable);
    await client.query("commit");
    return result;
  } catch (err) {
    await client.query("rollback").catch(() => {});
    throw err;
  } finally {
    client.release();
  }
}
