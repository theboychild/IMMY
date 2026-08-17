// IMMY POS — Sales IPC Handler
'use strict';

const { ipcMain } = require('electron');
const { getDb }   = require('../db/database');

function generateReceiptNumber(db) {
  const d = new Date();
  const m = d.getMonth() + 1;
  const yy = String(d.getFullYear()).slice(-2);
  const monthStr = `${d.getFullYear()}-${String(m).padStart(2, '0')}`;
  const row = db.prepare(`SELECT COUNT(*) as cnt FROM sales WHERE strftime('%Y-%m', sale_date) = ?`).get(monthStr);
  const count = (row ? row.cnt : 0) + 1;
  return `Rpt-${count}-${m}/${yy}`;
}

// Create a sale (transactional: inserts sale + items, reduces stock)
ipcMain.handle('sales:create', (_e, d) => {
  const db = getDb();
  const items           = Array.isArray(d.items) ? d.items : [];
  const salesman_id     = Number(d.salesman_id) || 1;
  const salesman_name   = String(d.salesman_name || 'System User');
  const payment_method  = String(d.payment_method || 'Cash');
  const discount_amount = Number(d.discount_amount) || 0;
  const amount_tendered = Number(d.amount_tendered) || 0;
  const change_due      = Number(d.change_due) || 0;

  const runSale = db.transaction(() => {
    let total_amount = 0;
    let total_cost   = 0;

    for (const item of items) {
      const q      = Number(item.qty) || 0;
      const uPrice = Number(item.unit_price) || 0;
      const uCost  = Number(item.unit_cost) || 0;
      total_amount += q * uPrice;
      total_cost   += q * uCost;
    }

    const net_total      = Math.max(0, total_amount - discount_amount);
    const profit         = net_total - total_cost;
    const receipt_number = generateReceiptNumber(db);

    // Insert sale header
    const saleRow = db.prepare(
      `INSERT INTO sales (receipt_number, salesman_id, salesman_name, total_amount, total_cost, profit, payment_method, discount_amount, amount_tendered, change_due)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    ).run(receipt_number, salesman_id, salesman_name, net_total, total_cost, profit, payment_method, discount_amount, amount_tendered, change_due);

    const sale_id = saleRow.lastInsertRowid;

    // Insert each line item and reduce inventory
    for (const item of items) {
      const q          = Number(item.qty) || 0;
      const uPrice     = Number(item.unit_price) || 0;
      const uCost      = Number(item.unit_cost) || 0;
      const subtotal   = q * uPrice;
      const itemProfit = q * (uPrice - uCost);
      const prodId     = item.product_id ? Number(item.product_id) : null;
      const prodName   = String(item.product_name || 'Product');

      db.prepare(
        `INSERT INTO sale_items (sale_id, product_id, product_name, qty, unit_price, unit_cost, subtotal, profit)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
      ).run(sale_id, prodId, prodName, q, uPrice, uCost, subtotal, itemProfit);

      if (prodId) {
        db.prepare(
          `UPDATE products SET stock_qty = stock_qty - ?, updated_at = datetime('now','localtime') WHERE id = ?`
        ).run(q, prodId);
      }
    }

    return { success: true, receipt_number, sale_id, total_amount: net_total, profit };
  });

  try {
    return runSale();
  } catch (e) {
    console.error('[sales:create Error]', e);
    return { success: false, message: e.message };
  }
});

// List sales with optional date / salesman filters
ipcMain.handle('sales:getAll', (_e, filters = {}) => {
  const db     = getDb();
  const params = [];
  let sql      = 'SELECT * FROM sales WHERE 1=1';

  if (filters.date) {
    sql += ' AND sale_date = ?';
    params.push(filters.date);
  }
  if (filters.start && filters.end) {
    sql += ' AND sale_date BETWEEN ? AND ?';
    params.push(filters.start, filters.end);
  }
  if (filters.salesman_id) {
    sql += ' AND salesman_id = ?';
    params.push(filters.salesman_id);
  }

  sql += ' ORDER BY created_at DESC';
  return db.prepare(sql).all(...params);
});

// Full detail for one sale (header + items)
ipcMain.handle('sales:getDetail', (_e, id) => {
  const db   = getDb();
  const sale = db.prepare('SELECT * FROM sales WHERE id = ?').get(id);
  if (!sale) return null;
  const items = db.prepare('SELECT * FROM sale_items WHERE sale_id = ?').all(id);
  return { ...sale, items };
});

// Comprehensive Daily Sales listing with line items & daily totals
ipcMain.handle('sales:getDailyDetailed', (_e, date) => {
  const db         = getDb();
  const targetDate = date || new Date().toISOString().slice(0, 10);

  const sales = db.prepare(`
    SELECT s.*,
      (SELECT GROUP_CONCAT(si.product_name || ' x' || si.qty, ', ')
       FROM sale_items si WHERE si.sale_id = s.id) AS items_summary
    FROM sales s
    WHERE s.sale_date = ?
    ORDER BY s.created_at DESC
  `).all(targetDate);

  let totalRevenue = 0;
  let totalCost    = 0;
  let totalProfit  = 0;
  let totalItemsQty = 0;

  for (const s of sales) {
    totalRevenue += (s.total_amount || 0);
    totalCost    += (s.total_cost   || 0);
    totalProfit  += (s.profit       || 0);

    const items = db.prepare('SELECT * FROM sale_items WHERE sale_id = ?').all(s.id);
    s.items = items;
    items.forEach(i => { totalItemsQty += (i.qty || 0); });
  }

  return {
    date: targetDate,
    sales,
    totals: {
      count: sales.length,
      revenue: totalRevenue,
      cost: totalCost,
      profit: totalProfit,
      itemsCount: totalItemsQty
    }
  };
});

