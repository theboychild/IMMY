// IMMY POS — Reports IPC Handler
'use strict';

const { ipcMain } = require('electron');
const { getDb }   = require('../db/database');

// Daily summary for admin dashboard
ipcMain.handle('reports:daily', (_e, date) => {
  const db         = getDb();
  const targetDate = date || new Date().toISOString().slice(0, 10);

  const totals = db.prepare(`
    SELECT
      COUNT(*)                    AS total_sales,
      COALESCE(SUM(total_amount), 0) AS total_revenue,
      COALESCE(SUM(total_cost),   0) AS total_cost,
      COALESCE(SUM(profit),       0) AS total_profit
    FROM sales WHERE sale_date = ?
  `).get(targetDate);

  const sales = db.prepare(`
    SELECT s.*,
      (SELECT GROUP_CONCAT(si.product_name || ' x' || si.qty, ', ')
       FROM sale_items si WHERE si.sale_id = s.id) AS items_summary
    FROM sales s
    WHERE s.sale_date = ?
    ORDER BY s.created_at DESC
  `).all(targetDate);

  const topItems = db.prepare(`
    SELECT si.product_name,
           SUM(si.qty)      AS total_qty,
           SUM(si.subtotal) AS total_revenue
    FROM sale_items si
    JOIN  sales s ON si.sale_id = s.id
    WHERE s.sale_date = ?
    GROUP BY si.product_name
    ORDER BY total_qty DESC
    LIMIT 5
  `).all(targetDate);

  const lowStock = db.prepare(`
    SELECT * FROM products
    WHERE is_active = 1 AND stock_qty <= low_stock_threshold
    ORDER BY stock_qty ASC
  `).all();

  return { date: targetDate, totals, sales, topItems, lowStock };
});

// Date-range report for the reports page
ipcMain.handle('reports:range', (_e, start, end) => {
  const db = getDb();

  const sales = db.prepare(`
    SELECT * FROM sales
    WHERE sale_date BETWEEN ? AND ?
    ORDER BY sale_date DESC, created_at DESC
  `).all(start, end);

  const dailyTotals = db.prepare(`
    SELECT sale_date,
           COUNT(*)                    AS total_sales,
           COALESCE(SUM(total_amount), 0) AS total_revenue,
           COALESCE(SUM(total_cost),   0) AS total_cost,
           COALESCE(SUM(profit),       0) AS total_profit
    FROM sales
    WHERE sale_date BETWEEN ? AND ?
    GROUP BY sale_date
    ORDER BY sale_date DESC
  `).all(start, end);

  const topProducts = db.prepare(`
    SELECT si.product_name,
           SUM(si.qty)      AS total_qty,
           SUM(si.subtotal) AS total_revenue,
           SUM(si.profit)   AS total_profit
    FROM sale_items si
    JOIN  sales s ON si.sale_id = s.id
    WHERE s.sale_date BETWEEN ? AND ?
    GROUP BY si.product_name
    ORDER BY total_revenue DESC
    LIMIT 10
  `).all(start, end);

  // Debtors summary for the period
  const debtorsSummary = db.prepare(`
    SELECT
      COUNT(*)                            AS total_debtors,
      COALESCE(SUM(balance_owed), 0)      AS total_outstanding,
      COALESCE(SUM(amount_paid), 0)       AS total_collected,
      COALESCE(SUM(total_amount), 0)      AS total_credit_value,
      SUM(CASE WHEN status = 'cleared' THEN 1 ELSE 0 END) AS cleared_count,
      SUM(CASE WHEN status = 'unpaid'  THEN 1 ELSE 0 END) AS unpaid_count,
      SUM(CASE WHEN status = 'partial' THEN 1 ELSE 0 END) AS partial_count,
      SUM(CASE WHEN status = 'waived'  THEN 1 ELSE 0 END) AS waived_count
    FROM debtors
    WHERE date(created_at) BETWEEN ? AND ?
  `).get(start, end);

  // Top items taken by debtors in period
  const debtorItems = db.prepare(`
    SELECT di.product_name,
           SUM(di.qty)      AS total_qty,
           SUM(di.subtotal) AS total_value
    FROM debtor_items di
    JOIN debtors d ON di.debtor_id = d.id
    WHERE date(d.created_at) BETWEEN ? AND ?
    GROUP BY di.product_name
    ORDER BY total_value DESC
    LIMIT 10
  `).all(start, end);

  // Active debtors (unpaid or partial) created in period
  const activeDebtors = db.prepare(`
    SELECT customer_name, phone, items_taken, total_amount, amount_paid, balance_owed, status, created_at
    FROM debtors
    WHERE date(created_at) BETWEEN ? AND ?
    ORDER BY balance_owed DESC
  `).all(start, end);

  return { sales, dailyTotals, topProducts, debtorsSummary, debtorItems, activeDebtors };
});
