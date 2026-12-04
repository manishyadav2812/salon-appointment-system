const fs = require("fs");
const path = require("path");
const initSqlJs = require("sql.js");
const { DB_PATH, STATUSES } = require("./config");

let db;

const SEED_SERVICES = [
  ["Haircut & Styling", "A fresh cut and a polished style.", 45, 500],
  ["Hair Coloring", "Refresh your look with a professional color.", 90, 1800],
  ["Facial", "A relaxing cleanse and skin refresh.", 60, 1000],
  ["Manicure", "Nail shaping, cuticle care and polish.", 40, 600],
  ["Bridal Makeup", "A special-occasion makeup session.", 120, 3500],
  ["Hair Spa", "Nourishing treatment for softer, healthier hair.", 60, 1200]
];

/** Write the in-memory database back to disk. */
function save() {
  fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
  fs.writeFileSync(DB_PATH, Buffer.from(db.export()));
}

/** Run a SELECT and return all rows as objects. */
function rows(sql, params = []) {
  const stmt = db.prepare(sql);
  stmt.bind(params);
  const result = [];
  while (stmt.step()) result.push(stmt.getAsObject());
  stmt.free();
  return result;
}

/** Run a SELECT and return the first row (or null). */
function one(sql, params = []) {
  return rows(sql, params)[0] || null;
}

/** Run an INSERT/UPDATE/DELETE. Call save() afterwards to persist. */
function run(sql, params = []) {
  db.run(sql, params);
  const changes = db.getRowsModified();
  const lastInsertRowid = one("SELECT last_insert_rowid() AS id")?.id;
  return { changes, lastInsertRowid };
}

/** Load (or create) the database, create tables and seed default services. */
async function init() {
  const SQL = await initSqlJs();
  db = fs.existsSync(DB_PATH)
    ? new SQL.Database(new Uint8Array(fs.readFileSync(DB_PATH)))
    : new SQL.Database();

  const statusList = STATUSES.map((s) => `'${s}'`).join(", ");
  db.run(`
    CREATE TABLE IF NOT EXISTS services (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT NOT NULL,
      duration_minutes INTEGER NOT NULL,
      price REAL NOT NULL
    );
    CREATE TABLE IF NOT EXISTS appointments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      phone TEXT NOT NULL,
      service_id INTEGER NOT NULL,
      appointment_date TEXT NOT NULL,
      appointment_time TEXT NOT NULL,
      notes TEXT DEFAULT '',
      status TEXT NOT NULL DEFAULT 'Booked' CHECK(status IN (${statusList})),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(service_id) REFERENCES services(id)
    );
  `);

  if (Number(one("SELECT COUNT(*) AS count FROM services").count) === 0) {
    for (const item of SEED_SERVICES) {
      run("INSERT INTO services (name, description, duration_minutes, price) VALUES (?, ?, ?, ?)", item);
    }
  }
  save();
}

module.exports = { init, rows, one, run, save };
