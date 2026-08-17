// IMMY ELECTRONICS — Upscaled Admin Product Suggestions & Approvals View
'use strict';

const AdminSuggestions = {
  async render(container) {
    const user = App.session;
    const history = await window.electronAPI.getSuggestions();

    let pendingCount = 0;
    let addedCount   = 0;
    let rejectedCount= 0;
    const productFrequency = {};

    history.forEach(h => {
      if (h.status === 'pending') pendingCount++;
      else if (h.status === 'added') addedCount++;
      else if (h.status === 'rejected') rejectedCount++;

      const pName = h.product_name.trim();
      productFrequency[pName] = (productFrequency[pName] || 0) + 1;
    });

    const topRequested = Object.entries(productFrequency)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'dashboard' },
        { text: 'Item Requests' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Item Requests</h2>
          <p>See what items users have asked us to get, say yes or no to each request</p>
        </div>
      </div>

      <!-- KPI Summary Cards -->
      <div class="stat-grid-3 mb-4">
        <div class="stat-card">
          <div class="stat-icon">${Icons.suggestions}</div>
          <div class="stat-body">
            <div class="stat-label">Waiting for Answer</div>
            <div class="stat-value" style="color:var(--yellow)">${pendingCount}</div>
            <div class="stat-sub">Requests not yet decided</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.check}</div>
          <div class="stat-body">
            <div class="stat-label">Approved &amp; Added</div>
            <div class="stat-value" style="color:var(--green)">${addedCount}</div>
            <div class="stat-sub">Items added to stock</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.x}</div>
          <div class="stat-body">
            <div class="stat-label">Turned Down</div>
            <div class="stat-value" style="color:var(--red)">${rejectedCount}</div>
            <div class="stat-sub">Requests we said no to</div>
          </div>
        </div>
      </div>

      <div class="grid-2 mb-4">
        <!-- Admin Log Suggestion Form -->
        <div class="card">
          <div class="card-title">${Icons.plus} Request a New Item (Admin)</div>
          <form id="admin-sug-form">
            <div class="form-group">
              <label class="form-label">Item Name or Type *</label>
              <input type="text" id="asug-name" class="form-control" placeholder="Type item name (e.g. Sony Headphones)" required>
            </div>
            <div class="form-group">
              <label class="form-label">Extra Notes / Details</label>
              <textarea id="asug-desc" class="form-control" placeholder="Any extra info (e.g. how many customers asked, rough price)"></textarea>
            </div>
            <div class="form-group mt-3">
              <button type="submit" class="btn btn-primary btn-block">
                ${Icons.arrowup} Send Request
              </button>
            </div>
          </form>
        </div>

        <!-- Most Requested Summary -->
        <div class="card">
          <div class="card-title">${Icons.trending} Most Asked-For Items</div>
          <div style="max-height:240px;overflow-y:auto">
            <table class="table-wrap">
              <thead>
                <tr><th>Item Name</th><th>Times Requested</th><th>Urgency</th></tr>
              </thead>
              <tbody>
                ${topRequested.length === 0 ? Utils.emptyRow(3, 'No suggestion data logged yet') : topRequested.map(([item, count]) => `
                  <tr>
                    <td><strong>${item}</strong></td>
                    <td><span class="badge badge-green">${count} requests</span></td>
                    <td><span class="${count > 2 ? 'text-red fw-800' : 'text-yellow'}">${count > 2 ? 'HIGH DEMAND' : 'MEDIUM'}</span></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Suggestions Table with Decision Actions -->
      ${(() => {
        const hasPending = history.some(h => h.status === 'pending');
        const colCount = hasPending ? 6 : 5;
        return `
          <div class="card">
            <div class="card-title">${Icons.clipboard} All Customer Product Suggestions</div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Product Requested</th>
                    <th>Notes / Specs</th>
                    <th>Logged By</th>
                    <th>Date Logged</th>
                    <th>Status</th>
                    ${hasPending ? '<th>Actions</th>' : ''}
                  </tr>
                </thead>
                <tbody>
                  ${history.length === 0 ? Utils.emptyRow(colCount, 'No suggestions registered in system') : history.map(h => `
                    <tr>
                      <td><strong>${h.product_name}</strong></td>
                      <td>
                        <div class="fs-12 text-dim">${h.description || '—'}</div>
                        ${h.admin_note ? `<div class="fs-11 text-blue mt-1"><strong>Admin Note:</strong> ${h.admin_note}</div>` : ''}
                      </td>
                      <td><strong>${h.suggested_by_name}</strong></td>
                      <td><span class="fs-11 text-muted">${Utils.fmtDate(h.suggested_at)}</span></td>
                      <td>
                        ${h.status === 'pending'  ? '<span class="badge badge-yellow">Pending</span>' : ''}
                        ${h.status === 'reviewed' ? '<span class="badge badge-neutral">Reviewed</span>' : ''}
                        ${h.status === 'added'    ? '<span class="badge badge-green">Approved &amp; Added</span>' : ''}
                        ${h.status === 'rejected' ? '<span class="badge badge-red">Rejected</span>' : ''}
                      </td>
                      ${hasPending ? `
                        <td>
                          ${h.status === 'pending' ? `
                            <div style="display:flex;gap:4px">
                              <button class="btn btn-primary btn-xs btn-sug-approve" data-id="${h.id}" data-name="${h.product_name}">
                                ${Icons.check} Approve
                              </button>
                              <button class="btn btn-danger btn-xs btn-sug-reject" data-id="${h.id}" data-name="${h.product_name}">
                                ${Icons.x} Reject
                              </button>
                            </div>
                          ` : `<span class="fs-11 text-dim">—</span>`}
                        </td>
                      ` : ''}
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        `;
      })()}
    `;

    // Admin Direct Suggestion Form Submit
    document.getElementById('admin-sug-form').addEventListener('submit', async (e) => {
      e.preventDefault();
      const product_name = document.getElementById('asug-name').value.trim();
      const description  = document.getElementById('asug-desc').value.trim();

      if (!product_name) {
        Utils.toast('Please enter the product name', 'error');
        return;
      }

      const payload = {
        product_name,
        description,
        suggested_by: user.id,
        suggested_by_name: `${user.full_name} (Admin)`
      };

      const res = await window.electronAPI.addSuggestion(payload);

      if (res.success) {
        Utils.toast('Product suggestion logged!', 'success');
        App.navigate('admin-suggestions');
      } else {
        Utils.toast(res.message || 'Failed to add suggestion', 'error');
      }
    });

    // Handle Approve / Reject decision actions
    container.addEventListener('click', async (e) => {
      const approveBtn = e.target.closest('.btn-sug-approve');
      const rejectBtn  = e.target.closest('.btn-sug-reject');

      if (approveBtn) {
        const id   = approveBtn.dataset.id;
        const name = approveBtn.dataset.name;
        this.showDecisionModal(id, name, 'added');
      }

      if (rejectBtn) {
        const id   = rejectBtn.dataset.id;
        const name = rejectBtn.dataset.name;
        this.showDecisionModal(id, name, 'rejected');
      }
    });
  },

  showDecisionModal(id, name, action) {
    const isApprove = action === 'added';
    const title = isApprove ? `Approve Suggestion: ${name}` : `Reject Suggestion: ${name}`;

    const body = `
      <form id="sug-decision-form">
        <div class="form-group">
          <label class="form-label">Admin Feedback Note (Optional)</label>
          <textarea id="sug-admin-note" class="form-control" placeholder="${isApprove ? 'e.g. Approved. Will be ordered in next shipment...' : 'e.g. Declined due to high defect rates...'}"></textarea>
        </div>
      </form>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn ${isApprove ? 'btn-primary' : 'btn-danger'}" id="btn-save-sug-decision">
        ${isApprove ? 'Confirm Approval' : 'Confirm Rejection'}
      </button>
    `;

    App.openModal(title, body, footer);

    document.getElementById('btn-save-sug-decision').addEventListener('click', async () => {
      const note = document.getElementById('sug-admin-note').value.trim();
      await window.electronAPI.updateSuggestionStatus(id, action, note);
      Utils.toast(isApprove ? 'Suggestion approved and marked for catalog!' : 'Suggestion rejected.', isApprove ? 'success' : 'info');
      App.closeModal();
      App.navigate('admin-suggestions');
    });
  }
};
