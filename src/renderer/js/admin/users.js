// IMMY ELECTRONICS — Upscaled Admin Users View
'use strict';

const AdminUsers = {
  async render(container) {
    const users = await window.electronAPI.getUsers();
    const allSales = await window.electronAPI.getSales();

    // Calculate revenue & sales count per user
    const userStats = {};
    allSales.forEach(s => {
      if (!userStats[s.salesman_id]) {
        userStats[s.salesman_id] = { count: 0, revenue: 0 };
      }
      userStats[s.salesman_id].count += 1;
      userStats[s.salesman_id].revenue += s.total_amount;
    });

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'dashboard' },
        { text: 'Users' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Users (People Who Use This System)</h2>
          <p>Add new users, turn off access when needed, or change passwords</p>
        </div>
        <div class="page-header-actions">
          <button id="btn-add-user" class="btn btn-primary">${Icons.plus} Add New User</button>
        </div>
      </div>

      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>No.</th>
                <th>Full Name</th>
                <th>Username</th>
                <th>Type</th>
                <th>Sales Done</th>
                <th>Can Log In?</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${users.length === 0 ? Utils.emptyRow(7, 'No users found') : users.map(u => {
                const stats = userStats[u.id] || { count: 0, revenue: 0 };
                const isActive = Number(u.is_active) === 1;
                return `
                  <tr>
                    <td><span class="fs-12 text-dim">#${u.id}</span></td>
                    <td><strong>${u.full_name}</strong></td>
                    <td><code class="text-blue">${u.username}</code></td>
                    <td><span class="badge badge-neutral">${u.role === 'admin' ? 'Admin' : 'User'}</span></td>
                    <td><span class="badge badge-neutral">${stats.count} sales</span></td>
                    <td>
                      ${isActive ? '<span class="badge badge-green">Can Log In</span>' : '<span class="badge badge-red">Blocked</span>'}
                    </td>
                    <td>
                      <div class="gap-1 flex">
                        <button class="btn ${isActive ? 'btn-warning' : 'btn-secondary'} btn-sm btn-toggle-user" data-id="${u.id}"
                          ${u.id === App.session.id ? 'disabled title="Cannot block your own account"' : ''}>
                          ${isActive ? `${Icons.x} Block` : `${Icons.check} Allow`}
                        </button>
                        <button class="btn btn-secondary btn-sm btn-reset-pass" data-id="${u.id}" data-user="${u.username}">
                          ${Icons.edit} Change Password
                        </button>
                        <button class="btn btn-danger btn-sm btn-delete-user" data-id="${u.id}" data-name="${u.full_name}"
                          ${u.id === App.session.id ? 'disabled title="Cannot delete your own account"' : ''}>
                          ${Icons.trash}
                        </button>
                      </div>
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;

    document.getElementById('btn-add-user').addEventListener('click', () => {
      this.showCreateUserModal();
    });

    container.addEventListener('click', async (e) => {
      const toggleBtn = e.target.closest('.btn-toggle-user');
      const resetBtn  = e.target.closest('.btn-reset-pass');

      if (toggleBtn) {
        const id = toggleBtn.dataset.id;
        const res = await window.electronAPI.toggleUser(id);
        if (res.success) {
          const isNowActive = Number(res.is_active) === 1;
          Utils.toast(
            isNowActive ? 'User can now log in' : 'User is blocked — cannot log in anymore',
            isNowActive ? 'success' : 'warning'
          );
          App.navigate('users');
        } else {
          Utils.toast(res.message || 'Something went wrong. Try again.', 'error');
        }
      }

      if (resetBtn) {
        const id = resetBtn.dataset.id;
        const uname = resetBtn.dataset.user;
        this.showResetPasswordModal(id, uname);
      }

      const deleteBtn = e.target.closest('.btn-delete-user');
      if (deleteBtn && !deleteBtn.disabled) {
        const id   = deleteBtn.dataset.id;
        const name = deleteBtn.dataset.name;
        const confirmed = await Utils.confirm({
          title: 'Remove This User?',
          message: `Are you sure you want to delete <strong>"${name}"</strong> from the system? This cannot be undone.`,
          confirmText: 'Yes, Delete',
          confirmClass: 'btn-danger'
        });
        if (!confirmed) return;
        const res = await window.electronAPI.deleteUser(id);
        if (res.success) {
          Utils.toast(`User "${name}" removed from system`, 'success');
          App.navigate('users');
        } else {
          Utils.toast(res.message || 'Could not delete user. Try again.', 'error');
        }
      }
    });
  },

  showCreateUserModal() {
    const body = `
      <form id="create-user-form">
        <div class="form-group">
          <label class="form-label">Person's Full Name *</label>
          <input type="text" id="um-fullname" class="form-control" placeholder="Type full name (e.g. John Mukasa)" required>
        </div>
        <div class="form-group">
          <label class="form-label">Username * (They will use this to log in)</label>
          <input type="text" id="um-username" class="form-control" placeholder="Type a username (e.g. johnsales)" required>
        </div>
        <div class="form-group">
          <label class="form-label">Password *</label>
          <input type="password" id="um-password" class="form-control" placeholder="Type a password for this user" required>
        </div>
        <div class="form-group">
          <label class="form-label">What Can They Do?</label>
          <select id="um-role" class="form-control">
            <option value="salesman">User (Can sell, add stock, return items, request new items)</option>
            <option value="admin">Admin (Can do everything including see money reports)</option>
          </select>
        </div>
      </form>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-save-user">Save New User</button>
    `;

    App.openModal('Add New User', body, footer);

    document.getElementById('btn-save-user').addEventListener('click', async () => {
      const full_name = document.getElementById('um-fullname').value.trim();
      const username  = document.getElementById('um-username').value.trim();
      const password  = document.getElementById('um-password').value;
      const role      = document.getElementById('um-role').value;

      if (!full_name || !username || !password) {
        Utils.toast('Please fill in all fields (name, username, and password)', 'error');
        return;
      }

      const res = await window.electronAPI.createUser({
        full_name, username, password, role,
        created_by: App.session.id
      });

      if (res.success) {
        Utils.toast(`User "${username}" added to system!`, 'success');
        App.closeModal();
        App.navigate('users');
      } else {
        Utils.toast(res.message || 'Could not add user. Try again.', 'error');
      }
    });
  },

  showResetPasswordModal(id, username) {
    const body = `
      <div class="info-banner mb-4">
        Changing password for user: <strong>${username}</strong>
      </div>
      <div class="form-group">
        <label class="form-label">New Password *</label>
        <input type="password" id="rp-newpass" class="form-control" placeholder="Type new password here" required>
      </div>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-confirm-reset">Save New Password</button>
    `;

    App.openModal(`Change Password for ${username}`, body, footer);

    document.getElementById('btn-confirm-reset').addEventListener('click', async () => {
      const newPass = document.getElementById('rp-newpass').value;
      if (!newPass) {
        Utils.toast('Please type a new password', 'error');
        return;
      }

      await window.electronAPI.resetPassword(id, newPass);
      Utils.toast(`Password for ${username} changed successfully!`, 'success');
      App.closeModal();
    });
  }
};
