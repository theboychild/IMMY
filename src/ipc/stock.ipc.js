// IMMY POS — Stock IPC Handler
'use strict';

const { ipcMain } = require('electron');
const { getDb }   = require('../db/database');

// Add stock to an existing product and update its pricing
ipcMain.handle('stock:add', (_e, d) => {
  const db = getDb();

  const doStock = db.transaction(() => {
    const product = db.prepare('SELECT name FROM products WHERE id = ?').get(d.product_id);
    if (!product) throw new Error('Product not found');

    // Update quantity and pricing
    db.prepare(`
      UPDATE products
      SET stock_qty     = stock_qty + ?,
          cost_price    = ?,
          selling_price = ?,
          updated_at    = datetime('now','localtime')
      WHERE id = ?
    `).run(d.qty_added, d.cost_price, d.selling_price, d.product_id);

    // Log the addition for audit trail
    db.prepare(`
      INSERT INTO stock_additions
        (product_id, product_name, qty_added, cost_price, selling_price, added_by, added_by_name)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      d.product_id, product.name, d.qty_added,
      d.cost_price, d.selling_price,
      d.added_by, d.added_by_name
    );
  });

  try {
    doStock();
    return { success: true };
  } catch (e) {
    return { success: false, message: e.message };
  }
});
