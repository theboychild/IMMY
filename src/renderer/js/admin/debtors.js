// IMMY ELECTRONICS — Admin Debtors View (People Owing Money)
'use strict';

const AdminDebtors = {
  async render(container) {
    const user = App.session;
    const debtors = await window.electronAPI.getDebtors();

    let totalOwed = 0;
    let totalPaid = 0;
    let unpaidCount = 0;
    let waivedCount = 0;

    debtors.forEach(d => {
      totalOwed += (d.balance_owed || 0);
      totalPaid += (d.amount_paid || 0);
      if (d.status === 'unpaid' || d.status === 'partial') unpaidCount++;
      if (d.status === 'waived') waivedCount++;
    });

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'dashboard' },
        { text: 'Debtors' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Debtors</h2>
          <p>Track customers owing money, record payments, or waive balances</p>
        </div>
        <div class="page-header-actions">
          <button id="btn-add-debtor" class="btn btn-primary">${Icons.plus} Add Debtor</button>
        </div>
      </div>

      <!-- KPI Cards -->
      <div class="stat-grid mb-4">
        <div class="stat-card">
          <div class="stat-icon">${Icons.revenue}</div>
          <div class="stat-body">
            <div class="stat-label">Total Money Owed</div>
            <div class="stat-value text-red">${Utils.currency(totalOwed)}</div>
            <div class="stat-sub">${unpaidCount} people still owing</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.check}</div>
          <div class="stat-body">
            <div class="stat-label">Money Paid Back</div>
            <div class="stat-value text-green">${Utils.currency(totalPaid)}</div>
            <div class="stat-sub">Collected from credit</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.users}</div>
          <div class="stat-body">
            <div class="stat-label">Total Debtors Listed</div>
            <div class="stat-value">${debtors.length}</div>
            <div class="stat-sub">People registered</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.shield}</div>
          <div class="stat-body">
            <div class="stat-label">Waived</div>
            <div class="stat-value text-sky">${waivedCount}</div>
            <div class="stat-sub">Forgiven by Admin</div>
          </div>
        </div>
      </div>

      <!-- Filters & Search Bar -->
      <div class="card mb-4">
        <div class="form-row">
          <div class="search-wrap">
            <span class="search-icon">${Icons.search}</span>
            <input type="text" id="debtor-search" class="form-control" placeholder="Search by name, phone, or item...">
          </div>
          <div>
            <select id="debtor-status-filter" class="form-control">
              <option value="">All</option>
              <option value="unpaid">Unpaid</option>
              <option value="partial">Partial</option>
              <option value="cleared">Cleared</option>
              <option value="waived">Waived</option>
            </select>
          </div>
        </div>
      </div>

      <!-- Debtors Table -->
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
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="debtors-table-body">
              ${this._renderRows(debtors)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Filter Listeners
    const searchInput = document.getElementById('debtor-search');
    const statusSelect = document.getElementById('debtor-status-filter');

    const filterHandler = async () => {
      const filtered = await window.electronAPI.getDebtors({
        search: searchInput.value,
        status: statusSelect.value
      });
      document.getElementById('debtors-table-body').innerHTML = this._renderRows(filtered);
    };

    searchInput.addEventListener('input', filterHandler);
    statusSelect.addEventListener('change', filterHandler);

    // Add Debtor Button
    document.getElementById('btn-add-debtor').addEventListener('click', () => {
      this.showAddModal();
    });

    // Table Click Delegation
    container.addEventListener('click', async (e) => {
      const payBtn    = e.target.closest('.btn-pay-debtor');
      const waiveBtn  = e.target.closest('.btn-waive-debtor');
      const editBtn   = e.target.closest('.btn-edit-debtor');
      const delBtn    = e.target.closest('.btn-delete-debtor');

      if (payBtn) {
        const id = payBtn.dataset.id;
        const d  = await window.electronAPI.getDebtor(id);
        if (d) this.showPayModal(d);
      }

      if (waiveBtn) {
        const id = waiveBtn.dataset.id;
        const d  = await window.electronAPI.getDebtor(id);
        if (d) this.showWaiveModal(d);
      }

      if (editBtn) {
        const id = editBtn.dataset.id;
        const d  = await window.electronAPI.getDebtor(id);
        if (d) this.showEditModal(d);
      }

      if (delBtn) {
        const id = delBtn.dataset.id;
        const name = delBtn.dataset.name;
        const confirmed = await Utils.confirm({
          title: 'Remove Debtor',
          message: `Remove <strong>"${name}"</strong> from the debtors list?`,
          confirmText: 'Remove',
          confirmClass: 'btn-danger'
        });
        if (confirmed) {
          await window.electronAPI.deleteDebtor(id);
          Utils.toast(`Removed "${name}"`, 'success');
          App.navigate('debtors');
        }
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
      const canWaive = d.balance_owed > 0 && d.status !== 'waived';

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
            <div style="display:flex;gap:4px">
              ${canPay ? `<button class="btn btn-primary btn-xs btn-pay-debtor" data-id="${d.id}">${Icons.payment} Pay</button>` : ''}
              ${canWaive ? `<button class="btn btn-secondary btn-xs btn-waive-debtor" data-id="${d.id}">${Icons.shield} Forgive</button>` : ''}
              <button class="btn btn-secondary btn-xs btn-edit-debtor" data-id="${d.id}">${Icons.edit}</button>
              <button class="btn btn-danger btn-xs btn-delete-debtor" data-id="${d.id}" data-name="${d.customer_name}">${Icons.trash}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  async showAddModal() {
    const user = App.session;
    const products = await window.electronAPI.getProducts();
    const inStock  = products.filter(p => p.stock_qty > 0);

    const productOptions = inStock.map(p =>
      `<option value="${p.id}" data-name="${p.name}" data-price="${p.selling_price}" data-stock="${p.stock_qty}">${p.name} — UGX ${Utils.currency(p.selling_price)} (${p.stock_qty} left)</option>`
    ).join('');

    const body = `
      <div id="add-debtor-form">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Customer Name *</label>
            <input type="text" id="adm-name" class="form-control" placeholder="e.g. John Mukasa" autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Phone Number</label>
            <input type="text" id="adm-phone" class="form-control" placeholder="e.g. 0771234567">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Add Items Taken</label>
          <div style="display:flex;gap:8px;align-items:flex-end">
            <select id="adm-product-pick" class="form-control" style="flex:1">
              <option value="">-- Pick an item from stock --</option>
              ${productOptions}
            </select>
            <input type="number" id="adm-qty-pick" class="form-control" style="width:80px" min="1" value="1" placeholder="Qty">
            <button type="button" id="btn-adm-add-item" class="btn btn-secondary btn-sm" style="white-space:nowrap">+ Add</button>
          </div>
        </div>

        <div id="adm-cart" style="margin-bottom:12px;min-height:40px"></div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Total (Auto)</label>
            <div id="adm-total-display" class="form-control fw-800 text-green" style="background:var(--bg-inset)">UGX 0</div>
          </div>
          <div class="form-group">
            <label class="form-label">Paid Now (UGX)</label>
            <input type="number" step="1" id="adm-deposit" class="form-control" placeholder="0" min="0" value="0">
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Notes</label>
          <textarea id="adm-notes" class="form-control" placeholder="e.g. Promised to pay on Friday"></textarea>
        </div>
      </div>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-save-debtor">${Icons.plus} Save Debtor</button>
    `;

    App.openModal('Add Debtor', body, footer);

    // ── Cart Logic ──────────────────────────────────────────────────────────
    let cart = []; // { product_id, product_name, unit_price, qty, subtotal }

    const renderCart = () => {
      const cartEl = document.getElementById('adm-cart');
      const totalEl = document.getElementById('adm-total-display');
      const total = cart.reduce((s, i) => s + i.subtotal, 0);
      totalEl.textContent = Utils.currency(total);

      if (cart.length === 0) {
        cartEl.innerHTML = `<div class="fs-12 text-dim" style="padding:8px 0">No items added yet.</div>`;
        return;
      }

      cartEl.innerHTML = `
        <div style="border:1px solid var(--border);border-radius:var(--r-md);overflow:hidden">
          <table style="width:100%;border-collapse:collapse">
            <thead>
              <tr style="background:var(--bg-inset)">
                <th style="padding:6px 10px;text-align:left;font-size:11px">Item</th>
                <th style="padding:6px 10px;text-align:center;font-size:11px">Qty</th>
                <th style="padding:6px 10px;text-align:right;font-size:11px">Price Each</th>
                <th style="padding:6px 10px;text-align:right;font-size:11px">Total</th>
                <th style="padding:6px 10px;font-size:11px"></th>
              </tr>
            </thead>
            <tbody>
              ${cart.map((item, idx) => `
                <tr style="border-top:1px solid var(--border)">
                  <td style="padding:6px 10px;font-size:12px"><strong>${item.product_name}</strong></td>
                  <td style="padding:6px 10px;text-align:center;font-size:12px">${item.qty}</td>
                  <td style="padding:6px 10px;text-align:right;font-size:12px">${Utils.currency(item.unit_price)}</td>
                  <td style="padding:6px 10px;text-align:right;font-size:12px;color:var(--green)"><strong>${Utils.currency(item.subtotal)}</strong></td>
                  <td style="padding:6px 10px;text-align:center">
                    <button class="btn btn-danger btn-xs btn-adm-remove-item" data-idx="${idx}">×</button>
                  </td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      `;

      // Remove item buttons
      cartEl.querySelectorAll('.btn-adm-remove-item').forEach(btn => {
        btn.addEventListener('click', () => {
          cart.splice(Number(btn.dataset.idx), 1);
          renderCart();
        });
      });
    };

    renderCart();

    document.getElementById('btn-adm-add-item').addEventListener('click', () => {
      const sel   = document.getElementById('adm-product-pick');
      const qtyEl = document.getElementById('adm-qty-pick');
      const opt   = sel.options[sel.selectedIndex];
      if (!sel.value) { Utils.toast('Pick an item first', 'error'); return; }
      const qty = Math.max(1, parseInt(qtyEl.value) || 1);
      const maxStock = parseFloat(opt.dataset.stock) || 0;
      if (qty > maxStock) { Utils.toast(`Only ${maxStock} in stock`, 'error'); return; }
      const existing = cart.find(i => i.product_id === Number(sel.value));
      if (existing) {
        existing.qty += qty;
        existing.subtotal = existing.qty * existing.unit_price;
      } else {
        cart.push({
          product_id:   Number(sel.value),
          product_name: opt.dataset.name,
          unit_price:   parseFloat(opt.dataset.price) || 0,
          qty,
          subtotal:     qty * (parseFloat(opt.dataset.price) || 0)
        });
      }
      qtyEl.value = 1;
      renderCart();
    });

    // ── Save ───────────────────────────────────────────────────────────────
    document.getElementById('btn-save-debtor').addEventListener('click', async () => {
      const customer_name = document.getElementById('adm-name').value.trim();
      const phone         = document.getElementById('adm-phone').value.trim();
      const amount_paid   = parseFloat(document.getElementById('adm-deposit').value) || 0;
      const notes         = document.getElementById('adm-notes').value.trim();

      if (!customer_name) { Utils.toast('Please type the customer name', 'error'); return; }
      if (cart.length === 0) { Utils.toast('Please add at least one item', 'error'); return; }

      const res = await window.electronAPI.addDebtor({
        customer_name, phone, amount_paid, notes,
        items: cart,
        created_by: user.id,
        created_by_name: user.full_name
      });

      if (res.success) {
        Utils.toast(`Debtor "${customer_name}" saved! Total: ${Utils.currency(res.total_amount)}`, 'success');
        App.closeModal();
        App.navigate('debtors');
      } else {
        Utils.toast(res.message || 'Failed to save', 'error');
      }
    });
  },

  showPayModal(d) {
    const body = `
      <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--r-md);padding:14px;margin-bottom:16px">
        <div style="font-size:15px;font-weight:700">${d.customer_name}</div>
        <div class="fs-12 text-dim mt-1">Items: ${d.items_taken}</div>
        <div style="display:flex;gap:12px;margin-top:10px" class="fs-12">
          <div>Total Price: <strong>${Utils.currency(d.total_amount)}</strong></div>
          <div>Paid So Far: <strong class="text-green">${Utils.currency(d.amount_paid)}</strong></div>
          <div>Money Still Owed: <strong class="text-red">${Utils.currency(d.balance_owed)}</strong></div>
        </div>
      </div>
      <form id="pay-debt-form">
        <div class="form-group">
          <label class="form-label">Money Paid Now (UGX) *</label>
          <input type="number" step="1" id="pm-pay-amt" class="form-control" placeholder="Type money paid now" required autofocus max="${d.balance_owed}">
          <div class="form-hint">Max to clear debt: ${Utils.currency(d.balance_owed)}</div>
        </div>
        <div class="form-group">
          <label class="form-label">Note</label>
          <input type="text" id="pm-pay-note" class="form-control" placeholder="e.g. Paid via Cash / MTN MoMo">
        </div>
      </form>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-confirm-pay">${Icons.payment} Record Payment</button>
    `;

    App.openModal(`Pay: ${d.customer_name}`, body, footer);

    document.getElementById('btn-confirm-pay').addEventListener('click', async () => {
      const payAmt = parseFloat(document.getElementById('pm-pay-amt').value);
      const note   = document.getElementById('pm-pay-note').value.trim();

      if (isNaN(payAmt) || payAmt <= 0) {
        Utils.toast('Please type a valid payment amount greater than zero', 'error');
        return;
      }

      const res = await window.electronAPI.payDebtor({
        id: d.id,
        payment_amount: payAmt,
        notes: note
      });

      if (res.success) {
        const msg = res.balance_owed <= 0
          ? `${d.customer_name} - fully cleared!`
          : `Payment saved. Balance left: ${Utils.currency(res.balance_owed)}`;
        Utils.toast(msg, 'success');
        App.closeModal();
        App.navigate('debtors');
      } else {
        Utils.toast(res.message || 'Failed to record payment', 'error');
      }
    });
  },

  showWaiveModal(d) {
    const body = `
      <div style="background:var(--red-dim);border:1px solid var(--red);border-radius:var(--r-md);padding:14px;margin-bottom:16px;color:var(--red)">
        <strong>Waiving debt for: ${d.customer_name}</strong>
        <div class="fs-12 mt-1">Balance owed: <strong>${Utils.currency(d.balance_owed)}</strong></div>
      </div>
      <div class="form-group">
        <label class="form-label">Why are you waiving this? *</label>
        <textarea id="wm-reason" class="form-control" placeholder="Type reason (e.g. Customer is family / Item was defective)" required autofocus></textarea>
      </div>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-danger" id="btn-confirm-waive">${Icons.shield} Waive Debt</button>
    `;

    App.openModal(`Waive: ${d.customer_name}`, body, footer);

    document.getElementById('btn-confirm-waive').addEventListener('click', async () => {
      const reason = document.getElementById('wm-reason').value.trim();
      if (!reason) {
        Utils.toast('Please type a reason for waiving', 'error');
        return;
      }

      const res = await window.electronAPI.waiveDebtor({
        id: d.id,
        reason
      });

      if (res.success) {
        Utils.toast(`Debt waived for ${d.customer_name}`, 'warning');
        App.closeModal();
        App.navigate('debtors');
      } else {
        Utils.toast(res.message || 'Failed to waive debt', 'error');
      }
    });
  },

  showEditModal(d) {
    const body = `
      <form id="edit-debtor-form">
        <div class="form-group">
          <label class="form-label">Person's Full Name *</label>
          <input type="text" id="edm-name" class="form-control" value="${d.customer_name}" required>
        </div>
        <div class="form-group">
          <label class="form-label">Phone Number</label>
          <input type="text" id="edm-phone" class="form-control" value="${d.phone || ''}">
        </div>
        <div class="form-group">
          <label class="form-label">Items Taken *</label>
          <input type="text" id="edm-items" class="form-control" value="${d.items_taken}" required>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Total Price (UGX) *</label>
            <input type="number" step="1" id="edm-total" class="form-control" value="${d.total_amount}" required min="1">
          </div>
          <div class="form-group">
            <label class="form-label">Amount Paid So Far (UGX)</label>
            <input type="number" step="1" id="edm-paid" class="form-control" value="${d.amount_paid}" min="0">
          </div>
        </div>
        <div class="form-group">
          <label class="form-label">Status</label>
          <select id="edm-status" class="form-control">
            <option value="unpaid" ${d.status === 'unpaid' ? 'selected' : ''}>Unpaid</option>
            <option value="partial" ${d.status === 'partial' ? 'selected' : ''}>Partially Paid</option>
            <option value="cleared" ${d.status === 'cleared' ? 'selected' : ''}>Cleared (Paid 100%)</option>
            <option value="waived" ${d.status === 'waived' ? 'selected' : ''}>Waived (Forgiven)</option>
          </select>
        </div>
        <div class="form-group">
          <label class="form-label">Notes</label>
          <textarea id="edm-notes" class="form-control">${d.notes || ''}</textarea>
        </div>
      </form>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-save-edit-debtor">${Icons.edit} Save Changes</button>
    `;

    App.openModal(`Edit: ${d.customer_name}`, body, footer);

    document.getElementById('btn-save-edit-debtor').addEventListener('click', async () => {
      const customer_name = document.getElementById('edm-name').value.trim();
      const phone         = document.getElementById('edm-phone').value.trim();
      const items_taken   = document.getElementById('edm-items').value.trim();
      const total_amount  = parseFloat(document.getElementById('edm-total').value);
      const amount_paid   = parseFloat(document.getElementById('edm-paid').value) || 0;
      const status        = document.getElementById('edm-status').value;
      const notes         = document.getElementById('edm-notes').value.trim();

      if (!customer_name || !items_taken || isNaN(total_amount) || total_amount <= 0) {
        Utils.toast('Please type valid details and total price', 'error');
        return;
      }

      const res = await window.electronAPI.editDebtor(d.id, {
        customer_name, phone, items_taken, total_amount, amount_paid, status, notes
      });

      if (res.success) {
        Utils.toast(`Updated details for ${customer_name}`, 'success');
        App.closeModal();
        App.navigate('debtors');
      } else {
        Utils.toast(res.message || 'Failed to update entry', 'error');
      }
    });
  }
};
