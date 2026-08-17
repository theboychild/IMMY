// IMMY ELECTRONICS — App Controller (Router · Session · Theme · Nav)
'use strict';

const App = {
  session: null,

  // ── Boot ──────────────────────────────────────────────────────────────────
  init() {
    Auth.init();            // bind submit handler ONCE
    this._bindWindowControls();
    this._initTheme();
    this._bindModal();
    // login-screen starts visible in HTML — no action needed on first load
  },

  _bindWindowControls() {
    document.getElementById('btn-win-min').addEventListener('click', () => window.electronAPI.minimize());
    document.getElementById('btn-win-max').addEventListener('click', () => window.electronAPI.maximize());
    document.getElementById('btn-win-close').addEventListener('click', () => window.electronAPI.close());
  },

  _initTheme() {
    const saved = localStorage.getItem('immy-theme') || 'dark';
    this._applyTheme(saved);
    document.getElementById('btn-theme-toggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme') || 'dark';
      this._applyTheme(cur === 'dark' ? 'light' : 'dark');
    });
  },

  _applyTheme(t) {
    document.documentElement.setAttribute('data-theme', t);
    const btn = document.getElementById('btn-theme-toggle');
    // Switch between sun and moon SVGs
    if (t === 'dark') {
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`;
    } else {
      btn.innerHTML = `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`;
    }
    localStorage.setItem('immy-theme', t);
  },

  // ── Auth flow ─────────────────────────────────────────────────────────────
  showLogin() {
    this.closeModal();
    document.getElementById('page-view').innerHTML = '';
    document.getElementById('main-app').classList.add('hidden');
    document.getElementById('login-screen').classList.remove('hidden');
    Auth.reset();   // reset field values only — no DOM changes
  },

  onLogin(user) {
    this.session = user;
    document.getElementById('login-screen').classList.add('hidden');
    document.getElementById('main-app').classList.remove('hidden');
    this._buildSidebar();
    this.navigate(user.role === 'admin' ? 'dashboard' : 'pos');
  },

  logout() {
    this.session = null;
    document.getElementById('nav-links').innerHTML = '';
    this.showLogin();
  },

  // ── Sidebar ───────────────────────────────────────────────────────────────
  _buildSidebar() {
    const { full_name, role } = this.session;
    const initials = full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();

    document.getElementById('user-avatar').textContent = initials;
    document.getElementById('user-name').textContent   = full_name;

    const badge = document.getElementById('user-role-badge');
    badge.textContent = role === 'admin' ? 'Admin' : 'User';
    badge.className   = `role-${role}`;

    const ico = Icons;

    const adminNav = `
      <li class="nav-group">Menu</li>
      <li class="nav-item"><a href="#" data-page="dashboard"><span class="nav-icon">${ico.dashboard}</span>Home</a></li>
      <li class="nav-item"><a href="#" data-page="pos"><span class="nav-icon">${ico.pos}</span>POS / Sell</a></li>
      <li class="nav-item"><a href="#" data-page="daily-sales"><span class="nav-icon">${ico.dailysales || ico.transactions}</span>Daily Sales</a></li>
      <li class="nav-item"><a href="#" data-page="expenses"><span class="nav-icon">${ico.expenses || ico.payment}</span>Expenses</a></li>
      <li class="nav-item"><a href="#" data-page="products"><span class="nav-icon">${ico.products}</span>Stock</a></li>
      <li class="nav-item"><a href="#" data-page="users"><span class="nav-icon">${ico.users}</span>Users</a></li>
      <li class="nav-item"><a href="#" data-page="debtors"><span class="nav-icon">${ico.revenue}</span>Debtors</a></li>
      <li class="nav-item"><a href="#" data-page="reports"><span class="nav-icon">${ico.reports}</span>Reports</a></li>
      <li class="nav-item"><a href="#" data-page="admin-returns"><span class="nav-icon">${ico.returns}</span>Returns</a></li>
      <li class="nav-item"><a href="#" data-page="admin-suggestions"><span class="nav-icon">${ico.suggestions}</span>Requests</a></li>
    `;

    const salesmanNav = `
      <li class="nav-group">Menu</li>
      <li class="nav-item"><a href="#" data-page="pos"><span class="nav-icon">${ico.pos}</span>POS</a></li>
      <li class="nav-item"><a href="#" data-page="daily-sales"><span class="nav-icon">${ico.dailysales || ico.transactions}</span>Daily Sales</a></li>
      <li class="nav-item"><a href="#" data-page="expenses"><span class="nav-icon">${ico.expenses || ico.payment}</span>Expenses</a></li>
      <li class="nav-item"><a href="#" data-page="add-stock"><span class="nav-icon">${ico.addstock}</span>Add Stock</a></li>
      <li class="nav-item"><a href="#" data-page="salesman-debtors"><span class="nav-icon">${ico.revenue}</span>Debtors</a></li>
      <li class="nav-item"><a href="#" data-page="log-return"><span class="nav-icon">${ico.returns}</span>Returns</a></li>
      <li class="nav-item"><a href="#" data-page="suggest-product"><span class="nav-icon">${ico.suggestions}</span>Requests</a></li>
    `;

    const navContainer = document.getElementById('nav-links');
    navContainer.innerHTML = role === 'admin' ? adminNav : salesmanNav;

    // Use event delegation — no cloning needed
    navContainer.addEventListener('click', (e) => {
      const link = e.target.closest('[data-page]');
      if (link) { e.preventDefault(); this.navigate(link.dataset.page); }
    });

    document.getElementById('btn-logout').addEventListener('click', async () => {
      const ok = await Utils.confirm({ title: 'Sign Out?', message: 'Are you sure you want to log out?' });
      if (ok) this.logout();
    });
  },

  // ── Router ────────────────────────────────────────────────────────────────
  navigate(page) {
    document.querySelectorAll('#nav-links .nav-item a').forEach(a => {
      a.classList.toggle('active', a.dataset.page === page);
    });

    const view = document.getElementById('page-view');
    view.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;
                  height:200px;color:var(--text-3);gap:10px;font-size:14px">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"
             style="animation:spin 1s linear infinite">
          <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
        </svg>
        Loading...
      </div>`;

    const { role } = this.session;

    const routes = {
      dashboard:           () => role === 'admin' ? AdminDashboard.render(view)   : null,
      'daily-sales':       () => DailySalesView.render(view),
      expenses:            () => ExpensesView.render(view),
      products:            () => AdminProducts.render(view),
      users:               () => role === 'admin' ? AdminUsers.render(view)       : null,
      reports:             () => role === 'admin' ? AdminReports.render(view)     : null,
      'admin-returns':     () => role === 'admin' ? AdminReturns.render(view)     : null,
      'admin-suggestions': () => role === 'admin' ? AdminSuggestions.render(view) : null,
      debtors:             () => role === 'admin' ? AdminDebtors.render(view)     : null,
      pos:                 () => SalesmanPOS.render(view),
      'add-stock':         () => SalesmanStock.render(view),
      'log-return':        () => SalesmanReturnLog.render(view),
      'suggest-product':   () => SalesmanSuggestions.render(view),
      'salesman-debtors':  () => SalesmanDebtors.render(view),
    };

    const handler = routes[page];
    if (handler) {
      try { handler(); }
      catch (err) {
        console.error('[Router]', err);
        view.innerHTML = `<div class="empty-state"><div class="empty-state-ico">${Icons.alert}</div><div>${err.message}</div></div>`;
      }
    } else {
      view.innerHTML = `<div class="empty-state"><div class="empty-state-ico">${Icons.search}</div><div class="empty-state-txt">Page not found</div></div>`;
    }
  },

  // ── Modal ─────────────────────────────────────────────────────────────────
  _bindModal() {
    document.getElementById('modal-close').addEventListener('click', () => this.closeModal());
    document.getElementById('modal-overlay').addEventListener('click', (e) => {
      if (e.target.id === 'modal-overlay') this.closeModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') this.closeModal();
    });
  },

  openModal(title, bodyHTML, footerHTML = '') {
    document.getElementById('modal-title').textContent = title;
    document.getElementById('modal-body').innerHTML    = bodyHTML;
    document.getElementById('modal-footer').innerHTML  = footerHTML;
    document.getElementById('modal-overlay').classList.remove('hidden');
  },

  closeModal() {
    document.getElementById('modal-overlay').classList.add('hidden');
    document.getElementById('modal-body').innerHTML   = '';
    document.getElementById('modal-footer').innerHTML = '';
  },
};

document.addEventListener('DOMContentLoaded', () => App.init());

// CSS spin keyframe (needed for loading spinner)
const _spinStyle = document.createElement('style');
_spinStyle.textContent = '@keyframes spin { to { transform: rotate(360deg); } }';
document.head.appendChild(_spinStyle);
