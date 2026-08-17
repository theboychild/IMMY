// IMMY POS — Preload (Secure IPC Bridge)
'use strict';

const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {

  // ── Window Controls ──────────────────────────────────────────────────────
  minimize: ()          => ipcRenderer.send('window-minimize'),
  maximize: ()          => ipcRenderer.send('window-maximize'),
  close:    ()          => ipcRenderer.send('window-close'),

  // ── Authentication ────────────────────────────────────────────────────────
  login:           (creds)              => ipcRenderer.invoke('auth:login', creds),
  getUsers:        ()                   => ipcRenderer.invoke('auth:getUsers'),
  createUser:      (data)               => ipcRenderer.invoke('auth:createUser', data),
  toggleUser:      (id)                 => ipcRenderer.invoke('auth:toggleUser', id),
  resetPassword:   (id, newPass)        => ipcRenderer.invoke('auth:resetPassword', id, newPass),
  deleteUser:      (id)                 => ipcRenderer.invoke('auth:deleteUser', id),

  // ── Products ─────────────────────────────────────────────────────────────
  getProducts:     (filters)            => ipcRenderer.invoke('products:getAll', filters),
  getProduct:      (id)                 => ipcRenderer.invoke('products:getOne', id),
  addProduct:      (data)               => ipcRenderer.invoke('products:add', data),
  updateProduct:   (id, data)           => ipcRenderer.invoke('products:update', id, data),
  deleteProduct:   (id)                 => ipcRenderer.invoke('products:delete', id),

  // ── Sales ─────────────────────────────────────────────────────────────────
  createSale:            (data)         => ipcRenderer.invoke('sales:create', data),
  getSales:              (filters)      => ipcRenderer.invoke('sales:getAll', filters),
  getSaleDetail:         (id)           => ipcRenderer.invoke('sales:getDetail', id),
  getDailySalesDetailed: (date)         => ipcRenderer.invoke('sales:getDailyDetailed', date),
  downloadPDF:           (data)         => ipcRenderer.invoke('receipt:downloadPDF', data),

  // ── Expenses ───────────────────────────────────────────────────────────────
  addExpense:      (data)               => ipcRenderer.invoke('expenses:add', data),
  getExpenses:     (filters)            => ipcRenderer.invoke('expenses:getByDate', filters),
  deleteExpense:   (id)                 => ipcRenderer.invoke('expenses:delete', id),

  // ── Stock ─────────────────────────────────────────────────────────────────
  addStock:        (data)               => ipcRenderer.invoke('stock:add', data),

  // ── Reports ───────────────────────────────────────────────────────────────
  getDailyReport:  (date)               => ipcRenderer.invoke('reports:daily', date),
  getReportRange:  (start, end)         => ipcRenderer.invoke('reports:range', start, end),

  // ── Returns ───────────────────────────────────────────────────────────────
  addReturn:       (data)               => ipcRenderer.invoke('returns:add', data),
  getReturns:      (filters)            => ipcRenderer.invoke('returns:getAll', filters),

  // ── Suggestions ───────────────────────────────────────────────────────────
  addSuggestion:          (data)        => ipcRenderer.invoke('suggestions:add', data),
  getSuggestions:         (filters)     => ipcRenderer.invoke('suggestions:getAll', filters),
  updateSuggestionStatus: (id, s, note) => ipcRenderer.invoke('suggestions:updateStatus', id, s, note),

  // ── Audit Logs ─────────────────────────────────────────────────────────────
  getAuditLogs:           ()            => ipcRenderer.invoke('audit:getLogs'),
  logAudit:               (data)        => ipcRenderer.invoke('audit:log', data),

  // ── Debtors / Credit ───────────────────────────────────────────────────────
  getDebtors:      (filters)             => ipcRenderer.invoke('debtors:getAll', filters),
  getDebtor:       (id)                  => ipcRenderer.invoke('debtors:getOne', id),
  getDebtorItems:  (debtor_id)           => ipcRenderer.invoke('debtors:getItems', debtor_id),
  addDebtor:       (data)                => ipcRenderer.invoke('debtors:add', data),
  payDebtor:       (data)                => ipcRenderer.invoke('debtors:pay', data),
  editDebtor:      (id, data)            => ipcRenderer.invoke('debtors:edit', id, data),
  waiveDebtor:     (data)                => ipcRenderer.invoke('debtors:waive', data),
  deleteDebtor:    (id)                  => ipcRenderer.invoke('debtors:delete', id),
});
