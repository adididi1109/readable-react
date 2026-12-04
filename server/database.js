
const { DatabaseSync } = require("node:sqlite");
const path = require("path");

const db = new DatabaseSync(
  path.join(__dirname, "readable.db")
);

db.exec("PRAGMA foreign_keys = ON");


// USERS TABLE

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    password TEXT NOT NULL,
    role TEXT NOT NULL DEFAULT 'user',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);


// TASKS TABLE

db.exec(`
  CREATE TABLE IF NOT EXISTS tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    title TEXT NOT NULL,
    description TEXT DEFAULT '',
    category TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'Pending'
      CHECK(status IN ('Pending', 'Completed')),
    date TEXT DEFAULT '',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,

    FOREIGN KEY (user_id)
      REFERENCES users(id)
      ON DELETE CASCADE
  )
`);

db.exec(`
  CREATE INDEX IF NOT EXISTS idx_tasks_user_id
  ON tasks(user_id)
`);

console.log("SQL DATABASE CONNECTED");
console.log("USERS TABLE CREATED");
console.log("TASKS TABLE CREATED");

module.exports = db;
