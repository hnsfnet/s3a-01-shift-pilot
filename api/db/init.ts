import { db } from './connection.ts';

export function initDatabase(): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS stores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      address TEXT
    );

    CREATE TABLE IF NOT EXISTS positions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE
    );

    CREATE TABLE IF NOT EXISTS employees (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      store_id INTEGER NOT NULL REFERENCES stores(id),
      position_id INTEGER NOT NULL REFERENCES positions(id),
      available_slots TEXT NOT NULL DEFAULT '[]',
      weekly_hours_limit INTEGER NOT NULL DEFAULT 40
    );

    CREATE TABLE IF NOT EXISTS employee_skills (
      employee_id INTEGER NOT NULL REFERENCES employees(id),
      skill_id INTEGER NOT NULL REFERENCES skills(id),
      PRIMARY KEY (employee_id, skill_id)
    );

    CREATE TABLE IF NOT EXISTS shifts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      store_id INTEGER NOT NULL REFERENCES stores(id),
      date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      position_id INTEGER NOT NULL REFERENCES positions(id),
      employee_id INTEGER REFERENCES employees(id)
    );

    CREATE TABLE IF NOT EXISTS shift_skills (
      shift_id INTEGER NOT NULL REFERENCES shifts(id),
      skill_id INTEGER NOT NULL REFERENCES skills(id),
      PRIMARY KEY (shift_id, skill_id)
    );

    CREATE TABLE IF NOT EXISTS leave_requests (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      employee_id INTEGER NOT NULL REFERENCES employees(id),
      start_date TEXT NOT NULL,
      end_date TEXT NOT NULL,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      type TEXT NOT NULL CHECK(type IN ('annual','sick','personal')),
      reason TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
      created_at TEXT NOT NULL
    );
  `);
}
