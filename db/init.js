const path = require("path");
const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");

const dbPath = path.join(__dirname, "..", "data", "app.db");

// Make sure data directory exists
const dataDir = path.join(__dirname, "..", "data");
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  // Example table: notes
  db.run(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      created_at TEXT NOT NULL
    )
  `);
});

db.close(() => {
  console.log("Database initialized at:", dbPath);
});