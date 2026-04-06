import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'path';

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (!db) throw new Error('Database not initialized. Call initDb() first.');
  return db;
}

export function initDb(): void {
  const dbPath = path.join(app.getPath('userData'), 'gobbleflop.db');
  db = new Database(dbPath);

  // Performance settings for SQLite
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');

  runMigrations();
}

function runMigrations(): void {
  const migrationsDir = path.join(__dirname, '../../src/main/database/migrations');

  // In production, migrations are bundled differently
  // Try multiple possible paths
  const possiblePaths = [
    migrationsDir,
    path.join(__dirname, '../src/main/database/migrations'),
    path.join(__dirname, 'migrations'),
  ];

  // Create migrations tracking table
  db.exec(`
    CREATE TABLE IF NOT EXISTS _migrations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      applied_at TEXT NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // Read migration SQL from inline source since bundling makes file paths unreliable
  const applied = new Set(
    db.prepare('SELECT name FROM _migrations').all().map((r: any) => r.name)
  );

  // Run migrations inline to avoid file path issues with Vite bundling
  const migrations = getInlineMigrations();

  for (const { name, sql } of migrations) {
    if (applied.has(name)) continue;
    const applyMigration = db.transaction(() => {
      db!.exec(sql);
      db!.prepare('INSERT INTO _migrations (name) VALUES (?)').run(name);
    });
    applyMigration();
    console.log(`Migration applied: ${name}`);
  }
}

function getInlineMigrations() {
  return [
    {
      name: '001_initial',
      sql: `
        CREATE TABLE IF NOT EXISTS user_profile (
          id            INTEGER PRIMARY KEY CHECK (id = 1),
          display_name  TEXT,
          date_of_birth TEXT,
          gender        TEXT,
          height_cm     REAL,
          activity_level TEXT DEFAULT 'moderate',
          theme         TEXT NOT NULL DEFAULT 'dark',
          unit_system   TEXT NOT NULL DEFAULT 'imperial',
          created_at    TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at    TEXT NOT NULL DEFAULT (datetime('now'))
        );

        INSERT OR IGNORE INTO user_profile (id) VALUES (1);

        CREATE TABLE IF NOT EXISTS foods (
          id              INTEGER PRIMARY KEY AUTOINCREMENT,
          name            TEXT NOT NULL,
          brand           TEXT,
          serving_size    REAL NOT NULL DEFAULT 1,
          serving_unit    TEXT NOT NULL DEFAULT 'serving',
          calories        REAL NOT NULL DEFAULT 0,
          protein_g       REAL NOT NULL DEFAULT 0,
          carbs_g         REAL NOT NULL DEFAULT 0,
          fat_g           REAL NOT NULL DEFAULT 0,
          fiber_g         REAL DEFAULT 0,
          sugar_g         REAL DEFAULT 0,
          sodium_mg       REAL DEFAULT 0,
          is_favorite     INTEGER NOT NULL DEFAULT 0,
          source          TEXT NOT NULL DEFAULT 'manual',
          external_id     TEXT,
          created_at      TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_foods_name ON foods(name);
        CREATE INDEX IF NOT EXISTS idx_foods_favorite ON foods(is_favorite) WHERE is_favorite = 1;

        CREATE TABLE IF NOT EXISTS food_log (
          id              INTEGER PRIMARY KEY AUTOINCREMENT,
          food_id         INTEGER,
          date            TEXT NOT NULL,
          meal_type       TEXT NOT NULL,
          food_name       TEXT NOT NULL,
          servings        REAL NOT NULL DEFAULT 1,
          calories        REAL NOT NULL DEFAULT 0,
          protein_g       REAL NOT NULL DEFAULT 0,
          carbs_g         REAL NOT NULL DEFAULT 0,
          fat_g           REAL NOT NULL DEFAULT 0,
          fiber_g         REAL DEFAULT 0,
          sugar_g         REAL DEFAULT 0,
          sodium_mg       REAL DEFAULT 0,
          notes           TEXT,
          logged_at       TEXT NOT NULL DEFAULT (datetime('now')),
          created_at      TEXT NOT NULL DEFAULT (datetime('now')),
          FOREIGN KEY (food_id) REFERENCES foods(id) ON DELETE SET NULL
        );

        CREATE INDEX IF NOT EXISTS idx_food_log_date ON food_log(date);
        CREATE INDEX IF NOT EXISTS idx_food_log_date_meal ON food_log(date, meal_type);

        CREATE TABLE IF NOT EXISTS weight_log (
          id          INTEGER PRIMARY KEY AUTOINCREMENT,
          date        TEXT NOT NULL UNIQUE,
          weight_kg   REAL NOT NULL,
          notes       TEXT,
          created_at  TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_weight_log_date ON weight_log(date);

        CREATE TABLE IF NOT EXISTS exercise_log (
          id                INTEGER PRIMARY KEY AUTOINCREMENT,
          date              TEXT NOT NULL,
          exercise_type     TEXT NOT NULL,
          exercise_name     TEXT NOT NULL,
          duration_minutes  REAL,
          calories_burned   REAL,
          distance_km       REAL,
          notes             TEXT,
          created_at        TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE INDEX IF NOT EXISTS idx_exercise_log_date ON exercise_log(date);

        CREATE TABLE IF NOT EXISTS goals (
          id              INTEGER PRIMARY KEY AUTOINCREMENT,
          goal_type       TEXT NOT NULL,
          target_value    REAL NOT NULL,
          is_active       INTEGER NOT NULL DEFAULT 1,
          created_at      TEXT NOT NULL DEFAULT (datetime('now')),
          updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
        );

        CREATE TABLE IF NOT EXISTS daily_summary (
          date                TEXT PRIMARY KEY,
          total_calories      REAL NOT NULL DEFAULT 0,
          total_protein_g     REAL NOT NULL DEFAULT 0,
          total_carbs_g       REAL NOT NULL DEFAULT 0,
          total_fat_g         REAL NOT NULL DEFAULT 0,
          exercise_calories   REAL NOT NULL DEFAULT 0,
          exercise_minutes    REAL NOT NULL DEFAULT 0,
          net_calories        REAL NOT NULL DEFAULT 0,
          updated_at          TEXT NOT NULL DEFAULT (datetime('now'))
        );
      `,
    },
  ];
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
  }
}
