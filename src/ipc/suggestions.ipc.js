// IMMY POS — Suggestions IPC Handler
'use strict';

const { ipcMain } = require('electron');
const { getDb }   = require('../db/database');

// Submit a product suggestion
ipcMain.handle('suggestions:add', (_e, d) => {
  const db = getDb();
  try {
    db.prepare(`
      INSERT INTO product_suggestions
        (product_name, description, suggested_by, suggested_by_name)
      VALUES (?, ?, ?, ?)
    `).run(d.product_name.trim(), d.description || '', d.suggested_by, d.suggested_by_name);
    return { success: true };
  } catch (e) {
    return { success: false, message: e.message };
  }
});

// Get all suggestions (admin sees all, filter available)
ipcMain.handle('suggestions:getAll', (_e, filters = {}) => {
  const db = getDb();
  let sql  = 'SELECT * FROM product_suggestions WHERE 1=1';
  const p  = [];

  if (filters.status) { sql += ' AND status = ?'; p.push(filters.status); }
  if (filters.suggested_by) { sql += ' AND suggested_by = ?'; p.push(filters.suggested_by); }

  sql += ' ORDER BY suggested_at DESC';
  return db.prepare(sql).all(...p);
});

// Admin updates suggestion status (reviewed / added)
ipcMain.handle('suggestions:updateStatus', (_e, id, status, admin_note) => {
  getDb().prepare(
    'UPDATE product_suggestions SET status = ?, admin_note = ? WHERE id = ?'
  ).run(status, admin_note || '', id);
  return { success: true };
});
