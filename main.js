// IMMY ELECTRONICS — Electron Main Process
'use strict';

const { app, BrowserWindow, ipcMain, Menu, shell, dialog } = require('electron');
const path = require('path');
const fs   = require('fs');
const { initDb, saveDb } = require('./src/db/database');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 600,
    frame: false,           // Custom HTML title bar
    backgroundColor: '#000000',
    show: false,
    title: 'IMMY ELECTRONICS',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      webSecurity: true,
    },
  });

  mainWindow.loadFile(path.join(__dirname, 'src', 'renderer', 'index.html'));

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  Menu.setApplicationMenu(null);

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: 'deny' };
  });
}

// ─── App Lifecycle ────────────────────────────────────────────────────────────

app.whenReady().then(async () => {
  // 1. Boot database
  try {
    await initDb();
    console.log('[IMMY ELECTRONICS] Database ready');
  } catch (err) {
    console.error('[IMMY ELECTRONICS] Database init failed:', err.message);
  }

  // 2. Register IPC handlers
  require('./src/ipc/auth.ipc');
  require('./src/ipc/products.ipc');
  require('./src/ipc/sales.ipc');
  require('./src/ipc/reports.ipc');
  require('./src/ipc/returns.ipc');
  require('./src/ipc/suggestions.ipc');
  require('./src/ipc/stock.ipc');
  require('./src/ipc/debtors.ipc');
  require('./src/ipc/expenses.ipc');

  // PDF Export Handler for Receipts
  ipcMain.handle('receipt:downloadPDF', async (_e, { receiptNumber, html }) => {
    let pdfWin = null;
    try {
      pdfWin = new BrowserWindow({
        show: false,
        webPreferences: { nodeIntegration: false, contextIsolation: true }
      });

      await pdfWin.loadURL('data:text/html;charset=utf-8,' + encodeURIComponent(html));
      
      const pdfBuffer = await pdfWin.webContents.printToPDF({
        pageSize: 'A6',
        printBackground: true,
        margins: { top: 0, bottom: 0, left: 0, right: 0 }
      });

      if (pdfWin && !pdfWin.isDestroyed()) pdfWin.destroy();

      const { filePath } = await dialog.showSaveDialog(mainWindow, {
        title: 'Save Sales Receipt as PDF',
        defaultPath: `Receipt_${receiptNumber}.pdf`,
        filters: [{ name: 'PDF Documents (*.pdf)', extensions: ['pdf'] }]
      });

      if (filePath) {
        fs.writeFileSync(filePath, pdfBuffer);
        return { success: true, filePath };
      }
      return { success: false, cancelled: true };
    } catch (err) {
      if (pdfWin && !pdfWin.isDestroyed()) pdfWin.destroy();
      console.error('[PDF Export Error]', err);
      return { success: false, message: err.message };
    }
  });

  // 3. Window control IPC
  ipcMain.on('window-minimize', () => mainWindow?.minimize());
  ipcMain.on('window-maximize', () => {
    if (!mainWindow) return;
    mainWindow.isMaximized() ? mainWindow.unmaximize() : mainWindow.maximize();
  });
  ipcMain.on('window-close', () => {
    saveDb();
    mainWindow?.close();
  });

  // 4. Create window
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('before-quit', () => {
  saveDb();
});

app.on('window-all-closed', () => {
  saveDb();
  if (process.platform !== 'darwin') app.quit();
});
