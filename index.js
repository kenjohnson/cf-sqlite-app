const http = require("http");
const url = require("url");
const path = require("path");
const sqlite3 = require("sqlite3").verbose();

const dbPath = path.join(__dirname, "data", "app.db");

function withDb(callback) {
  const db = new sqlite3.Database(dbPath);
  callback(db);
  db.close();
}

const server = http.createServer((req, res) => {
  const parsed = url.parse(req.url, true);
  const { pathname, query } = parsed;

  // CORS / JSON headers for simplicity
  res.setHeader("Content-Type", "application/json; charset=utf-8");

  if (req.method === "GET" && pathname === "/notes") {
    // List all notes
    withDb((db) => {
      db.all("SELECT id, title, body, created_at FROM notes ORDER BY id DESC", [], (err, rows) => {
        if (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "Database error" }));
          return;
        }
        res.statusCode = 200;
        res.end(JSON.stringify(rows));
      });
    });
  } else if (req.method === "POST" && pathname === "/notes") {
    // Create a new note (read JSON body)
    let body = "";
    req.on("data", (chunk) => {
      body += chunk.toString();
    });
    req.on("end", () => {
      try {
        const data = JSON.parse(body || "{}");
        const title = data.title || "Untitled";
        const text = data.body || "";
        const createdAt = new Date().toISOString();

        withDb((db) => {
          db.run(
            "INSERT INTO notes (title, body, created_at) VALUES (?, ?, ?)",
            [title, text, createdAt],
            function (err) {
              if (err) {
                res.statusCode = 500;
                res.end(JSON.stringify({ error: "Failed to insert note" }));
                return;
              }
              res.statusCode = 201;
              res.end(JSON.stringify({ id: this.lastID, title, body: text, created_at: createdAt }));
            }
          );
        });
      } catch (e) {
        res.statusCode = 400;
        res.end(JSON.stringify({ error: "Invalid JSON" }));
      }
    });
  } else {
    res.statusCode = 404;
    res.end(JSON.stringify({ error: "Not found" }));
  }
});

const PORT = 3000;
server.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
