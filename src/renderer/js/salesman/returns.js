// IMMY ELECTRONICS — Upscaled Salesman Return Log View
'use strict';

const SalesmanReturnLog = {
  async render(container) {
    const user = App.session;
    const products = await window.electronAPI.getProducts();
    const allReturns = await window.electronAPI.getReturns();
    const myReturns = allReturns.filter(r => r.returned_by === user.id);

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'pos' },
        { text: 'Return an Item' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Return an Item</h2>
          <p>Record items a customer brought back. If item is still good, it goes back to stock. If broken, it is saved as damaged.</p>
        </div>
      </div>

      <div class="grid-2">
        <!-- Log Form -->
        <div class="card">
          <div class="card-title">${Icons.returns} Record a Returned Item</div>
          <form id="return-log-form">
            <div class="form-group">
              <label class="form-label">Receipt Number (if you have it)</label>
              <input type="text" id="ret-receipt" class="form-control" placeholder="Type receipt number or leave empty">
            </div>

            <div class="form-group">
              <label class="form-label">Which Item was Returned? *</label>
              <select id="ret-product-id" class="form-control" required>
                <option value="">-- Pick the item --</option>
                ${products.map(p => `<option value="${p.id}" data-name="${p.name}">${p.name} (${p.category})</option>`).join('')}
              </select>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label class="form-label">How Many Pieces? *</label>
                <input type="number" step="1" min="1" id="ret-qty" class="form-control" placeholder="Type number of pieces (e.g. 1)" required>
              </div>

              <div class="form-group">
                <label class="form-label">Is It Still Good? *</label>
                <select id="ret-condition" class="form-control" required>
                  <option value="Resellable">Yes, still good (put back in stock)</option>
                  <option value="Scrap">No, broken / damaged (cannot sell)</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">Why was it Returned? *</label>
              <textarea id="ret-reason" class="form-control" placeholder="Type the reason (e.g. It was broken, Wrong item, Not working)..." required></textarea>
            </div>

            <div class="form-group mt-4">
              <button type="submit" class="btn btn-primary btn-block btn-lg">
                ${Icons.returns} Save Return
              </button>
            </div>
          </form>
        </div>

        <!-- Recent Returns Logged by Me with Search -->
        <div class="card">
          <div class="card-title" style="display:flex;justify-content:space-between;align-items:center">
            <span>${Icons.clipboard} Returns I Have Logged</span>
            <div class="search-wrap" style="width:200px">
              <span class="search-icon">${Icons.search}</span>
              <input type="text" id="ret-search-history" class="form-control fs-12 p-1" placeholder="Search returns...">
            </div>
          </div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Item Name</th>
                  <th>Pieces</th>
                  <th>Why Returned</th>
                  <th>Still Good?</th>
                  <th>When</th>
                </tr>
              </thead>
              <tbody id="ret-table-body">
                ${this._renderReturnRows(myReturns)}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    // Filter return history table
    const searchInput = document.getElementById('ret-search-history');
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.toLowerCase().trim();
      const filtered = myReturns.filter(r => 
        !q || 
        r.product_name.toLowerCase().includes(q) || 
        (r.reason && r.reason.toLowerCase().includes(q)) ||
        (r.receipt_number && r.receipt_number.toLowerCase().includes(q))
      );
      document.getElementById('ret-table-body').innerHTML = this._renderReturnRows(filtered);
    });

    // Handle Return submission
    document.getElementById('return-log-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const prodSelect = document.getElementById('ret-product-id');
      const product_id = parseInt(prodSelect.value);
      const selectedOpt= prodSelect.options[prodSelect.selectedIndex];
      const product_name = selectedOpt ? selectedOpt.dataset.name : '';
      const qty        = parseFloat(document.getElementById('ret-qty').value);
      const condition  = document.getElementById('ret-condition').value;
      const reason     = document.getElementById('ret-reason').value.trim();
      const receipt    = document.getElementById('ret-receipt').value.trim();

      if (!product_id || isNaN(qty) || qty <= 0 || !reason) {
        Utils.toast('Please select a product and enter a valid quantity and reason', 'error');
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
        returned_by_name: user.full_name
      };

      const res = await window.electronAPI.addReturn(payload);

      if (res.success) {
        const msg = condition === 'Resellable' 
          ? 'Return logged! Item stock restored to inventory.' 
          : 'Return logged as Scrap! (Stock not restored)';
        Utils.toast(msg, 'success');
        App.navigate('log-return');
      } else {
        Utils.toast(res.message || 'Failed to log return', 'error');
      }
    });
  },

  _renderReturnRows(returns) {
    if (!returns || returns.length === 0) {
      return Utils.emptyRow(5, 'No returns logged yet');
    }

    return returns.slice(0, 10).map(r => {
      const isResellable = (r.condition || 'Resellable') === 'Resellable';
      return `
        <tr>
          <td><strong>${r.product_name}</strong>${r.receipt_number ? `<div class="fs-11 text-dim">${r.receipt_number}</div>` : ''}</td>
          <td><span class="badge badge-yellow">${r.qty}</span></td>
          <td><span class="fs-12 text-dim">${r.reason}</span></td>
          <td>
            <span class="badge ${isResellable ? 'badge-resellable' : 'badge-scrap'}">
              ${r.condition || 'Resellable'}
            </span>
          </td>
          <td><span class="fs-11 text-muted">${Utils.fmtDate(r.returned_at)}</span></td>
        </tr>
      `;
    }).join('');
  }
};
