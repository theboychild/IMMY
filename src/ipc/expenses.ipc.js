// IMMY POS — Expenses IPC Handler
'use strict';

const { ipcMain } = require('electron');
const { getDb }   = require('../db/database');

// Add a new expense
ipcMain.handle('expenses:add', (_e, data = {}) => {
  const db = getDb();
  const category         = String(data.category || 'Other').trim();
  const description      = String(data.description || '').trim();
  const amount           = Number(data.amount) || 0;
  const expense_date     = String(data.expense_date || new Date().toISOString().slice(0, 10));
  const recorded_by      = Number(data.recorded_by) || 1;
  const recorded_by_name = String(data.recorded_by_name || 'System User');

  if (!description) {
    return { success: false, message: 'Expense description/details is required' };
  }
  if (amount <= 0) {
    return { success: false, message: 'Expense amount must be greater than zero' };
  }

  try {
    const res = db.prepare(`
      INSERT INTO expenses (category, description, amount, expense_date, recorded_by, recorded_by_name)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(category, description, amount, expense_date, recorded_by, recorded_by_name);

    // Audit log
    try {
      db.prepare(`
        INSERT INTO audit_logs (user_id, user_name, action, details)
        VALUES (?, ?, ?, ?)
      `).run(
        recorded_by,
        recorded_by_name,
        'ADD_EXPENSE',
        `Recorded expense: ${category} - UGX ${amount.toLocaleString()} ("${description}")`
      );
    } catch (_) {}

    return { success: true, id: res.lastInsertRowid };
  } catch (err) {
    console.error('[expenses:add Error]', err);
    return { success: false, message: err.message };
  }
});

// Get expenses for a specific date (or date range)
ipcMain.handle('expenses:getByDate', (_e, filters = {}) => {
  const db     = getDb();
  const params = [];
  let sql      = 'SELECT * FROM expenses WHERE 1=1';

  if (filters.date) {
    sql += ' AND expense_date = ?';
    params.push(filters.date);
  } else if (filters.start && filters.end) {
    sql += ' AND expense_date BETWEEN ? AND ?';
    params.push(filters.start, filters.end);
  }

  if (filters.category) {
    sql += ' AND category = ?';
    params.push(filters.category);
  }

  sql += ' ORDER BY created_at DESC';
  const list = db.prepare(sql).all(...params);

  // Calculate summary metrics
  let total_amount = 0;
  const categoryTotals = {};

  list.forEach(item => {
    const amt = item.amount || 0;
    total_amount += amt;
    categoryTotals[item.category] = (categoryTotals[item.category] || 0) + amt;
  });

  return {
    expenses: list,
    total_amount,
    count: list.length,
    categoryTotals
  };
});

// Delete an expense
ipcMain.handle('expenses:delete', (_e, id) => {
  const db = getDb();
  try {
    const existing = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);
    if (!existing) return { success: false, message: 'Expense record not found' };

    db.prepare('DELETE FROM expenses WHERE id = ?').run(id);

    try {
      db.prepare(`
        INSERT INTO audit_logs (user_id, user_name, action, details)
        VALUES (?, ?, ?, ?)
      `).run(
        existing.recorded_by || 1,
        existing.recorded_by_name || 'System User',
        'DELETE_EXPENSE',
        `Deleted expense ID ${id}: ${existing.category} - UGX ${existing.amount}`
      );
    } catch (_) {}

    return { success: true };
  } catch (err) {
    console.error('[expenses:delete Error]', err);
    return { success: false, message: err.message };
  }
});
