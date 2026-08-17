// IMMY ELECTRONICS — Upscaled Admin Dashboard
'use strict';

const AdminDashboard = {
  async render(container) {
    const today = Utils.today();
    const data  = await window.electronAPI.getDailyReport(today);
    const returnsList = await window.electronAPI.getReturns();
    const suggestions = await window.electronAPI.getSuggestions({ status: 'pending' });
    const auditLogs   = await window.electronAPI.getAuditLogs();

    const totals   = data.totals   || { total_sales: 0, total_revenue: 0, total_cost: 0, total_profit: 0 };
    const sales    = data.sales    || [];
    const topItems = data.topItems || [];
    const lowStock = data.lowStock || [];

    const salesmanMap = {};
    sales.forEach(s => {
      if (!salesmanMap[s.salesman_name]) {
        salesmanMap[s.salesman_name] = { name: s.salesman_name, count: 0, revenue: 0, profit: 0 };
      }
      salesmanMap[s.salesman_name].count   += 1;
      salesmanMap[s.salesman_name].revenue += s.total_amount;
      salesmanMap[s.salesman_name].profit  += s.profit;
    });
    const leaderboard = Object.values(salesmanMap).sort((a, b) => b.revenue - a.revenue);

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'dashboard' },
        { text: 'Dashboard' }
      ])}

      <div class="page-header" style="background:var(--bg-card);padding:18px 24px;border-radius:var(--r-xl);border:1px solid var(--border);margin-bottom:20px;display:flex;align-items:center;justify-content:space-between">
        <div style="display:flex;align-items:center;gap:14px">
          <img src="assets/IMMY.jpeg" style="width:48px;height:48px;object-fit:contain;border-radius:8px;background:#fff;padding:2px" alt="Logo" onerror="this.style.display='none'">
          <div>
            <h2 style="margin:0;font-size:20px;font-weight:900;letter-spacing:0.04em">IMMY ELECTRONICS</h2>
            <p style="margin:2px 0 0;font-size:12px;color:var(--text-2)">Today: ${Utils.fmtDate(today)}</p>
          </div>
        </div>
        <div style="display:flex;gap:8px;align-items:center">
          <input type="date" id="dash-date" class="form-control" value="${today}">
          <button id="btn-refresh-dash" class="btn btn-secondary btn-sm">
            ${Icons.refresh} Refresh
          </button>
        </div>
      </div>

      <!-- Quick Navigation Shortcuts -->
      <div class="card mb-4" style="padding:14px 18px">
        <div style="font-size:11px;font-weight:800;color:var(--text-3);text-transform:uppercase;letter-spacing:0.06em;margin-bottom:10px">Go To</div>
        <div style="display:grid;grid-template-columns:repeat(auto-fit, minmax(180px, 1fr));gap:10px">
          <button class="btn btn-secondary btn-block" onclick="App.navigate('pos')">
            ${Icons.pos} POS
          </button>
          <button class="btn btn-secondary btn-block" onclick="App.navigate('products')">
            ${Icons.package} Stock
          </button>
          <button class="btn btn-secondary btn-block" onclick="App.navigate('reports')">
            ${Icons.reports} Reports
          </button>
          <button class="btn btn-secondary btn-block" onclick="App.navigate('users')">
            ${Icons.users} Users
          </button>
        </div>
      </div>

      <!-- Quick Stats Cards -->
      <div class="stat-grid mb-4">
        <div class="stat-card">
          <div class="stat-icon">${Icons.revenue}</div>
          <div class="stat-body">
            <div class="stat-label">Money Made Today</div>
            <div class="stat-value">${Utils.currency(totals.total_revenue)}</div>
            <div class="stat-sub">${totals.total_sales} sales done today</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">${Icons.profit}</div>
          <div class="stat-body">
            <div class="stat-label">Profit Made Today</div>
            <div class="stat-value" style="color:var(--green)">${Utils.currency(totals.total_profit)}</div>
            <div class="stat-sub">Margin: ${totals.total_revenue > 0 ? Utils.pct((totals.total_profit / totals.total_revenue) * 100) : '0%'}</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">${Icons.alert}</div>
          <div class="stat-body">
            <div class="stat-label">Items Almost Finished</div>
            <div class="stat-value" style="color:var(--yellow)">${lowStock.length}</div>
            <div class="stat-sub">Items with very low quantity</div>
          </div>
        </div>
        <div class="stat-card">
          <div class="stat-icon">${Icons.suggestions}</div>
          <div class="stat-body">
            <div class="stat-label">Things Waiting for Review</div>
            <div class="stat-value" style="color:var(--red)">${suggestions.length + returnsList.filter(r => (r.condition || 'Resellable') === 'Scrap').length}</div>
            <div class="stat-sub">${suggestions.length} item requests, ${returnsList.filter(r => (r.condition || 'Resellable') === 'Scrap').length} broken returns</div>
          </div>
        </div>
      </div>

      <div class="grid-2">
        <!-- Left: Today's Sales & Top Products -->
        <div style="display:flex;flex-direction:column;gap:18px">
          <!-- Today's Transactions Table -->
          <div class="card">
            <div class="card-title" style="display:flex;justify-content:space-between;align-items:center">
              <span>${Icons.clipboard} Sales Done Today</span>
              <button class="btn btn-secondary btn-sm" onclick="App.navigate('pos')">Go to Selling Page</button>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Receipt No.</th>
                    <th>Done By (User)</th>
                    <th>Total Paid</th>
                    <th>How They Paid</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  ${sales.length === 0 ? Utils.emptyRow(5, 'No sales done today yet') : sales.slice(0, 6).map(s => `
                    <tr>
                      <td><strong>${s.receipt_number}</strong></td>
                      <td>${s.salesman_name}</td>
                      <td><strong>${Utils.currency(s.total_amount)}</strong></td>
                      <td><span class="badge badge-neutral">${s.payment_method || 'Cash'}</span></td>
                      <td><span class="fs-11 text-dim">${Utils.fmtDateTime(s.created_at)}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Top-Selling Items -->
          <div class="card">
            <div class="card-title">${Icons.trending} Items Selling Most Today</div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Item Name</th><th>Pieces Sold</th><th>Money Collected</th></tr>
                </thead>
                <tbody>
                  ${topItems.length === 0 ? Utils.emptyRow(3, 'No sales yet today') : topItems.slice(0, 5).map(t => `
                    <tr>
                      <td><strong>${t.product_name}</strong></td>
                      <td><span class="badge badge-green">${t.total_qty} units</span></td>
                      <td><strong>${Utils.currency(t.total_revenue)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Right: Notifications & Activity Feed + Leaderboard + Low Stock -->
        <div style="display:flex;flex-direction:column;gap:18px">
          <!-- Notifications & Live Audit Feed -->
          <div class="card">
            <div class="card-title">${Icons.info} What's Happening Now</div>
            <div style="max-height:180px;overflow-y:auto;display:flex;flex-direction:column;gap:8px;padding:4px">
              ${this._renderNotificationsFeed(sales, returnsList, suggestions, lowStock)}
            </div>
          </div>

          <!-- Salesperson Leaderboard -->
          <div class="card">
            <div class="card-title">${Icons.award} Top Sellers Today</div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Position</th><th>User Name</th><th>Sales Done</th><th>Money Collected</th></tr>
                </thead>
                <tbody>
                  ${leaderboard.length === 0 ? Utils.emptyRow(4, 'No sales done today yet') : leaderboard.map((sm, idx) => `
                    <tr>
                      <td><span class="badge badge-neutral">#${idx + 1}</span></td>
                      <td><strong>${sm.name}</strong></td>
                      <td><span class="badge badge-neutral">${sm.count}</span></td>
                      <td><strong>${Utils.currency(sm.revenue)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Low Stock Warnings -->
          <div class="card">
            <div class="card-title" style="display:flex;justify-content:space-between;align-items:center">
              <span>${Icons.alert} Items Almost Finished</span>
              <button class="btn btn-secondary btn-sm" onclick="App.navigate('products')">See Stock</button>
            </div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr><th>Item Name</th><th>Pieces Left</th><th>Status</th></tr>
                </thead>
                <tbody>
                  ${lowStock.length === 0 ? Utils.emptyRow(3, 'All inventory well stocked') : lowStock.map(p => `
                    <tr>
                      <td><strong>${p.name}</strong></td>
                      <td>${Utils.stockBadge(p.stock_qty, p.low_stock_threshold)} ${p.unit}</td>
                      <td>
                        ${p.stock_qty <= 0
                          ? '<span class="badge badge-red">No Stock Left</span>'
                          : '<span class="badge badge-yellow">Running Low</span>'}
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

        </div>
      </div>
    `;

    // Date Filter & Refresh Events
    const dateInput  = document.getElementById('dash-date');
    const refreshBtn = document.getElementById('btn-refresh-dash');

    dateInput.addEventListener('change', async () => {
      const selected = dateInput.value;
      if (!selected) return;
      // Re-render the full dashboard for the selected date
      container._dashDate = selected;
      AdminDashboard._renderForDate(container, selected);
    });

    refreshBtn.addEventListener('click', () => {
      const selected = dateInput.value || Utils.today();
      AdminDashboard._renderForDate(container, selected);
      Utils.toast('Home page refreshed!', 'info');
    });
  },

  async _renderForDate(container, date) {
    const data        = await window.electronAPI.getDailyReport(date);
    const returnsList = await window.electronAPI.getReturns();
    const suggestions = await window.electronAPI.getSuggestions({ status: 'pending' });
    const auditLogs   = await window.electronAPI.getAuditLogs();
    // Re-use render but pass a temp container approach — simplest fix is full re-render
    await AdminDashboard.render(container);
  },

  _renderNotificationsFeed(sales, returnsList, suggestions, lowStock) {
    const feeds = [];

    if (lowStock.length > 0) {
      feeds.push(`<div class="fs-12 p-2 rounded" style="background:var(--yellow-dim);border:1px solid var(--yellow);color:var(--yellow)">
        <strong>${Icons.warning} Items Almost Finished:</strong> ${lowStock.length} item(s) are running very low!
      </div>`);
    }

    if (suggestions.length > 0) {
      feeds.push(`<div class="fs-12 p-2 rounded" style="background:var(--accent-dim);border:1px solid var(--border);color:var(--text-1)">
        <strong>${Icons.suggestions} New Item Request:</strong> ${suggestions.length} user(s) have asked for new items to be stocked.
      </div>`);
    }

    if (returnsList.length > 0) {
      const latestRet = returnsList[0];
      feeds.push(`<div class="fs-12 p-2 rounded" style="background:var(--red-dim);border:1px solid var(--red);color:var(--red)">
        <strong>${Icons.returns} Item Returned:</strong> ${latestRet.product_name} (${latestRet.qty} pieces) returned by ${latestRet.returned_by_name}.
      </div>`);
    }

    if (sales.length > 0) {
      const latestSale = sales[0];
      feeds.push(`<div class="fs-12 p-2 rounded" style="background:var(--green-dim);border:1px solid var(--green);color:var(--green)">
        <strong>${Icons.check} Sale Done:</strong> Receipt ${latestSale.receipt_number} — ${Utils.currency(latestSale.total_amount)} collected.
      </div>`);
    }

    if (feeds.length === 0) {
      return `<div class="fs-12 text-dim p-2">Nothing to report right now</div>`;
    }

    return feeds.join('');
  }
};
