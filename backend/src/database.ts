
import Database from "better-sqlite3";
import path from "path";

const dbPath = path.join(process.cwd(), "nexa.db");

const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

// Create memories table if it doesn't exist
db.exec(`
    CREATE TABLE IF NOT EXISTS memories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    original_transcript TEXT NOT NULL,
    people TEXT NOT NULL,
    projects TEXT NOT NULL,
    technologies TEXT NOT NULL DEFAULT '[]',
    facts TEXT NOT NULL,
    tasks TEXT NOT NULL,
    events TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );
`);

const columns = db.prepare("PRAGMA table_info(memories)").all() as {
    name: string;
}[];

if (!columns.some((column) => column.name === "technologies")) {
    db.exec(`
    ALTER TABLE memories
    ADD COLUMN technologies TEXT NOT NULL DEFAULT '[]'
  `);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    reminder_at TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pending',
    memory_id INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (memory_id) REFERENCES memories(id)
  );
`);

export default db;
