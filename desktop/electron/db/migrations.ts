import type Database from "better-sqlite3";

export interface Migration {
  id: number;
  name: string;
  up: (db: Database.Database) => void;
}

export const migrations: Migration[] = [
  {
    id: 1,
    name: "initial_schema",
    up(db) {
      db.exec(`
        CREATE TABLE IF NOT EXISTS plans (
          id TEXT PRIMARY KEY NOT NULL,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          type TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('active','paused','archived')),
          start_date TEXT NOT NULL,
          end_date TEXT,
          schedule_json TEXT NOT NULL,
          color TEXT NOT NULL,
          created_at TEXT NOT NULL,
          updated_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS tasks (
          id TEXT PRIMARY KEY NOT NULL,
          plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          description TEXT NOT NULL DEFAULT '',
          active INTEGER NOT NULL DEFAULT 1,
          order_index INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS activity_logs (
          id TEXT PRIMARY KEY NOT NULL,
          plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
          task_id TEXT NOT NULL REFERENCES tasks(id) ON DELETE CASCADE,
          date TEXT NOT NULL,
          status TEXT NOT NULL CHECK (status IN ('pending','completed','skipped','overdue')),
          note TEXT NOT NULL DEFAULT '',
          completed_at TEXT,
          updated_at TEXT NOT NULL,
          UNIQUE(task_id, date)
        );

        CREATE TABLE IF NOT EXISTS milestones (
          id TEXT PRIMARY KEY NOT NULL,
          plan_id TEXT NOT NULL REFERENCES plans(id) ON DELETE CASCADE,
          title TEXT NOT NULL,
          target_date TEXT,
          target_value REAL,
          current_value REAL,
          unit TEXT NOT NULL DEFAULT '',
          completed INTEGER NOT NULL DEFAULT 0,
          created_at TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_tasks_plan ON tasks(plan_id);
        CREATE INDEX IF NOT EXISTS idx_logs_plan_date ON activity_logs(plan_id, date);
        CREATE INDEX IF NOT EXISTS idx_logs_task_date ON activity_logs(task_id, date);
        CREATE INDEX IF NOT EXISTS idx_milestones_plan ON milestones(plan_id);
      `);
    },
  },
];

export function runMigrations(db: Database.Database): number {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id INTEGER PRIMARY KEY NOT NULL,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const applied = new Set(
    db
      .prepare(`SELECT id FROM schema_migrations`)
      .all()
      .map((row) => (row as { id: number }).id),
  );

  const insert = db.prepare(
    `INSERT INTO schema_migrations (id, name, applied_at) VALUES (?, ?, ?)`,
  );

  let count = 0;
  const apply = db.transaction(() => {
    for (const migration of migrations) {
      if (applied.has(migration.id)) continue;
      migration.up(db);
      insert.run(migration.id, migration.name, new Date().toISOString());
      count += 1;
    }
  });
  apply();
  return count;
}
