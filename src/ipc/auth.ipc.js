// IMMY ELECTRONICS — Auth IPC Handler
'use strict';

const { ipcMain } = require('electron');
const bcrypt      = require('bcryptjs');
const { getDb }   = require('../db/database');

// Login with case-insensitive username lookup
ipcMain.handle('auth:login', (_e, { username, password }) => {
  const db = getDb();
  const cleanUsername = (username || '').toLowerCase().trim();

  // Check if user exists at all (active or not)
  const user = db.prepare(
    'SELECT * FROM users WHERE LOWER(username) = ?'
  ).get(cleanUsername);

  if (!user) return { success: false, message: 'Invalid username or password.' };

  // Check if account is disabled — explicit numeric check
  if (Number(user.is_active) === 0) {
    return { success: false, message: 'This account has been disabled. Contact your administrator.' };
  }

  if (!bcrypt.compareSync(password, user.password_hash))
             return { success: false, message: 'Invalid username or password.' };

  return {
    success: true,
    user: { id: user.id, username: user.username, full_name: user.full_name, role: user.role }
  };
});

// List all users
ipcMain.handle('auth:getUsers', () => {
  return getDb().prepare(
    `SELECT id, username, full_name, role, is_active, created_at FROM users ORDER BY created_at DESC`
  ).all();
});

// Create user
ipcMain.handle('auth:createUser', (_e, { username, password, full_name, role, created_by }) => {
  const db = getDb();
  try {
    const hash = bcrypt.hashSync(password, 10);
    db.prepare(
      `INSERT INTO users (username, password_hash, full_name, role, created_by)
       VALUES (?, ?, ?, ?, ?)`
    ).run(username.toLowerCase().trim(), hash, full_name.trim(), role, created_by);
    return { success: true };
  } catch (e) {
    if (e.message.includes('UNIQUE')) return { success: false, message: 'That username is already taken.' };
    return { success: false, message: e.message };
  }
});

// Toggle user active/inactive status (parses numeric ID)
ipcMain.handle('auth:toggleUser', (_e, id) => {
  const numericId = Number(id);
  const db = getDb();
  const user = db.prepare('SELECT is_active FROM users WHERE id = ?').get(numericId);
  if (!user) return { success: false, message: 'User not found.' };

  const currentIsActive = Number(user.is_active) === 1;
  const newStatus = currentIsActive ? 0 : 1;

  if (currentIsActive) {
    db.prepare('UPDATE users SET is_active = 0 WHERE id = ?').run(numericId);
  } else {
    db.prepare('UPDATE users SET is_active = 1 WHERE id = ?').run(numericId);
  }

  saveDb();
  return { success: true, is_active: newStatus };
});

// Delete user (hard delete — prevents deleting last admin)
ipcMain.handle('auth:deleteUser', (_e, id) => {
  const numericId = Number(id);
  const db = getDb();
  const target = db.prepare('SELECT * FROM users WHERE id = ?').get(numericId);
  if (!target) return { success: false, message: 'User not found.' };

  // Safety: never delete the last admin account
  if (target.role === 'admin') {
    const adminCount = db.prepare(`SELECT COUNT(*) AS cnt FROM users WHERE role = 'admin'`).get();
    if (adminCount.cnt <= 1) {
      return { success: false, message: 'Cannot delete the last administrator account.' };
    }
  }

  db.prepare('DELETE FROM users WHERE id = ?').run(numericId);
  return { success: true };
});

// Reset password
ipcMain.handle('auth:resetPassword', (_e, id, newPassword) => {
  const numericId = Number(id);
  const hash = bcrypt.hashSync(newPassword, 10);
  getDb().prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(hash, numericId);
  return { success: true };
});

// Audit trail handlers
ipcMain.handle('audit:getLogs', () => {
  return getDb().prepare('SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 50').all();
});

ipcMain.handle('audit:log', (_e, { user_id, user_name, action, details }) => {
  try {
    getDb().prepare('INSERT INTO audit_logs (user_id, user_name, action, details) VALUES (?, ?, ?, ?)').run(user_id, user_name, action, details || '');
    return { success: true };
  } catch(e) {
    return { success: false };
  }
});
