// IMMY POS — Products IPC Handler
'use strict';

const { ipcMain } = require('electron');
const { getDb }   = require('../db/database');

// Get all active products with optional search + category filter
ipcMain.handle('products:getAll', (_e, filters = {}) => {
  const db = getDb();
  const params = [];
  let sql = 'SELECT * FROM products WHERE is_active = 1';

  if (filters.category && filters.category !== '') {
    sql += ' AND category = ?';
    params.push(filters.category);
  }
  if (filters.search && filters.search.trim() !== '') {
    sql += ' AND (name LIKE ? OR category LIKE ? OR description LIKE ?)';
    const s = `%${filters.search.trim()}%`;
    params.push(s, s, s);
  }

  sql += ' ORDER BY name ASC';
  return db.prepare(sql).all(...params);
});

// Get a single product by ID
ipcMain.handle('products:getOne', (_e, id) =>
  getDb().prepare('SELECT * FROM products WHERE id = ?').get(id)
);

// Add a new product
ipcMain.handle('products:add', (_e, d) => {
  const db = getDb();
  try {
    const result = db.prepare(
      `INSERT INTO products (name, category, description, cost_price, selling_price, stock_qty, unit, low_stock_threshold, supplier)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(
      d.name.trim(), d.category || 'General', d.description || '',
      d.cost_price || 0, d.selling_price || 0, d.stock_qty || 0,
      d.unit || 'pcs', d.low_stock_threshold || 5, d.supplier || ''
    );
    return { success: true, id: result.lastInsertRowid };
  } catch (e) {
    return { success: false, message: e.message };
  }
});

// Update product details (prices, category, stock_qty, etc.)
ipcMain.handle('products:update', (_e, id, d) => {
  const params = [
    d.name.trim(), d.category || 'General', d.description || '',
    d.cost_price, d.selling_price, d.unit || 'pcs',
    d.low_stock_threshold || 5, d.supplier || ''
  ];
  let sql = `UPDATE products
     SET name = ?, category = ?, description = ?, cost_price = ?,
         selling_price = ?, unit = ?, low_stock_threshold = ?, supplier = ?`;

  if (d.stock_qty !== undefined && d.stock_qty !== null && !isNaN(d.stock_qty)) {
    sql += `, stock_qty = ?`;
    params.push(Number(d.stock_qty));
  }

  sql += `, updated_at = datetime('now','localtime') WHERE id = ?`;
  params.push(id);

  getDb().prepare(sql).run(...params);
  return { success: true };
});

// Soft-delete (hide) a product
ipcMain.handle('products:delete', (_e, id) => {
  getDb().prepare('UPDATE products SET is_active = 0 WHERE id = ?').run(id);
  return { success: true };
});
