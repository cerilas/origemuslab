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

const TRANSIENT_DB_CODES = new Set([
  "ECONNREFUSED",
  "ENOTFOUND",
  "ECONNRESET",
  "ETIMEDOUT",
  "57P03",
  "57P01",
]);

function resolveConnectionString(): string | undefined {
  const direct = (
    process.env.DATABASE_URL ||
    process.env.DATABASE_PRIVATE_URL ||
    process.env.DATABASE_PUBLIC_URL ||
    process.env.POSTGRES_URL ||
    ""
  ).trim();
  if (direct) return direct;

  const host = (process.env.PGHOST || "").trim();
  const db = (process.env.PGDATABASE || "").trim();
  if (host && db) {
    const user = encodeURIComponent(process.env.PGUSER || "postgres");
    const pass = encodeURIComponent(process.env.PGPASSWORD || "");
    const port = (process.env.PGPORT || "5432").trim();
    return `postgresql://${user}:${pass}@${host}:${port}/${db}`;
  }
  return undefined;
}

function shouldUseSsl(
  connectionString: string
): boolean | { rejectUnauthorized: boolean } {
  if (process.env.PGSSLMODE === "disable") return false;
  if (process.env.PGSSLMODE === "require") return { rejectUnauthorized: false };
  try {
    const parsed = new URL(connectionString);
    const sslMode = parsed.searchParams.get("sslmode");
    if (sslMode === "disable") return false;
    if (
      sslMode === "require" ||
      sslMode === "verify-ca" ||
      sslMode === "verify-full" ||
      sslMode === "prefer"
    ) {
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

function stripSslModeParam(connectionString: string): string {
  try {
    const parsed = new URL(connectionString);
    parsed.searchParams.delete("sslmode");
    parsed.searchParams.delete("uselibpqcompat");
    return parsed.toString();
  } catch {
    return connectionString;
  }
}

export function getDbDiagnostics(): {
  hasDatabaseUrl: boolean;
  host: string | null;
  sslMode: string;
} {
  const conn = resolveConnectionString();
  if (!conn) {
    return { hasDatabaseUrl: false, host: null, sslMode: "none" };
  }
  try {
    const parsed = new URL(conn);
    const ssl = shouldUseSsl(conn);
    return {
      hasDatabaseUrl: true,
      host: parsed.hostname || null,
      sslMode: ssl ? "tls-no-verify" : "disabled",
    };
  } catch {
    return { hasDatabaseUrl: true, host: "unparsed", sslMode: "unknown" };
  }
}

function getPool(): Pool {
  if (!globalForDb.__pgPool) {
    const rawUrl = resolveConnectionString();
    if (!rawUrl) {
      throw new Error("DATABASE_URL environment variable is required.");
    }
    const pool = new Pool({
      connectionString: stripSslModeParam(rawUrl),
      ssl: shouldUseSsl(rawUrl),
      max: 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 8_000,
    });
    pool.on("error", (err) => {
      console.error("[pg pool error]", err);
    });
    globalForDb.__pgPool = pool;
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

function isTransientDbError(error: unknown): boolean {
  const code = (error as { code?: string } | null)?.code;
  return Boolean(code && TRANSIENT_DB_CODES.has(code));
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function isUsingPglite(): boolean {
  return !resolveConnectionString() && process.env.NODE_ENV !== "production";
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  text: string,
  params: unknown[] = []
): Promise<QueryResult<T>> {
  const conn = resolveConnectionString();
  if (conn) {
    const pool = getPool();
    try {
      const res = await pool.query<T>(text, params);
      return { rows: res.rows, rowCount: res.rowCount };
    } catch (err) {
      if (isTransientDbError(err)) {
        await sleep(600);
        const res = await pool.query<T>(text, params);
        return { rows: res.rows, rowCount: res.rowCount };
      }
      throw err;
    }
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is not configured in production.");
  }

  const pgLite = await getPglite();
  const res = await pgLite.query<T>(text, params);
  return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
}

export async function execRaw(sql: string): Promise<void> {
  const conn = resolveConnectionString();
  if (conn) {
    const pool = getPool();
    try {
      await pool.query(sql);
    } catch (err) {
      if (isTransientDbError(err)) {
        await sleep(600);
        await pool.query(sql);
        return;
      }
      throw err;
    }
    return;
  }
  if (process.env.NODE_ENV === "production") {
    throw new Error("DATABASE_URL is not configured in production.");
  }
  const pgLite = await getPglite();
  await pgLite.exec(sql);
}
