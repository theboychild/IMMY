// IMMY ELECTRONICS — Daily Sales View (Shows all sales registered per day)
'use strict';

const DailySalesView = {
  selectedDate: null,
  cachedData: null,

  async render(container) {
    this.selectedDate = this.selectedDate || Utils.today();
    const data = await window.electronAPI.getDailySalesDetailed(this.selectedDate);
    this.cachedData = data;

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: App.session.role === 'admin' ? 'dashboard' : 'pos' },
        { text: 'Daily Sales' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Daily Sales Log</h2>
          <p>Detailed view of all registered sales per day including items sold, revenue, profit, seller name, time, and receipt numbers</p>
        </div>
        <div class="page-header-actions" style="display:flex;align-items:center;gap:12px">
          <label for="ds-date-picker" style="font-weight:600;font-size:13px;color:var(--text-2)">Select Day:</label>
          <input type="date" id="ds-date-picker" class="form-control" value="${this.selectedDate}" style="width:160px;">
          <button id="btn-ds-refresh" class="btn btn-secondary" title="Refresh sales data">
            ${Icons.refresh} Refresh
          </button>
        </div>
      </div>

      <!-- Summary Stat Cards -->
      <div id="ds-stats-container">
        ${this._renderStatCards(data.totals)}
      </div>

      <!-- Filters & Search Bar -->
      <div class="card mb-4">
        <div class="form-row">
          <div class="search-wrap" style="flex:1">
            <span class="search-icon">${Icons.search}</span>
            <input type="text" id="ds-search-input" class="form-control" placeholder="Search by receipt # (rpt), item name, or seller name...">
          </div>
          <div style="width:200px">
            <select id="ds-seller-filter" class="form-control">
              <option value="">All Salespeople</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Sales Log Table -->
      <div class="card">
        <div class="table-wrap">
          <table id="ds-table">
            <thead>
              <tr>
                <th>Receipt # (RPT)</th>
                <th>Time</th>
                <th>Item(s) Sold</th>
                <th>Payment</th>
                <th style="text-align:right">How Much (Total)</th>
                <th style="text-align:right">What Profit</th>
                <th>Who Sold</th>
                <th style="text-align:center">Actions</th>
              </tr>
            </thead>
            <tbody id="ds-table-body">
              ${this._renderTableRows(data.sales)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    this._populateSellerFilter(data.sales);
    this._bindEvents(container);
  },

  _renderStatCards(totals = {}) {
    const revenue    = totals.revenue    || 0;
    const profit     = totals.profit     || 0;
    const count      = totals.count      || 0;
    const itemsCount = totals.itemsCount || 0;

    return `
      <div class="stat-grid mb-4">
        <div class="stat-card">
          <div class="stat-icon">${Icons.revenue}</div>
          <div class="stat-body">
            <div class="stat-label">Total Revenue (How Much)</div>
            <div class="stat-value text-green">${Utils.currency(revenue)}</div>
            <div class="stat-sub">${count} transactions registered</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.profit}</div>
          <div class="stat-body">
            <div class="stat-label">Total Profit (What Profit)</div>
            <div class="stat-value ${profit >= 0 ? 'text-sky' : 'text-red'}">${Utils.currency(profit)}</div>
            <div class="stat-sub">Net profit calculated</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.transactions}</div>
          <div class="stat-body">
            <div class="stat-label">Total Sales Registered</div>
            <div class="stat-value">${count}</div>
            <div class="stat-sub">Receipts issued today</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.package}</div>
          <div class="stat-body">
            <div class="stat-label">Total Quantity Sold</div>
            <div class="stat-value text-yellow">${itemsCount} pcs</div>
            <div class="stat-sub">Items delivered</div>
          </div>
        </div>
      </div>
    `;
  },

  _renderTableRows(sales = []) {
    if (!sales || sales.length === 0) {
      return Utils.emptyRow(8, 'No sales registered for this day');
    }

    return sales.map(s => {
      const timeStr = s.created_at
        ? new Date(s.created_at).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true })
        : '—';

      const itemsTxt = s.items_summary || (s.items && s.items.map(i => `${i.product_name} x${i.qty}`).join(', ')) || 'No items';
      const profitVal = s.profit || 0;
      const profitClass = profitVal > 0 ? 'badge-sky' : profitVal < 0 ? 'badge-red' : 'badge-neutral';

      return `
        <tr data-sale-id="${s.id}">
          <td>
            <span class="badge badge-neutral" style="font-weight:700;font-family:monospace;letter-spacing:0.5px">
              ${s.receipt_number}
            </span>
          </td>
          <td>
            <span style="font-size:12px;color:var(--text-2);font-weight:500">
              ${timeStr}
            </span>
          </td>
          <td style="max-width:280px">
            <div style="font-weight:600;color:var(--text-1);white-space:nowrap;overflow:hidden;text-overflow:ellipsis" title="${itemsTxt}">
              ${itemsTxt}
            </div>
            <div style="font-size:11px;color:var(--text-3)">${(s.items || []).length} line item(s)</div>
          </td>
          <td>
            <span class="badge badge-neutral">${s.payment_method || 'Cash'}</span>
          </td>
          <td style="text-align:right;font-weight:700;color:var(--green)">
            ${Utils.currency(s.total_amount)}
          </td>
          <td style="text-align:right;font-weight:700">
            <span class="badge ${profitClass}">
              ${Utils.currency(profitVal)}
            </span>
          </td>
          <td>
            <div style="font-weight:600;font-size:13px">${s.salesman_name}</div>
          </td>
          <td style="text-align:center">
            <div style="display:flex;align-items:center;justify-content:center;gap:6px">
              <button class="btn btn-secondary btn-sm btn-ds-detail" data-id="${s.id}" title="View item breakdown & receipt">
                ${Icons.eye} Details
              </button>
              <button class="btn btn-secondary btn-sm btn-ds-print" data-id="${s.id}" title="Print or PDF Receipt">
                ${Icons.printer}
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  _populateSellerFilter(sales = []) {
    const select = document.getElementById('ds-seller-filter');
    if (!select) return;

    const sellers = [...new Set(sales.map(s => s.salesman_name).filter(Boolean))];
    select.innerHTML = `<option value="">All Salespeople (${sellers.length})</option>` +
      sellers.map(name => `<option value="${name}">${name}</option>`).join('');
  },

  _bindEvents(container) {
    // Date Picker Change
    const datePicker = document.getElementById('ds-date-picker');
    datePicker.addEventListener('change', async (e) => {
      this.selectedDate = e.target.value;
      await this.reload();
    });

    // Refresh Button
    document.getElementById('btn-ds-refresh').addEventListener('click', async () => {
      await this.reload();
      Utils.toast('Daily sales data updated', 'info');
    });

    // Search and Filter Handlers
    const searchInput = document.getElementById('ds-search-input');
    const sellerFilter = document.getElementById('ds-seller-filter');

    const filterList = () => {
      const q = (searchInput.value || '').toLowerCase().trim();
      const sel = (sellerFilter.value || '').toLowerCase();

      if (!this.cachedData || !this.cachedData.sales) return;

      const filtered = this.cachedData.sales.filter(s => {
        const matchesQ = !q ||
          (s.receipt_number && s.receipt_number.toLowerCase().includes(q)) ||
          (s.salesman_name && s.salesman_name.toLowerCase().includes(q)) ||
          (s.items_summary && s.items_summary.toLowerCase().includes(q));

        const matchesSeller = !sel || (s.salesman_name && s.salesman_name.toLowerCase() === sel);

        return matchesQ && matchesSeller;
      });

      document.getElementById('ds-table-body').innerHTML = this._renderTableRows(filtered);
      this._bindRowActionEvents();
    };

    searchInput.addEventListener('input', filterList);
    sellerFilter.addEventListener('change', filterList);

    this._bindRowActionEvents();
  },

  _bindRowActionEvents() {
    // View Sale Details Modal
    document.querySelectorAll('.btn-ds-detail').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const saleId = Number(e.currentTarget.dataset.id);
        const saleDetail = await window.electronAPI.getSaleDetail(saleId);
        if (saleDetail) this._showSaleDetailModal(saleDetail);
      });
    });

    // Print Receipt
    document.querySelectorAll('.btn-ds-print').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const saleId = Number(e.currentTarget.dataset.id);
        const saleDetail = await window.electronAPI.getSaleDetail(saleId);
        if (saleDetail) {
          Utils.printReceipt(saleDetail, saleDetail.items || []);
        }
      });
    });
  },

  async reload() {
    const data = await window.electronAPI.getDailySalesDetailed(this.selectedDate);
    this.cachedData = data;
    document.getElementById('ds-stats-container').innerHTML = this._renderStatCards(data.totals);
    document.getElementById('ds-table-body').innerHTML = this._renderTableRows(data.sales);
    this._populateSellerFilter(data.sales);
    this._bindRowActionEvents();
  },

  _showSaleDetailModal(sale) {
    const items = sale.items || [];
    const timeStr = sale.created_at ? new Date(sale.created_at).toLocaleString() : '—';

    const bodyHTML = `
      <div style="font-size:13px;line-height:1.5;color:var(--text-1)">
        <!-- Header details -->
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px;background:var(--bg-inset);padding:12px;border-radius:var(--r-md);border:1px solid var(--border)">
          <div>
            <div style="font-size:11px;color:var(--text-3);text-transform:uppercase">Receipt Number</div>
            <div style="font-size:16px;font-weight:800;color:var(--accent)">${sale.receipt_number}</div>
          </div>
          <div>
            <div style="font-size:11px;color:var(--text-3);text-transform:uppercase">Registered Time</div>
            <div style="font-size:13px;font-weight:600">${timeStr}</div>
          </div>
          <div>
            <div style="font-size:11px;color:var(--text-3);text-transform:uppercase">Salesperson (Who Sold)</div>
            <div style="font-size:13px;font-weight:600">${sale.salesman_name}</div>
          </div>
          <div>
            <div style="font-size:11px;color:var(--text-3);text-transform:uppercase">Payment Method</div>
            <div style="font-size:13px;font-weight:600">${sale.payment_method || 'Cash'}</div>
          </div>
        </div>

        <!-- Line items table -->
        <h4 style="font-size:14px;font-weight:700;margin-bottom:8px">Itemised Sale Breakdown</h4>
        <div class="table-wrap mb-3" style="max-height:220px;overflow-y:auto">
          <table>
            <thead>
              <tr>
                <th>Item (Product)</th>
                <th style="text-align:center">Qty</th>
                <th style="text-align:right">Unit Price</th>
                <th style="text-align:right">Unit Cost</th>
                <th style="text-align:right">Subtotal</th>
                <th style="text-align:right">Item Profit</th>
              </tr>
            </thead>
            <tbody>
              ${items.map(i => `
                <tr>
                  <td style="font-weight:600">${i.product_name}</td>
                  <td style="text-align:center">${i.qty}</td>
                  <td style="text-align:right">${Utils.currency(i.unit_price)}</td>
                  <td style="text-align:right;color:var(--text-2)">${Utils.currency(i.unit_cost)}</td>
                  <td style="text-align:right;font-weight:700">${Utils.currency(i.subtotal)}</td>
                  <td style="text-align:right;font-weight:700;color:var(--green)">${Utils.currency(i.profit)}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>

        <!-- Summary Totals -->
        <div style="display:flex;justify-content:flex-end;gap:20px;background:var(--bg-inset);padding:12px;border-radius:var(--r-md);border:1px solid var(--border)">
          <div>
            <span style="font-size:12px;color:var(--text-2)">Total Paid (How Much):</span>
            <span style="font-size:16px;font-weight:800;color:var(--green);margin-left:6px">${Utils.currency(sale.total_amount)}</span>
          </div>
          <div>
            <span style="font-size:12px;color:var(--text-2)">Total Profit (What Profit):</span>
            <span style="font-size:16px;font-weight:800;color:var(--sky);margin-left:6px">${Utils.currency(sale.profit)}</span>
          </div>
        </div>
      </div>
    `;

    const footerHTML = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Close</button>
      <button class="btn btn-primary" id="btn-modal-print-pdf">
        ${Icons.download} Download PDF Receipt
      </button>
    `;

    App.openModal(`Sale Details — ${sale.receipt_number}`, bodyHTML, footerHTML);

    const pdfBtn = document.getElementById('btn-modal-print-pdf');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        Utils.downloadReceiptPDF(sale, items);
      });
    }
  }
};
