const fs = require('fs');
const path = require('path');
const initSqlJs = require('sql.js');
const { dbPath } = require('../config/config');

let db = null;

async function loadDb() {
  if (db) return db;

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const fileBuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  return db;
}

function saveDb() {
  const data = db.export();
  fs.writeFileSync(dbPath, Buffer.from(data));
}

function lastInsertedId() {
  const result = db.exec('SELECT last_insert_rowid() AS id');
  return result[0] ? result[0].values[0][0] : 0;
}

async function run(sql, params = []) {
  await loadDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);

  while (stmt.step()) {
    // Run statements may not return rows, but step is required for execution.
  }

  stmt.free();
  const id = lastInsertedId();
  const changes = db.getRowsModified();

  saveDb();

  return { id, changes };
}

async function get(sql, params = []) {
  await loadDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);

  const row = stmt.step() ? stmt.getAsObject() : undefined;
  stmt.free();
  return row;
}

async function all(sql, params = []) {
  await loadDb();
  const stmt = db.prepare(sql);
  stmt.bind(params);

  const rows = [];
  while (stmt.step()) {
    rows.push(stmt.getAsObject());
  }

  stmt.free();
  return rows;
}

async function initDb() {
  await loadDb();

  await run(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await run(`
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      field_name TEXT NOT NULL,
      sport_type TEXT NOT NULL,
      reservation_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      player_count INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed',
      notes TEXT,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id)
    )
  `);
}

module.exports = {
  run,
  get,
  all,
  initDb
};
