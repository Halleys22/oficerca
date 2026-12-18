import { AsyncLocalStorage } from "node:async_hooks";
import { randomUUID } from "node:crypto";
import { DatabaseSync, type SQLInputValue } from "node:sqlite";
import { mkdirSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { setTimeout as delay } from "node:timers/promises";
import {
  createClient,
  type Client,
  type InValue,
  type Row,
  type Transaction,
} from "@libsql/client/web";

const migrationDirectory = () => path.join(process.cwd(), "migrations");
const schemaMigrations =
  "CREATE TABLE IF NOT EXISTS schema_migrations (name TEXT PRIMARY KEY, applied_at INTEGER NOT NULL)";

function migrationNames() {
  return readdirSync(migrationDirectory())
    .filter((name) => name.endsWith(".sql"))
    .sort();
}

function migrationSql(name: string) {
  return readFileSync(path.join(migrationDirectory(), name), "utf8");
}

export function openDatabase(filename: string) {
  if (filename !== ":memory:") mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec("PRAGMA foreign_keys=ON; PRAGMA journal_mode=WAL; PRAGMA busy_timeout=5000;");
  db.exec(schemaMigrations);
  for (const name of migrationNames()) {
    db.exec("BEGIN IMMEDIATE");
    try {
      // Check under the write lock: simultaneous first starts cannot apply a migration twice.
      if (!db.prepare("SELECT name FROM schema_migrations WHERE name=?").get(name)) {
        db.exec(migrationSql(name));
        db.prepare("INSERT INTO schema_migrations VALUES (?,?)").run(name, Date.now());
      }
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  }
  return db;
}

type TransactionConnection =
  { kind: "local"; db: DatabaseSync } | { kind: "remote"; db: Transaction };

const globalDb = globalThis as unknown as {
  oficercaDb?: DatabaseSync;
  oficercaDbQueue?: Promise<void>;
  oficercaDbContext?: AsyncLocalStorage<TransactionConnection>;
  oficercaRemoteDb?: Promise<Client>;
};
const context = (globalDb.oficercaDbContext ??= new AsyncLocalStorage<TransactionConnection>());

export function remoteDatabaseEnabled() {
  const url = process.env.TURSO_DATABASE_URL;
  const token = process.env.TURSO_AUTH_TOKEN;
  if ((!url || !token) && (process.env.VERCEL === "1" || url || token)) {
    throw new Error(
      "Configura TURSO_DATABASE_URL y TURSO_AUTH_TOKEN para habilitar la base de datos remota.",
    );
  }
  return Boolean(url && token);
}

export function database() {
  if (remoteDatabaseEnabled())
    throw new Error("La conexión SQLite directa solo está disponible en local.");
  return (globalDb.oficercaDb ??= openDatabase(process.env.DATABASE_PATH || "./data/oficerca.db"));
}

async function localExclusive<T>(fn: () => T | Promise<T>): Promise<T> {
  const preceding = globalDb.oficercaDbQueue;
  let release!: () => void;
  globalDb.oficercaDbQueue = new Promise((resolve) => {
    release = resolve;
  });
  await preceding;
  try {
    return await fn();
  } finally {
    release();
  }
}

async function remoteWrite<T>(client: Client, fn: (tx: Transaction) => Promise<T>): Promise<T> {
  const timeout = Date.now() + 5_000;
  let pause = 25;
  for (;;) {
    let tx: Transaction | undefined;
    try {
      tx = await client.transaction("write");
      // libSQL starts BEGIN IMMEDIATE on the first statement. Acquire the write lock
      // before running application code so retrying contention cannot repeat a mutation.
      await tx.execute("SELECT 1");
    } catch (error) {
      tx?.close();
      const code = error instanceof Error && "code" in error ? String(error.code) : "";
      if (!/^(SQLITE_BUSY|SQLITE_LOCKED)(_|$)/.test(code) || Date.now() >= timeout) throw error;
      await delay(pause);
      pause = Math.min(250, pause * 2);
      continue;
    }
    try {
      const result = await fn(tx);
      await tx.commit();
      return result;
    } catch (error) {
      await tx.rollback().catch(() => undefined);
      throw error;
    } finally {
      tx.close();
    }
  }
}

async function openRemote() {
  const url = process.env.TURSO_DATABASE_URL!.replace(/^libsql:\/\//, "https://");
  if (new URL(url).protocol !== "https:")
    throw new Error("La base de datos remota requiere HTTPS.");
  const client = createClient({
    url,
    authToken: process.env.TURSO_AUTH_TOKEN,
    intMode: "number",
  });
  try {
    const names = migrationNames();
    const foreignKeys = await client.execute("PRAGMA foreign_keys");
    if (foreignKeys.rows[0]?.foreign_keys !== 1) {
      throw new Error("La base de datos remota debe validar las claves foráneas.");
    }
    // Warm deployments need only a read. New databases lock before checking and
    // applying migrations, so parallel cold starts cannot apply one twice.
    const initialized = await client.execute(
      "SELECT name FROM sqlite_schema WHERE name='schema_migrations' AND type='table'",
    );
    if (initialized.rows.length) {
      const applied = await client.execute("SELECT name FROM schema_migrations");
      const namesApplied = new Set(applied.rows.map((row) => row.name));
      if (names.every((name) => namesApplied.has(name))) return client;
    }
    await remoteWrite(client, async (tx) => {
      await tx.execute(schemaMigrations);
      for (const name of names) {
        const applied = await tx.execute({
          sql: "SELECT name FROM schema_migrations WHERE name=?",
          args: [name],
        });
        if (applied.rows.length) continue;
        // Keep trigger bodies intact. Executing a split on semicolons breaks their SQL.
        await tx.executeMultiple(migrationSql(name));
        await tx.execute({
          sql: "INSERT INTO schema_migrations VALUES (?,?)",
          args: [name, Date.now()],
        });
      }
    });
    return client;
  } catch (error) {
    client.close();
    throw error;
  }
}

function remoteDatabase() {
  return (globalDb.oficercaRemoteDb ??= openRemote().catch((error: unknown) => {
    globalDb.oficercaRemoteDb = undefined;
    throw error;
  }));
}

export async function migrateDatabase() {
  if (remoteDatabaseEnabled()) await remoteDatabase();
  else await localExclusive(database);
}

function toRemote(value: SQLInputValue): InValue {
  if (ArrayBuffer.isView(value)) {
    const bytes = new Uint8Array(value.buffer, value.byteOffset, value.byteLength);
    return Uint8Array.from(bytes).buffer;
  }
  return value;
}

function remoteRow<T>(row: Row): T {
  // libSQL also presents indexed aliases on each row. Serialize named columns only.
  return Object.fromEntries(
    Object.entries(row).map(([name, value]) => [
      name,
      value instanceof ArrayBuffer ? new Uint8Array(value) : value,
    ]),
  ) as T;
}

async function query<T>(
  local: (db: DatabaseSync) => T,
  remote: (db: Client | Transaction) => Promise<T>,
) {
  const tx = context.getStore();
  if (tx) return tx.kind === "local" ? local(tx.db) : remote(tx.db);
  if (remoteDatabaseEnabled()) return remote(await remoteDatabase());
  return localExclusive(() => local(database()));
}

// Normalize both SQLite drivers before crossing the server component boundary.
export function all<T>(sql: string, ...params: SQLInputValue[]): Promise<T[]> {
  return query(
    (db) =>
      db
        .prepare(sql)
        .all(...params)
        .map((row) => ({ ...row }) as T),
    async (db) =>
      (await db.execute({ sql, args: params.map(toRemote) })).rows.map((row) => remoteRow<T>(row)),
  );
}

export function one<T>(sql: string, ...params: SQLInputValue[]): Promise<T | undefined> {
  return query(
    (db) => {
      const row = db.prepare(sql).get(...params);
      return row ? ({ ...row } as T) : undefined;
    },
    async (db) => {
      const { rows } = await db.execute({ sql, args: params.map(toRemote) });
      return rows[0] ? remoteRow<T>(rows[0]) : undefined;
    },
  );
}

type MutationResult = { changes: number | bigint; lastInsertRowid: number | bigint | undefined };

export function run(sql: string, ...params: SQLInputValue[]): Promise<MutationResult> {
  return query<MutationResult>(
    (db) => db.prepare(sql).run(...params),
    async (db) => {
      const result = await db.execute({ sql, args: params.map(toRemote) });
      return { changes: result.rowsAffected, lastInsertRowid: result.lastInsertRowid };
    },
  );
}

export async function transaction<T>(fn: () => T | Promise<T>): Promise<T> {
  if (context.getStore()) throw new Error("No se pueden anidar transacciones.");
  if (remoteDatabaseEnabled()) {
    return remoteWrite(await remoteDatabase(), async (db) =>
      context.run({ kind: "remote", db }, fn),
    );
  }
  return localExclusive(async () => {
    const db = database();
    db.exec("BEGIN IMMEDIATE");
    try {
      const result = await context.run({ kind: "local", db }, fn);
      db.exec("COMMIT");
      return result;
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  });
}

export const id = () => randomUUID();
