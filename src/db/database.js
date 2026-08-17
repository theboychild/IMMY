// IMMY ELECTRONICS — SQLite Database via sql.js (WebAssembly SQLite — Persistent)
'use strict';

const initSqlJs = require('sql.js');
const fs        = require('fs');
const path      = require('path');
const { app }   = require('electron');
const bcrypt    = require('bcryptjs');

let db;
let dbPath;

const SCHEMA_STATEMENTS = [
  `CREATE TABLE IF NOT EXISTS users (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    username      TEXT    UNIQUE NOT NULL,
    password_hash TEXT    NOT NULL,
    full_name     TEXT    NOT NULL,
    role          TEXT    NOT NULL CHECK(role IN ('admin','salesman')),
    is_active     INTEGER NOT NULL DEFAULT 1,
    created_by    INTEGER,
    created_at    TEXT    DEFAULT (datetime('now','localtime'))
  );`,

  `CREATE TABLE IF NOT EXISTS products (
    id                  INTEGER PRIMARY KEY AUTOINCREMENT,
    name                TEXT    NOT NULL,
    category            TEXT    NOT NULL DEFAULT 'General Electronics',
    description         TEXT    DEFAULT '',
    cost_price          REAL    NOT NULL DEFAULT 0,
    selling_price       REAL    NOT NULL DEFAULT 0,
    stock_qty           REAL    NOT NULL DEFAULT 0,
    unit                TEXT    NOT NULL DEFAULT 'pcs',
    low_stock_threshold INTEGER NOT NULL DEFAULT 5,
    is_active           INTEGER NOT NULL DEFAULT 1,
    created_at          TEXT    DEFAULT (datetime('now','localtime')),
    updated_at          TEXT    DEFAULT (datetime('now','localtime'))
  );`,

  `CREATE TABLE IF NOT EXISTS sales (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    receipt_number TEXT    UNIQUE NOT NULL,
    salesman_id    INTEGER NOT NULL,
    salesman_name  TEXT    NOT NULL,
    total_amount   REAL    NOT NULL DEFAULT 0,
    total_cost     REAL    NOT NULL DEFAULT 0,
    profit         REAL    NOT NULL DEFAULT 0,
    payment_method TEXT    NOT NULL DEFAULT 'Cash',
    discount_amount REAL   NOT NULL DEFAULT 0,
    amount_tendered REAL   NOT NULL DEFAULT 0,
    change_due     REAL    NOT NULL DEFAULT 0,
    sale_date      TEXT    DEFAULT (date('now','localtime')),
    created_at     TEXT    DEFAULT (datetime('now','localtime')),
    FOREIGN KEY (salesman_id) REFERENCES users(id)
  );`,

  `CREATE TABLE IF NOT EXISTS sale_items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    sale_id      INTEGER NOT NULL,
    product_id   INTEGER,
    product_name TEXT    NOT NULL,
    qty          REAL    NOT NULL,
    unit_price   REAL    NOT NULL,
    unit_cost    REAL    NOT NULL DEFAULT 0,
    subtotal     REAL    NOT NULL,
    profit       REAL    NOT NULL DEFAULT 0,
    FOREIGN KEY (sale_id) REFERENCES sales(id)
  );`,

  `CREATE TABLE IF NOT EXISTS stock_additions (
    id             INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id     INTEGER NOT NULL,
    product_name   TEXT    NOT NULL,
    qty_added      REAL    NOT NULL,
    previous_stock REAL    NOT NULL DEFAULT 0,
    new_stock      REAL    NOT NULL DEFAULT 0,
    cost_price     REAL    NOT NULL,
    selling_price  REAL    NOT NULL,
    notes          TEXT    DEFAULT '',
    added_by       INTEGER NOT NULL,
    added_by_name  TEXT    NOT NULL,
    added_at       TEXT    DEFAULT (datetime('now','localtime'))
  );`,

  `CREATE TABLE IF NOT EXISTS returns (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    receipt_number   TEXT,
    product_id       INTEGER,
    product_name     TEXT    NOT NULL,
    qty              REAL    NOT NULL,
    reason           TEXT    NOT NULL,
    condition        TEXT    NOT NULL DEFAULT 'Resellable',
    returned_by      INTEGER NOT NULL,
    returned_by_name TEXT    NOT NULL,
    returned_at      TEXT    DEFAULT (datetime('now','localtime'))
  );`,

  `CREATE TABLE IF NOT EXISTS product_suggestions (
    id                INTEGER PRIMARY KEY AUTOINCREMENT,
    product_name      TEXT    NOT NULL,
    description       TEXT    DEFAULT '',
    suggested_by      INTEGER NOT NULL,
    suggested_by_name TEXT    NOT NULL,
    suggested_at      TEXT    DEFAULT (datetime('now','localtime')),
    status            TEXT    NOT NULL DEFAULT 'pending',
    admin_note        TEXT    DEFAULT ''
  );`,

  `CREATE TABLE IF NOT EXISTS audit_logs (
    id            INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id       INTEGER,
    user_name     TEXT,
    action        TEXT NOT NULL,
    details       TEXT DEFAULT '',
    created_at    TEXT DEFAULT (datetime('now','localtime'))
  );`,

  `CREATE TABLE IF NOT EXISTS debtors (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    customer_name    TEXT    NOT NULL,
    phone            TEXT    DEFAULT '',
    items_taken      TEXT    NOT NULL,
    total_amount     REAL    NOT NULL DEFAULT 0,
    amount_paid      REAL    NOT NULL DEFAULT 0,
    balance_owed     REAL    NOT NULL DEFAULT 0,
    status           TEXT    NOT NULL DEFAULT 'unpaid',
    notes            TEXT    DEFAULT '',
    created_by       INTEGER NOT NULL,
    created_by_name  TEXT    NOT NULL,
    created_at       TEXT    DEFAULT (datetime('now','localtime')),
    updated_at       TEXT    DEFAULT (datetime('now','localtime'))
  );`,

  `CREATE TABLE IF NOT EXISTS debtor_items (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    debtor_id    INTEGER NOT NULL,
    product_id   INTEGER,
    product_name TEXT    NOT NULL,
    qty          REAL    NOT NULL DEFAULT 1,
    unit_price   REAL    NOT NULL DEFAULT 0,
    subtotal     REAL    NOT NULL DEFAULT 0,
    FOREIGN KEY (debtor_id) REFERENCES debtors(id) ON DELETE CASCADE
  );`,

  `CREATE TABLE IF NOT EXISTS expenses (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    category         TEXT    NOT NULL,
    description      TEXT    NOT NULL,
    amount           REAL    NOT NULL DEFAULT 0,
    expense_date     TEXT    DEFAULT (date('now','localtime')),
    created_at       TEXT    DEFAULT (datetime('now','localtime')),
    recorded_by      INTEGER NOT NULL,
    recorded_by_name TEXT    NOT NULL,
    FOREIGN KEY (recorded_by) REFERENCES users(id)
  );`
];

function saveDb() {
  if (!db || !dbPath) return;
  try {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(dbPath, buffer);
  } catch (err) {
    console.error('[DB] Save error:', err.message);
  }
}

async function initDb() {
  const userDataDir = app.getPath('userData');
  if (!fs.existsSync(userDataDir)) {
    fs.mkdirSync(userDataDir, { recursive: true });
  }

  dbPath = path.join(userDataDir, 'immy_electronics.db');
  console.log('[DB] Database Path:', dbPath);

  const SQL = await initSqlJs();

  if (fs.existsSync(dbPath)) {
    const filebuffer = fs.readFileSync(dbPath);
    db = new SQL.Database(filebuffer);
    console.log('[DB] Loaded existing database from disk');
  } else {
    db = new SQL.Database();
    console.log('[DB] Created fresh database file');
  }

  // Execute schema statements
  for (const stmt of SCHEMA_STATEMENTS) {
    db.run(stmt);
  }

  // Column safety migrations for existing DB files
  try { db.run(`ALTER TABLE products ADD COLUMN supplier TEXT DEFAULT '';`); } catch(e){}
  try { db.run(`ALTER TABLE stock_additions ADD COLUMN previous_stock REAL NOT NULL DEFAULT 0;`); } catch(e){}
  try { db.run(`ALTER TABLE stock_additions ADD COLUMN new_stock REAL NOT NULL DEFAULT 0;`); } catch(e){}
  try { db.run(`ALTER TABLE stock_additions ADD COLUMN notes TEXT DEFAULT '';`); } catch(e){}
  try { db.run(`ALTER TABLE sales ADD COLUMN payment_method TEXT NOT NULL DEFAULT 'Cash';`); } catch(e){}
  try { db.run(`ALTER TABLE sales ADD COLUMN discount_amount REAL NOT NULL DEFAULT 0;`); } catch(e){}
  try { db.run(`ALTER TABLE sales ADD COLUMN amount_tendered REAL NOT NULL DEFAULT 0;`); } catch(e){}
  try { db.run(`ALTER TABLE sales ADD COLUMN change_due REAL NOT NULL DEFAULT 0;`); } catch(e){}
  try { db.run(`ALTER TABLE returns ADD COLUMN condition TEXT NOT NULL DEFAULT 'Resellable';`); } catch(e){}
  // debtor_items table migration (safe no-op if already exists)
  try { db.run(`CREATE TABLE IF NOT EXISTS debtor_items (id INTEGER PRIMARY KEY AUTOINCREMENT, debtor_id INTEGER NOT NULL, product_id INTEGER, product_name TEXT NOT NULL, qty REAL NOT NULL DEFAULT 1, unit_price REAL NOT NULL DEFAULT 0, subtotal REAL NOT NULL DEFAULT 0, FOREIGN KEY (debtor_id) REFERENCES debtors(id) ON DELETE CASCADE);`); } catch(e){}
  // expenses table migration (safe no-op if already exists)
  try { db.run(`CREATE TABLE IF NOT EXISTS expenses (id INTEGER PRIMARY KEY AUTOINCREMENT, category TEXT NOT NULL, description TEXT NOT NULL, amount REAL NOT NULL DEFAULT 0, expense_date TEXT DEFAULT (date('now','localtime')), created_at TEXT DEFAULT (datetime('now','localtime')), recorded_by INTEGER NOT NULL, recorded_by_name TEXT NOT NULL, FOREIGN KEY (recorded_by) REFERENCES users(id));`); } catch(e){}

  saveDb();

  // Seed default admin if no users exist
  const countRes = getDb().prepare('SELECT COUNT(*) AS c FROM users').get();
  console.log('[DB] Total users count on boot:', countRes.c);

  if (countRes.c === 0) {
    const hash = bcrypt.hashSync('admin123', 10);
    getDb().prepare(
      `INSERT INTO users (username, password_hash, full_name, role)
       VALUES (?, ?, ?, ?)`
    ).run('admin', hash, 'System Administrator', 'admin');
    console.log('[DB] Default admin seeded -> admin / admin123');
  }
}

// Track whether a manual transaction is in progress.
// While true, individual run() calls skip saveDb() so sql.js never loses
// the transaction context between statements.
let inTransaction = false;

function getDb() {
  return {
    prepare(sql) {
      return {
        get(...params) {
          const stmt = db.prepare(sql);
          stmt.bind(params);
          let row = null;
          if (stmt.step()) {
            row = stmt.getAsObject();
          }
          stmt.free();
          return row;
        },

        all(...params) {
          const stmt = db.prepare(sql);
          stmt.bind(params);
          const rows = [];
          while (stmt.step()) {
            rows.push(stmt.getAsObject());
          }
          stmt.free();
          return rows;
        },

        run(...params) {
          const stmt = db.prepare(sql);
          stmt.bind(params);
          stmt.step();
          stmt.free();

          // Only persist to disk if NOT inside a managed transaction.
          // Inside a transaction, saveDb() is called once after COMMIT.
          if (!inTransaction) saveDb();
          const lastIdRes = db.exec('SELECT last_insert_rowid() AS id');
          const lastId = (lastIdRes[0] && lastIdRes[0].values[0]) ? lastIdRes[0].values[0][0] : 0;
          return { lastInsertRowid: lastId };
        }
      };
    },

    transaction(fn) {
      return (...args) => {
        inTransaction = true;
        db.run('BEGIN');
        try {
          const res = fn(...args);
          db.run('COMMIT');
          inTransaction = false;
          saveDb();
          return res;
        } catch (err) {
          inTransaction = false;
          try { db.run('ROLLBACK'); } catch (_) {}
          throw err;
        }
      };
    }
  };
}

module.exports = { initDb, getDb, saveDb };

