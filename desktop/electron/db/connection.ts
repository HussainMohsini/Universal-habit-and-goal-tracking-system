import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { runMigrations } from "./migrations";

let db: Database.Database | null = null;
let dbPath: string | null = null;

export function getDbPath(): string {
  if (!dbPath) {
    throw new Error("Database not opened");
  }
  return dbPath;
}

export function openDatabase(filePath: string): Database.Database {
  if (db) {
    return db;
  }

  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  db = new Database(filePath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  runMigrations(db);
  dbPath = filePath;
  return db;
}

export function getDatabase(): Database.Database {
  if (!db) {
    throw new Error("Database not opened");
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
    dbPath = null;
  }
}

/** Test helper: open a fresh temp DB, replacing any open connection. */
export function openTestDatabase(filePath: string): Database.Database {
  closeDatabase();
  if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  const wal = `${filePath}-wal`;
  const shm = `${filePath}-shm`;
  if (fs.existsSync(wal)) fs.unlinkSync(wal);
  if (fs.existsSync(shm)) fs.unlinkSync(shm);
  return openDatabase(filePath);
}
