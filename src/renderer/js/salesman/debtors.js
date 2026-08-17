// IMMY ELECTRONICS — Salesman Debtors View (People Owing Money)
'use strict';

const SalesmanDebtors = {
  async render(container) {
    const user = App.session;
    const debtors = await window.electronAPI.getDebtors();

    let totalOwed = 0;
    let unpaidCount = 0;

    debtors.forEach(d => {
      totalOwed += (d.balance_owed || 0);
      if (d.status === 'unpaid' || d.status === 'partial') unpaidCount++;
    });

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'pos' },
        { text: 'Debtors' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Debtors</h2>
          <p>View customers owing money and collect payments</p>
        </div>
        <div class="page-header-actions">
          <button id="btn-salesman-add-debtor" class="btn btn-primary">${Icons.plus} Add Debtor</button>
        </div>
      </div>

      <!-- KPI Summary -->
      <div class="stat-grid-2 mb-4">
        <div class="stat-card">
          <div class="stat-icon">${Icons.revenue}</div>
          <div class="stat-body">
            <div class="stat-label">Total Owed</div>
            <div class="stat-value text-red">${Utils.currency(totalOwed)}</div>
            <div class="stat-sub">${unpaidCount} debtors active</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.users}</div>
          <div class="stat-body">
            <div class="stat-label">Debtors</div>
            <div class="stat-value">${debtors.length}</div>
            <div class="stat-sub">On the list</div>
          </div>
        </div>
      </div>

      <!-- Search & Filter -->
      <div class="card mb-4">
        <div class="form-row">
          <div class="search-wrap">
            <span class="search-icon">${Icons.search}</span>
            <input type="text" id="sm-debtor-search" class="form-control" placeholder="Search by name, phone, or item...">
          </div>
          <div>
            <select id="sm-debtor-status-filter" class="form-control">
              <option value="">All</option>
              <option value="unpaid">Unpaid</option>
              <option value="partial">Partial</option>
              <option value="cleared">Cleared</option>
              <option value="waived">Waived</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Table -->
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Person Name</th>
                <th>Phone Number</th>
                <th>Items Taken</th>
                <th>Date Taken</th>
                <th>Total Price</th>
                <th>Paid So Far</th>
                <th>Money Still Owed</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="sm-debtors-table-body">
              ${this._renderRows(debtors)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Filters
    const searchInput = document.getElementById('sm-debtor-search');
    const statusSelect = document.getElementById('sm-debtor-status-filter');

    const filterHandler = async () => {
      const filtered = await window.electronAPI.getDebtors({
        search: searchInput.value,
        status: statusSelect.value
      });
      document.getElementById('sm-debtors-table-body').innerHTML = this._renderRows(filtered);
    };

    searchInput.addEventListener('input', filterHandler);
    statusSelect.addEventListener('change', filterHandler);

    // Add Button
    document.getElementById('btn-salesman-add-debtor').addEventListener('click', () => {
      AdminDebtors.showAddModal();
    });

    // Pay Button
    container.addEventListener('click', async (e) => {
      const payBtn = e.target.closest('.btn-sm-pay-debtor');
      if (payBtn) {
        const id = payBtn.dataset.id;
        const d  = await window.electronAPI.getDebtor(id);
        if (d) AdminDebtors.showPayModal(d);
      }
    });
  },

  _renderRows(debtors) {
    if (!debtors || debtors.length === 0) {
      return Utils.emptyRow(9, 'No debtors found');
    }

    return debtors.map(d => {
      let badgeClass = 'badge-unpaid';
      let statusText = 'Unpaid';

      if (d.status === 'partial') {
        badgeClass = 'badge-partial';
        statusText = 'Partial';
      } else if (d.status === 'cleared') {
        badgeClass = 'badge-cleared';
        statusText = 'Cleared';
      } else if (d.status === 'waived') {
        badgeClass = 'badge-waived';
        statusText = 'Waived';
      }

      const canPay = d.balance_owed > 0 && d.status !== 'waived';

      return `
        <tr>
          <td>
            <strong>${d.customer_name}</strong>
            <div class="fs-11 text-dim">Added by: ${d.created_by_name}</div>
          </td>
          <td><span class="fs-12 text-muted">${d.phone || 'No phone'}</span></td>
          <td><strong>${d.items_taken}</strong>${d.notes ? `<div class="fs-11 text-dim">${d.notes}</div>` : ''}</td>
          <td><span class="fs-11 text-dim">${Utils.fmtDateTime(d.created_at)}</span></td>
          <td>${Utils.currency(d.total_amount)}</td>
          <td><span class="text-green">${Utils.currency(d.amount_paid)}</span></td>
          <td><strong class="${d.balance_owed > 0 ? 'text-red' : 'text-dim'}">${Utils.currency(d.balance_owed)}</strong></td>
          <td><span class="badge ${badgeClass}">${statusText}</span></td>
          <td>
            ${canPay ? `<button class="btn btn-primary btn-xs btn-sm-pay-debtor" data-id="${d.id}">${Icons.payment} Pay</button>` : '<span class="fs-11 text-dim">—</span>'}
          </td>
        </tr>
      `;
    }).join('');
  }
};
