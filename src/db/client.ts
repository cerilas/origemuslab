import { Pool, type QueryResultRow } from "pg";

export interface QueryResult<T extends QueryResultRow = QueryResultRow> {
  rows: T[];
  rowCount: number | null;
}

type PGliteInstance = {
  query: <T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[]
  ) => Promise<{ rows: T[]; affectedRows?: number }>;
  exec: (sql: string) => Promise<unknown>;
};

const globalForDb = globalThis as unknown as {
  __pgPool?: Pool;
  __pglite?: Promise<PGliteInstance>;
};

function shouldUseSsl(connectionString: string): boolean | { rejectUnauthorized: boolean } {
  if (process.env.PGSSLMODE === "disable") return false;
  if (process.env.PGSSLMODE === "require") return { rejectUnauthorized: false };
  try {
    const parsed = new URL(connectionString);
    const sslMode = parsed.searchParams.get("sslmode");
    if (sslMode === "disable") return false;
    if (sslMode === "require" || sslMode === "verify-ca" || sslMode === "verify-full") {
      return { rejectUnauthorized: false };
    }
    const host = parsed.hostname.toLowerCase();
    if (
      host === "localhost" ||
      host === "127.0.0.1" ||
      host.endsWith(".internal") ||
      host === "postgres"
    ) {
      return false;
    }
    return { rejectUnauthorized: false };
  } catch {
    return false;
  }
}

function getPool(): Pool {
  if (!globalForDb.__pgPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error("DATABASE_URL environment variable is required.");
    }
    globalForDb.__pgPool = new Pool({
      connectionString,
      ssl: shouldUseSsl(connectionString),
      max: 10,
      idleTimeoutMillis: 30_000,
    });
  }
  return globalForDb.__pgPool;
}

async function getPglite(): Promise<PGliteInstance> {
  if (!globalForDb.__pglite) {
    globalForDb.__pglite = (async () => {
      const { PGlite } = await import("@electric-sql/pglite");
      const dataDir = process.env.PGLITE_DATA_DIR || ".local-pgdata";
      const instance = new PGlite(dataDir);
      await instance.waitReady;
      return instance as unknown as PGliteInstance;
    })();
  }
  return globalForDb.__pglite;
}

export function isUsingPglite(): boolean {
  return !process.env.DATABASE_URL && process.env.NODE_ENV !== "production";
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  if (process.env.DATABASE_URL) {
    const pool = getPool();
    const res = await pool.query<T>(text, params);
    return { rows: res.rows, rowCount: res.rowCount };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is not configured in production.");
  }

  const pgLite = await getPglite();
  const res = await pgLite.query<T>(text, params);
  return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
}

export async function execRaw(sql: string): Promise<void> {
  if (process.env.DATABASE_URL) {
    const pool = getPool();
    await pool.query(sql);
    return;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is not configured in production.");
  }
  const pgLite = await getPglite();
  await pgLite.exec(sql);
}
