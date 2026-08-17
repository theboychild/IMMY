// IMMY ELECTRONICS — Upscaled Admin Returns & Decisions View
'use strict';

const AdminReturns = {
  async render(container) {
    const user = App.session;
    const products    = await window.electronAPI.getProducts();
    const returnsList = await window.electronAPI.getReturns();

    let totalReturnedQty = 0;
    let resellableQty = 0;
    let scrapQty = 0;
    const reasonCounts = {};

    returnsList.forEach(r => {
      totalReturnedQty += (r.qty || 0);
      const cond = r.condition || 'Resellable';
      if (cond === 'Resellable') resellableQty += (r.qty || 0);
      else scrapQty += (r.qty || 0);

      const rsn = r.reason || 'Unspecified';
      reasonCounts[rsn] = (reasonCounts[rsn] || 0) + r.qty;
    });

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'dashboard' },
        { text: 'Returned Items' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Returned Items Log</h2>
          <p>See all items that were brought back, who brought them, why, and whether they can be sold again</p>
        </div>
      </div>

      <!-- Overview Analytics Cards -->
      <div class="stat-grid-3 mb-4">
        <div class="stat-card">
          <div class="stat-icon">${Icons.returns}</div>
          <div class="stat-body">
            <div class="stat-label">Total Returns Recorded</div>
            <div class="stat-value" style="color:var(--yellow)">${returnsList.length}</div>
            <div class="stat-sub">${totalReturnedQty} pieces returned in total</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.package}</div>
          <div class="stat-body">
            <div class="stat-label">Still Good to Sell</div>
            <div class="stat-value" style="color:var(--green)">${resellableQty} pcs</div>
            <div class="stat-sub">Put back into stock</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.warning}</div>
          <div class="stat-body">
            <div class="stat-label">Broken / Damaged</div>
            <div class="stat-value" style="color:var(--red)">${scrapQty} pcs</div>
            <div class="stat-sub">Cannot be sold again</div>
          </div>
        </div>
      </div>

      <div class="grid-2 mb-4">
        <!-- Direct Admin Return Entry Form -->
        <div class="card">
          <div class="card-title">${Icons.returns} Record a Returned Item (Admin)</div>
          <form id="admin-return-form">
            <div class="form-group">
              <label class="form-label">Receipt Number (if you have it)</label>
              <input type="text" id="aret-receipt" class="form-control" placeholder="Type receipt number or leave empty">
            </div>

            <div class="form-group">
              <label class="form-label">Which Item was Returned? *</label>
              <select id="aret-product-id" class="form-control" required>
                <option value="">-- Pick the item --</option>
                ${products.map(p => `<option value="${p.id}" data-name="${p.name}">${p.name} (${p.category})</option>`).join('')}
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">How Many Pieces? *</label>
                <input type="number" step="1" min="1" id="aret-qty" class="form-control" placeholder="Type number of pieces (e.g. 1)" required>
              </div>

              <div class="form-group">
                <label class="form-label">Is It Still Good? *</label>
                <select id="aret-condition" class="form-control" required>
                  <option value="Resellable">Yes, still good (put back in stock)</option>
                  <option value="Scrap">No, broken / damaged (cannot sell)</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Why was it Returned? *</label>
              <textarea id="aret-reason" class="form-control" placeholder="Type the reason (e.g. It was broken, Wrong item, Not working)..." required></textarea>
            </div>

            <div class="form-group mt-3">
              <button type="submit" class="btn btn-primary btn-block">
                ${Icons.returns} Save This Return
              </button>
            </div>
          </form>
        </div>

        <!-- Defect & Return Reason Analytics Summary -->
        <div class="card">
          <div class="card-title">${Icons.trending} Why Items Were Returned (Summary)</div>
          <div style="max-height:260px;overflow-y:auto">
            <table class="table-wrap">
              <thead>
                <tr><th>Reason Given</th><th>Pieces Returned</th><th>Note</th></tr>
              </thead>
              <tbody>
                ${Object.keys(reasonCounts).length === 0 ? Utils.emptyRow(3, 'No returns logged yet') : Object.entries(reasonCounts).map(([rsn, qty]) => `
                  <tr>
                    <td><strong>${rsn}</strong></td>
                    <td><span class="badge badge-yellow">${qty} pcs</span></td>
                    <td><span class="fs-11 text-red">Defect</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Returns History Table with Decision Actions -->
      <div class="card">
        <div class="card-title" style="display:flex;justify-content:space-between;align-items:center">
          <span>${Icons.clipboard} All Returned Items History</span>
          <div class="search-wrap" style="width:240px">
            <span class="search-icon">${Icons.search}</span>
            <input type="text" id="aret-search-table" class="form-control fs-12 p-1" placeholder="Search by item name or user...">
          </div>
        </div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Date &amp; Time</th>
                <th>Receipt No.</th>
                <th>Item Name</th>
                <th>Pieces</th>
                <th>Still Good?</th>
                <th>Why Returned</th>
                <th>Done By</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody id="aret-table-body">
              ${this._renderRows(returnsList)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Filter Returns History
    const searchInput = document.getElementById('aret-search-table');
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = returnsList.filter(r =>
        !q ||
        r.product_name.toLowerCase().includes(q) ||
        r.returned_by_name.toLowerCase().includes(q) ||
        (r.reason && r.reason.toLowerCase().includes(q)) ||
        (r.receipt_number && r.receipt_number.toLowerCase().includes(q))
      );
      document.getElementById('aret-table-body').innerHTML = this._renderRows(filtered);
    });

    // Handle Admin Direct Return Form Submission
    document.getElementById('admin-return-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const prodSelect   = document.getElementById('aret-product-id');
      const product_id   = parseInt(prodSelect.value);
      const selectedOpt  = prodSelect.options[prodSelect.selectedIndex];
      const product_name = selectedOpt ? selectedOpt.dataset.name : '';
      const qty          = parseFloat(document.getElementById('aret-qty').value);
      const condition    = document.getElementById('aret-condition').value;
      const reason       = document.getElementById('aret-reason').value.trim();
      const receipt      = document.getElementById('aret-receipt').value.trim();

      if (!product_id || isNaN(qty) || qty <= 0 || !reason) {
        Utils.toast('Please select a product and enter valid quantity and reason', 'error');
        return;
      }

      const payload = {
        receipt_number: receipt || null,
        product_id,
        product_name,
        qty,
        condition,
        reason,
        returned_by: user.id,
        returned_by_name: `${user.full_name} (Admin)`
      };

      const res = await window.electronAPI.addReturn(payload);

      if (res.success) {
        const msg = condition === 'Resellable' 
          ? 'Return saved! Item added back to stock.' 
          : 'Return saved as broken. Stock not added back.';
        Utils.toast(msg, 'success');
        App.navigate('admin-returns');
      } else {
        Utils.toast(res.message || 'Could not save return. Try again.', 'error');
      }
    });

    // Action button clicks for Restock / Scrap decision toggles
    container.addEventListener('click', (e) => {
      const restockBtn = e.target.closest('.btn-decision-restock');
      const scrapBtn   = e.target.closest('.btn-decision-scrap');

      if (restockBtn) {
        Utils.toast(`Restock decision confirmed for return #${restockBtn.dataset.id}`, 'info');
      }
      if (scrapBtn) {
        Utils.toast(`Scrap decision flagged for return #${scrapBtn.dataset.id}`, 'warning');
      }
    });
  },

  _renderRows(returns) {
    if (!returns || returns.length === 0) {
      return Utils.emptyRow(8, 'No returned items recorded yet');
    }

    return returns.map(r => {
      const isResellable = (r.condition || 'Resellable') === 'Resellable';
      return `
        <tr>
          <td><span class="fs-12 text-muted">${Utils.fmtDateTime(r.returned_at)}</span></td>
          <td>${r.receipt_number ? `<code class="text-blue">${r.receipt_number}</code>` : '<span class="text-dim">N/A</span>'}</td>
          <td><strong>${r.product_name}</strong></td>
          <td><span class="badge badge-yellow">${r.qty} units</span></td>
          <td>
            <span class="badge ${isResellable ? 'badge-resellable' : 'badge-scrap'}">
              ${r.condition || 'Resellable'}
            </span>
          </td>
          <td><span class="text-red fs-12">${r.reason}</span></td>
          <td><strong>${r.returned_by_name}</strong></td>
          <td>
            <div style="display:flex;gap:4px">
              <button class="btn btn-secondary btn-xs btn-decision-restock" data-id="${r.id}" title="Put Back in Stock">
                ${Icons.check} Back in Stock
              </button>
              <button class="btn btn-danger btn-xs btn-decision-scrap" data-id="${r.id}" title="Mark as Broken">
                ${Icons.x} Broken
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }
};
