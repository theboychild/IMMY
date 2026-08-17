// IMMY ELECTRONICS — Debtors / Credit IPC Handler
'use strict';

const { ipcMain } = require('electron');
const { getDb, saveDb } = require('../db/database');

// ── List debtors (optional status & search filter) ────────────────────────────
ipcMain.handle('debtors:getAll', (_e, filters = {}) => {
  const db = getDb();
  let sql = 'SELECT * FROM debtors WHERE 1=1';
  const params = [];

  if (filters.status) {
    sql += ' AND status = ?';
    params.push(filters.status);
  }
  if (filters.search) {
    const q = `%${filters.search.trim()}%`;
    sql += ' AND (customer_name LIKE ? OR phone LIKE ? OR items_taken LIKE ?)';
    params.push(q, q, q);
  }

  sql += ' ORDER BY created_at DESC';
  return db.prepare(sql).all(...params);
});

// ── Get single debtor entry ───────────────────────────────────────────────────
ipcMain.handle('debtors:getOne', (_e, id) => {
  return getDb().prepare('SELECT * FROM debtors WHERE id = ?').get(Number(id));
});

// ── Get items list for a debtor ───────────────────────────────────────────────
ipcMain.handle('debtors:getItems', (_e, debtor_id) => {
  return getDb().prepare('SELECT * FROM debtor_items WHERE debtor_id = ? ORDER BY id ASC').all(Number(debtor_id));
});

// ── Add new credit entry (with product list, auto stock deduction) ────────────
ipcMain.handle('debtors:add', (_e, data) => {
  const db = getDb();
  const customer_name   = (data.customer_name || '').trim();
  const phone           = (data.phone || '').trim();
  const notes           = (data.notes || '').trim();
  const created_by      = Number(data.created_by) || 0;
  const created_by_name = (data.created_by_name || 'System').trim();
  const amount_paid     = Math.max(0, parseFloat(data.amount_paid) || 0);
  const items           = Array.isArray(data.items) ? data.items : [];

  if (!customer_name) {
    return { success: false, message: 'Customer name is required.' };
  }
  if (items.length === 0) {
    return { success: false, message: 'Please add at least one item.' };
  }

  const runAdd = db.transaction(() => {
    // Calculate total from selected items
    let total_amount = 0;
    const processedItems = items.map(item => {
      const qty        = Math.max(0, parseFloat(item.qty) || 0);
      const unit_price = Math.max(0, parseFloat(item.unit_price) || 0);
      const subtotal   = qty * unit_price;
      total_amount    += subtotal;
      return { product_id: item.product_id ? Number(item.product_id) : null, product_name: String(item.product_name || ''), qty, unit_price, subtotal };
    });

    const balance_owed = Math.max(0, total_amount - amount_paid);
    let status = 'unpaid';
    if (balance_owed <= 0)    status = 'cleared';
    else if (amount_paid > 0) status = 'partial';

    // Build human-readable items_taken string
    const items_taken = processedItems.map(i => `${i.product_name} x${i.qty}`).join(', ');

    // Insert debtor header
    const res = db.prepare(`
      INSERT INTO debtors (customer_name, phone, items_taken, total_amount, amount_paid, balance_owed, status, notes, created_by, created_by_name)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(customer_name, phone, items_taken, total_amount, amount_paid, balance_owed, status, notes, created_by, created_by_name);

    const debtor_id = res.lastInsertRowid;

    // Insert each item and deduct from stock
    for (const item of processedItems) {
      db.prepare(`
        INSERT INTO debtor_items (debtor_id, product_id, product_name, qty, unit_price, subtotal)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(debtor_id, item.product_id, item.product_name, item.qty, item.unit_price, item.subtotal);

      // Deduct stock if linked to a product
      if (item.product_id) {
        db.prepare(`
          UPDATE products SET stock_qty = MAX(0, stock_qty - ?), updated_at = datetime('now','localtime') WHERE id = ?
        `).run(item.qty, item.product_id);
      }
    }

    return { success: true, debtor_id, total_amount };
  });

  try {
    return runAdd();
  } catch (e) {
    console.error('[debtors:add Error]', e);
    return { success: false, message: e.message };
  }
});

// ── Record a payment towards debt balance ─────────────────────────────────────
ipcMain.handle('debtors:pay', (_e, { id, payment_amount, notes }) => {
  const db = getDb();
  const numericId = Number(id);
  const payAmt    = Math.max(0, parseFloat(payment_amount) || 0);

  if (payAmt <= 0) return { success: false, message: 'Payment must be greater than zero.' };

  const record = db.prepare('SELECT * FROM debtors WHERE id = ?').get(numericId);
  if (!record) return { success: false, message: 'Debtor not found.' };

  const newPaid    = record.amount_paid + payAmt;
  const newBalance = Math.max(0, record.total_amount - newPaid);
  const newStatus  = newBalance <= 0 ? 'cleared' : 'partial';
  const nowStr     = new Date().toLocaleString('en-GB');
  const appendedNotes = record.notes
    ? `${record.notes} | Paid UGX ${payAmt} on ${nowStr}`
    : `Paid UGX ${payAmt} on ${nowStr}`;

  db.prepare(`
    UPDATE debtors
    SET amount_paid = ?, balance_owed = ?, status = ?, notes = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `).run(newPaid, newBalance, newStatus, appendedNotes, numericId);

  saveDb();
  return { success: true, balance_owed: newBalance, status: newStatus };
});

// ── Edit debtor details (Admin only) ─────────────────────────────────────────
ipcMain.handle('debtors:edit', (_e, id, data) => {
  const db = getDb();
  const numericId     = Number(id);
  const customer_name = (data.customer_name || '').trim();
  const phone         = (data.phone || '').trim();
  const items_taken   = (data.items_taken || '').trim();
  const total_amount  = Math.max(0, parseFloat(data.total_amount) || 0);
  const amount_paid   = Math.max(0, parseFloat(data.amount_paid) || 0);
  const balance_owed  = Math.max(0, total_amount - amount_paid);
  const notes         = (data.notes || '').trim();

  let status = data.status || 'unpaid';
  if (status !== 'waived') {
    if (balance_owed <= 0)    status = 'cleared';
    else if (amount_paid > 0) status = 'partial';
    else                      status = 'unpaid';
  }

  db.prepare(`
    UPDATE debtors
    SET customer_name = ?, phone = ?, items_taken = ?, total_amount = ?, amount_paid = ?, balance_owed = ?, status = ?, notes = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `).run(customer_name, phone, items_taken, total_amount, amount_paid, balance_owed, status, notes, numericId);

  saveDb();
  return { success: true };
});

// ── Waive remaining debt (Admin only) ────────────────────────────────────────
ipcMain.handle('debtors:waive', (_e, { id, reason }) => {
  const db = getDb();
  const numericId   = Number(id);
  const record      = db.prepare('SELECT * FROM debtors WHERE id = ?').get(numericId);
  if (!record) return { success: false, message: 'Debtor not found.' };

  const waiveReason   = (reason || 'Admin waiver').trim();
  const nowStr        = new Date().toLocaleString('en-GB');
  const updatedNotes  = record.notes
    ? `${record.notes} | Waived (${waiveReason}) on ${nowStr}`
    : `Waived (${waiveReason}) on ${nowStr}`;

  db.prepare(`
    UPDATE debtors
    SET balance_owed = 0, status = 'waived', notes = ?, updated_at = datetime('now','localtime')
    WHERE id = ?
  `).run(updatedNotes, numericId);

  saveDb();
  return { success: true };
});

// ── Delete debtor entry (Admin only) ─────────────────────────────────────────
ipcMain.handle('debtors:delete', (_e, id) => {
  const numericId = Number(id);
  getDb().prepare('DELETE FROM debtor_items WHERE debtor_id = ?').run(numericId);
  getDb().prepare('DELETE FROM debtors WHERE id = ?').run(numericId);
  saveDb();
  return { success: true };
});
