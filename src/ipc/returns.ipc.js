// IMMY POS — Returns IPC Handler
'use strict';

const { ipcMain } = require('electron');
const { getDb }   = require('../db/database');

// Log a product return (also adds stock back if product_id provided and condition is Resellable)
ipcMain.handle('returns:add', (_e, d) => {
  const db = getDb();
  const condition = d.condition || 'Resellable';
  const doReturn = db.transaction(() => {
    db.prepare(`
      INSERT INTO returns
        (receipt_number, product_id, product_name, qty, reason, condition, returned_by, returned_by_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(
      d.receipt_number || null,
      d.product_id     || null,
      d.product_name,
      d.qty,
      d.reason,
      condition,
      d.returned_by,
      d.returned_by_name
    );

    // Add stock back to inventory only if condition is Resellable
    if (d.product_id && condition === 'Resellable') {
      db.prepare(
        `UPDATE products SET stock_qty = stock_qty + ?, updated_at = datetime('now','localtime') WHERE id = ?`
      ).run(d.qty, d.product_id);
    }
  });

  try {
    doReturn();
    return { success: true };
  } catch (e) {
    return { success: false, message: e.message };
  }
});

// Fetch returns with optional date filter
ipcMain.handle('returns:getAll', (_e, filters = {}) => {
  const db     = getDb();
  const params = [];
  let sql      = 'SELECT * FROM returns WHERE 1=1';

  if (filters.date) {
    sql += " AND date(returned_at) = ?";
    params.push(filters.date);
  }

  sql += ' ORDER BY returned_at DESC';
  return db.prepare(sql).all(...params);
});
