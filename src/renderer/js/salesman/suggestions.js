// IMMY ELECTRONICS — Upscaled Salesman Product Suggestions View
'use strict';

const SalesmanSuggestions = {
  async render(container) {
    const user = App.session;
    const history = await window.electronAPI.getSuggestions({ suggested_by: user.id });

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'pos' },
        { text: 'Request New Item' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Request a New Item</h2>
          <p>Tell the admin which item a customer asked for that we don't have in stock. Admin will decide whether to get it.</p>
        </div>
      </div>

      <div class="grid-2">
        <!-- Log Form -->
        <div class="card">
          <div class="card-title">${Icons.suggestions} Ask for a New Item</div>
          <form id="sug-form">
            <div class="form-group">
              <label class="form-label">Item Name or Type *</label>
              <input type="text" id="sug-name" class="form-control" placeholder="Type item name (e.g. Anker Fast Charger)" required>
            </div>

            <div class="form-group">
              <label class="form-label">Extra Notes</label>
              <textarea id="sug-desc" class="form-control" placeholder="Any extra info (e.g. how many customers asked, rough price, color)"></textarea>
            </div>

            <div class="form-group mt-3">
              <button type="submit" class="btn btn-primary btn-block btn-lg">
                ${Icons.arrowup} Send Request to Admin
              </button>
            </div>
          </form>
        </div>

        <!-- History Table -->
        <div class="card">
          <div class="card-title">${Icons.clipboard} Requests I Have Sent</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Item Asked For</th>
                  <th>Notes</th>
                  <th>When Sent</th>
                  <th>Answer</th>
                </tr>
              </thead>
              <tbody>
                ${history.length === 0 ? Utils.emptyRow(4, 'You have not sent any requests yet') : history.map(h => `
                  <tr>
                    <td><strong>${h.product_name}</strong></td>
                    <td>
                      <div class="fs-12 text-dim">${h.description || '—'}</div>
                      ${h.admin_note ? `<div class="fs-11 text-blue mt-1"><strong>Admin Reply:</strong> ${h.admin_note}</div>` : ''}
                    </td>
                    <td><span class="fs-11 text-muted">${Utils.fmtDate(h.suggested_at)}</span></td>
                    <td>
                      ${h.status === 'pending'  ? '<span class="badge badge-yellow">Waiting</span>' : ''}
                      ${h.status === 'reviewed' ? '<span class="badge badge-neutral">Seen by Admin</span>' : ''}
                      ${h.status === 'added'    ? '<span class="badge badge-green">Yes, Added to Stock</span>' : ''}
                      ${h.status === 'rejected' ? '<span class="badge badge-red">No, Not Getting It</span>' : ''}
                    </td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    `;

    document.getElementById('sug-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const product_name = document.getElementById('sug-name').value.trim();
      const description  = document.getElementById('sug-desc').value.trim();

      if (!product_name) {
        Utils.toast('Please type the item name', 'error');
        return;
      }

      const payload = {
        product_name,
        description,
        suggested_by: user.id,
        suggested_by_name: user.full_name
      };

      const res = await window.electronAPI.addSuggestion(payload);

      if (res.success) {
        Utils.toast('Product suggestion logged for Admin review!', 'success');
        App.navigate('suggest-product');
      } else {
        Utils.toast(res.message || 'Failed to submit suggestion', 'error');
      }
    });
  }
};
