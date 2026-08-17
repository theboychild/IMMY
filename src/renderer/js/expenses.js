// IMMY ELECTRONICS — Expenses View (Registers & shows all daily operational expenses)
'use strict';

const ExpensesView = {
  selectedDate: null,
  cachedData: null,

  async render(container) {
    this.selectedDate = this.selectedDate || Utils.today();

    const data = await window.electronAPI.getExpenses({ date: this.selectedDate });
    this.cachedData = data;

    // Fetch daily sales revenue to compute net balance
    let dailySalesRevenue = 0;
    try {
      const salesReport = await window.electronAPI.getDailySalesDetailed(this.selectedDate);
      dailySalesRevenue = salesReport?.totals?.revenue || 0;
    } catch (_) {}

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: App.session.role === 'admin' ? 'dashboard' : 'pos' },
        { text: 'Expenses' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Daily Expenses Tracker</h2>
          <p>Register and track all business and operational expenses (e.g., food, UMEME bills, water, transport, rent, repairs) per day</p>
        </div>
        <div class="page-header-actions" style="display:flex;align-items:center;gap:12px">
          <label for="exp-date-picker" style="font-weight:600;font-size:13px;color:var(--text-2)">Select Day:</label>
          <input type="date" id="exp-date-picker" class="form-control" value="${this.selectedDate}" style="width:160px;">
          <button id="btn-add-expense" class="btn btn-primary">
            ${Icons.plus} Register Expense
          </button>
        </div>
      </div>

      <!-- Stat Cards -->
      <div id="exp-stats-container">
        ${this._renderStatCards(data, dailySalesRevenue)}
      </div>

      <!-- Filters & Search Bar -->
      <div class="card mb-4">
        <div class="form-row">
          <div class="search-wrap" style="flex:1">
            <span class="search-icon">${Icons.search}</span>
            <input type="text" id="exp-search-input" class="form-control" placeholder="Search expenses by description, category, or recorder...">
          </div>
          <div style="width:200px">
            <select id="exp-category-filter" class="form-control">
              <option value="">All Categories</option>
              <option value="Food">Food / Meals</option>
              <option value="Bills">Bills & Tokens</option>
              <option value="Transport">Transport / Delivery</option>
              <option value="Utilities">Utilities (Electricity/Water)</option>
              <option value="Rent">Rent</option>
              <option value="Salaries">Salaries / Wages</option>
              <option value="Airtime/Data">Airtime & Internet</option>
              <option value="Maintenance">Maintenance & Repairs</option>
              <option value="Supplies">Shop Supplies</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Expenses Log Table -->
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date & Time</th>
                <th>Category</th>
                <th>Description / Purpose</th>
                <th style="text-align:right">Amount (UGX)</th>
                <th>Registered By</th>
                <th style="text-align:center">Actions</th>
              </tr>
            </thead>
            <tbody id="exp-table-body">
              ${this._renderTableRows(data.expenses)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    this._bindEvents(container);
  },

  _renderStatCards(data = {}, salesRevenue = 0) {
    const totalExp    = data.total_amount || 0;
    const count       = data.count        || 0;
    const categories  = data.categoryTotals || {};

    // Find top expense category
    let topCat = 'None';
    let maxCatAmt = 0;
    for (const [cat, amt] of Object.entries(categories)) {
      if (amt > maxCatAmt) {
        maxCatAmt = amt;
        topCat = cat;
      }
    }

    const netCashflow = salesRevenue - totalExp;

    return `
      <div class="stat-grid mb-4">
        <div class="stat-card">
          <div class="stat-icon text-red">${Icons.expenses}</div>
          <div class="stat-body">
            <div class="stat-label">Total Expenses Registered</div>
            <div class="stat-value text-red">${Utils.currency(totalExp)}</div>
            <div class="stat-sub">${count} expense record(s) logged</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.clipboard}</div>
          <div class="stat-body">
            <div class="stat-label">Highest Expense Category</div>
            <div class="stat-value" style="font-size:20px;font-weight:700">${topCat}</div>
            <div class="stat-sub">${maxCatAmt > 0 ? Utils.currency(maxCatAmt) : 'No expenses'}</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.revenue}</div>
          <div class="stat-body">
            <div class="stat-label">Sales Revenue Today</div>
            <div class="stat-value text-green">${Utils.currency(salesRevenue)}</div>
            <div class="stat-sub">From registered receipts</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.profit}</div>
          <div class="stat-body">
            <div class="stat-label">Net Daily Cash Flow</div>
            <div class="stat-value ${netCashflow >= 0 ? 'text-sky' : 'text-red'}">${Utils.currency(netCashflow)}</div>
            <div class="stat-sub">Revenue minus Expenses</div>
          </div>
        </div>
      </div>
    `;
  },

  _renderTableRows(expenses = []) {
    if (!expenses || expenses.length === 0) {
      return Utils.emptyRow(6, 'No expenses registered for this day');
    }

    return expenses.map(e => {
      const timeStr = e.created_at
        ? new Date(e.created_at).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        : '—';

      const catBadge = this._getCategoryBadge(e.category);

      return `
        <tr data-exp-id="${e.id}">
          <td style="font-size:12px;color:var(--text-2);font-weight:500">
            ${timeStr}
          </td>
          <td>${catBadge}</td>
          <td style="font-weight:600;color:var(--text-1);max-width:300px">
            ${e.description}
          </td>
          <td style="text-align:right;font-weight:800;color:var(--red)">
            ${Utils.currency(e.amount)}
          </td>
          <td>
            <div style="font-weight:600;font-size:13px">${e.recorded_by_name}</div>
          </td>
          <td style="text-align:center">
            <button class="btn btn-danger btn-sm btn-exp-delete" data-id="${e.id}" title="Delete expense record">
              ${Icons.trash} Delete
            </button>
          </td>
        </tr>
      `;
    }).join('');
  },

  _getCategoryBadge(cat = '') {
    switch (cat.toLowerCase()) {
      case 'food':
        return `<span class="badge badge-yellow">${cat}</span>`;
      case 'bills':
      case 'utilities':
        return `<span class="badge badge-red">${cat}</span>`;
      case 'transport':
        return `<span class="badge badge-sky">${cat}</span>`;
      case 'rent':
      case 'salaries':
        return `<span class="badge badge-neutral" style="font-weight:700">${cat}</span>`;
      default:
        return `<span class="badge badge-neutral">${cat}</span>`;
    }
  },

  _bindEvents(container) {
    // Date picker
    const datePicker = document.getElementById('exp-date-picker');
    datePicker.addEventListener('change', async (e) => {
      this.selectedDate = e.target.value;
      await this.reload();
    });

    // Add Expense Modal
    document.getElementById('btn-add-expense').addEventListener('click', () => {
      this._showRegisterExpenseModal();
    });

    // Search and category filter
    const searchInput = document.getElementById('exp-search-input');
    const catFilter   = document.getElementById('exp-category-filter');

    const filterList = () => {
      const q   = (searchInput.value || '').toLowerCase().trim();
      const cat = (catFilter.value || '').toLowerCase();

      if (!this.cachedData || !this.cachedData.expenses) return;

      const filtered = this.cachedData.expenses.filter(e => {
        const matchesQ = !q ||
          (e.description && e.description.toLowerCase().includes(q)) ||
          (e.recorded_by_name && e.recorded_by_name.toLowerCase().includes(q)) ||
          (e.category && e.category.toLowerCase().includes(q));

        const matchesCat = !cat || (e.category && e.category.toLowerCase() === cat);

        return matchesQ && matchesCat;
      });

      document.getElementById('exp-table-body').innerHTML = this._renderTableRows(filtered);
      this._bindDeleteButtons();
    };

    searchInput.addEventListener('input', filterList);
    catFilter.addEventListener('change', filterList);

    this._bindDeleteButtons();
  },

  _bindDeleteButtons() {
    document.querySelectorAll('.btn-exp-delete').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const expId = Number(e.currentTarget.dataset.id);
        const ok = await Utils.confirm({
          title: 'Delete Expense Record?',
          message: 'Are you sure you want to delete this registered expense record? This action cannot be undone.',
          confirmText: 'Delete Expense',
          confirmClass: 'btn-danger'
        });

        if (ok) {
          const res = await window.electronAPI.deleteExpense(expId);
          if (res.success) {
            Utils.toast('Expense deleted successfully', 'success');
            await this.reload();
          } else {
            Utils.toast(res.message || 'Failed to delete expense', 'error');
          }
        }
      });
    });
  },

  async reload() {
    const data = await window.electronAPI.getExpenses({ date: this.selectedDate });
    this.cachedData = data;

    let dailySalesRevenue = 0;
    try {
      const salesReport = await window.electronAPI.getDailySalesDetailed(this.selectedDate);
      dailySalesRevenue = salesReport?.totals?.revenue || 0;
    } catch (_) {}

    document.getElementById('exp-stats-container').innerHTML = this._renderStatCards(data, dailySalesRevenue);
    document.getElementById('exp-table-body').innerHTML = this._renderTableRows(data.expenses);
    this._bindDeleteButtons();
  },

  _showRegisterExpenseModal() {
    const user = App.session;

    const bodyHTML = `
      <form id="form-register-expense" style="display:flex;flex-direction:column;gap:14px">
        <div class="form-group">
          <label class="form-label" for="modal-exp-category">Expense Category <span style="color:var(--red)">*</span></label>
          <select id="modal-exp-category" class="form-control" required>
            <option value="Food">Food / Meals</option>
            <option value="Bills">Bills & Tokens</option>
            <option value="Transport">Transport / Delivery (Boda/Taxi)</option>
            <option value="Utilities">Utilities (UMEME Electricity / Water)</option>
            <option value="Rent">Rent</option>
            <option value="Salaries">Salaries / Wages</option>
            <option value="Airtime/Data">Airtime & Internet Data</option>
            <option value="Maintenance">Maintenance & Repairs</option>
            <option value="Supplies">Shop Supplies & Packaging</option>
            <option value="Other">Other Expenses</option>
          </select>
        </div>

        <div class="form-group">
          <label class="form-label" for="modal-exp-amount">Amount in UGX <span style="color:var(--red)">*</span></label>
          <input type="number" id="modal-exp-amount" class="form-control" placeholder="e.g. 15000" min="1" step="100" required>
        </div>

        <div class="form-group">
          <label class="form-label" for="modal-exp-desc">Description / Purpose <span style="color:var(--red)">*</span></label>
          <textarea id="modal-exp-desc" class="form-control" rows="3" placeholder="Explain what the money was spent on (e.g., Staff lunch for 3 people, UMEME token purchase, Water bill payment)" required></textarea>
        </div>

        <div class="form-group">
          <label class="form-label" for="modal-exp-date">Expense Date</label>
          <input type="date" id="modal-exp-date" class="form-control" value="${this.selectedDate}" required>
        </div>

        <div style="font-size:12px;color:var(--text-3);background:var(--bg-inset);padding:8px 12px;border-radius:var(--r-sm)">
          Recorded by: <strong>${user.full_name} (${user.role})</strong>
        </div>
      </form>
    `;

    const footerHTML = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-save-expense">
        ${Icons.plus} Save Expense
      </button>
    `;

    App.openModal('Register Daily Expense', bodyHTML, footerHTML);

    document.getElementById('btn-save-expense').addEventListener('click', async () => {
      const form = document.getElementById('form-register-expense');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      const category         = document.getElementById('modal-exp-category').value;
      const amount           = Number(document.getElementById('modal-exp-amount').value);
      const description      = document.getElementById('modal-exp-desc').value.trim();
      const expense_date     = document.getElementById('modal-exp-date').value;
      const recorded_by      = user.id;
      const recorded_by_name = user.full_name;

      const btn = document.getElementById('btn-save-expense');
      btn.disabled = true;
      btn.textContent = 'Saving...';

      const res = await window.electronAPI.addExpense({
        category,
        amount,
        description,
        expense_date,
        recorded_by,
        recorded_by_name
      });

      if (res.success) {
        App.closeModal();
        Utils.toast('Expense registered successfully!', 'success');
        this.selectedDate = expense_date;
        await this.reload();
      } else {
        btn.disabled = false;
        btn.innerHTML = `${Icons.plus} Save Expense`;
        Utils.toast(res.message || 'Failed to register expense', 'error');
      }
    });
  }
};
