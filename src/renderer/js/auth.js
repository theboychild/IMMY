// IMMY ELECTRONICS — Authentication Module
// The login form is ALWAYS in the DOM (never recreated).
// We bind the submit handler exactly ONCE on first load.
// On logout we simply reset field values and show the section — no DOM ops.
'use strict';

const Auth = {
  _bound: false,

  init() {
    if (this._bound) return;
    this._bound = true;

    const form = document.getElementById('login-form');
    if (!form) return;

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      Auth._doLogin();
    });
  },

  async _doLogin() {
    const btn      = document.getElementById('btn-sign-in');
    const errEl    = document.getElementById('login-error');
    const userEl   = document.getElementById('login-user');
    const passEl   = document.getElementById('login-pass');
    const username = userEl.value.trim();
    const password = passEl.value;

    if (!username || !password) {
      errEl.textContent = 'Please enter both username and password.';
      errEl.classList.remove('hidden');
      return;
    }

    btn.disabled    = true;
    btn.textContent = 'Signing in...';
    errEl.classList.add('hidden');

    try {
      const result = await window.electronAPI.login({ username, password });

      if (result.success) {
        passEl.value    = '';
        btn.disabled    = false;
        btn.textContent = 'Sign In';
        App.onLogin(result.user);
      } else {
        errEl.textContent = result.message || 'Invalid username or password.';
        errEl.classList.remove('hidden');
        btn.disabled    = false;
        btn.textContent = 'Sign In';
      }
    } catch (err) {
      console.error('[Login Error]', err);
      errEl.textContent = 'Connection error. Please try again.';
      errEl.classList.remove('hidden');
      btn.disabled    = false;
      btn.textContent = 'Sign In';
    }
  },

  // Called on every showLogin() — just reset values, DO NOT recreate DOM
  reset() {
    const userEl = document.getElementById('login-user');
    const passEl = document.getElementById('login-pass');
    const errEl  = document.getElementById('login-error');
    const btn    = document.getElementById('btn-sign-in');

    if (userEl) { userEl.value = ''; userEl.disabled = false; }
    if (passEl) { passEl.value = ''; passEl.disabled = false; }
    if (errEl)  { errEl.textContent = ''; errEl.classList.add('hidden'); }
    if (btn)    { btn.disabled = false; btn.textContent = 'Sign In'; }

    // Re-focus username field instantly
    requestAnimationFrame(() => {
      if (userEl) userEl.focus();
    });
  }
};
