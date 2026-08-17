// IMMY ELECTRONICS — Utility Helpers
'use strict';

// ── SVG Icon Library (no emojis) ────────────────────────────────────────────
const Icons = {
  dashboard:   `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/></svg>`,
  products:    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/></svg>`,
  users:       `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>`,
  reports:     `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>`,
  returns:     `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.51"/></svg>`,
  suggestions: `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  pos:         `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>`,
  addstock:    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  logout:      `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></svg>`,
  revenue:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></svg>`,
  profit:      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
  transactions:`<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
  alert:       `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  package:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></svg>`,
  tag:         `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"/><line x1="7" y1="7" x2="7.01" y2="7"/></svg>`,
  check:       `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><polyline points="20 6 9 17 4 12"/></svg>`,
  x:           `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  eye:         `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></svg>`,
  printer:     `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>`,
  download:    `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  edit:        `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>`,
  trash:       `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>`,
  refresh:     `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>`,
  search:      `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>`,
  calendar:    `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></svg>`,
  sun:         `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>`,
  moon:        `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`,
  plus:        `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>`,
  award:       `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></svg>`,
  clipboard:   `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"/><rect x="8" y="2" width="8" height="4" rx="1" ry="1"/></svg>`,
  warning:     `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>`,
  info:        `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>`,
  shield:      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  trending:    `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>`,
  star:        `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>`,
  arrowup:     `<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><line x1="12" y1="19" x2="12" y2="5"/><polyline points="5 12 12 5 19 12"/></svg>`,
  layers:      `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/></svg>`,
  payment:     `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></svg>`,
  expenses:    `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/><path d="M6 15h4"/></svg>`,
  dailysales:  `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/><path d="M8 14h4"/><path d="M8 17h8"/></svg>`,
};

const Utils = {

  // ── Currency (UGX — Uganda Shillings) ──────────────────────────────────
  currency(amount) {
    const n = Math.round(Number(amount) || 0);
    return 'UGX ' + n.toLocaleString('en-UG');
  },

  // ── Date helpers ─────────────────────────────────────────────────────────
  today() {
    return new Date().toISOString().slice(0, 10);
  },

  fmtDate(str) {
    if (!str) return '—';
    return new Date(str).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' });
  },

  fmtDateTime(str) {
    if (!str) return '—';
    return new Date(str).toLocaleString('en-GB', {
      day: 'numeric', month: 'short', year: 'numeric',
      hour: '2-digit', minute: '2-digit'
    });
  },

  // ── Toast notifications ──────────────────────────────────────────────────
  toast(message, type = 'success') {
    const iconMap = {
      success: Icons.check,
      error:   Icons.x,
      warning: Icons.warning,
      info:    Icons.info
    };
    const container = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = `toast toast-${type}`;
    el.innerHTML = `<span style="flex-shrink:0;color:inherit">${iconMap[type] || Icons.info}</span><span>${message}</span>`;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  },

  // ── Stock badge ──────────────────────────────────────────────────────────
  stockBadge(qty, threshold = 5) {
    if (qty <= 0)         return `<span class="badge badge-red">Out of Stock</span>`;
    if (qty <= threshold) return `<span class="badge badge-yellow">Low: ${qty}</span>`;
    return                       `<span class="badge badge-neutral">${qty}</span>`;
  },

  // ── Empty table row ──────────────────────────────────────────────────────
  emptyRow(cols = 6, message = 'No records found') {
    return `<tr><td colspan="${cols}">
      <div class="empty-state">
        <div class="empty-state-ico">${Icons.clipboard}</div>
        <div class="empty-state-txt">${message}</div>
      </div>
    </td></tr>`;
  },

  // ── Build formatted receipt HTML string ──────────────────────────────────
  buildReceiptHTML(sale, items, bizName = 'IMMY ELECTRONICS') {
    const paymentMethod  = sale.payment_method || 'Cash';
    const amountTendered = sale.amount_tendered || sale.total_amount;
    const changeDue      = sale.change_due || 0;
    const discount       = sale.discount_amount || 0;

    return `<!DOCTYPE html>
<html><head>
  <meta charset="UTF-8">
  <title>Receipt ${sale.receipt_number}</title>
  <style>
    * { margin:0; padding:0; box-sizing:border-box; }
    body { font-family: 'Courier New', monospace; font-size:12px; max-width:320px; margin:0 auto; padding:20px; color:#000; background:#fff; }
    .c { text-align:center; }
    .b { font-weight:bold; }
    .div { border-top: 1px dashed #000; margin: 8px 0; }
    .row { display:flex; justify-content:space-between; margin:3px 0; }
    .big { font-size:15px; font-weight:900; }
    h2  { font-size:18px; font-weight:900; margin-bottom:2px; text-transform:uppercase; }
    .sub{ font-size:10px; color:#555; }
    .logo-img { width: 60px; height: 60px; object-fit: contain; margin-bottom: 6px; border-radius: 6px; }
    .footer { margin-top:16px; font-size:10px; color:#666; text-align:center; }
  </style>
</head><body>
  <div class="c">
    <img src="assets/logo.jpeg" class="logo-img" alt="Logo" onerror="this.style.display='none'">
    <h2>${bizName}</h2>
    <div class="sub">Your One-Stop Tech Shop!</div>
    <div class="sub" style="margin-top:2px">Tel: +256-772-969-632</div>
  </div>
  <div class="div"></div>
  <div class="row"><span>Receipt #:</span><span class="b">${sale.receipt_number}</span></div>
  <div class="row"><span>Date:</span><span>${new Date(sale.created_at || Date.now()).toLocaleString()}</span></div>
  <div class="row"><span>Salesperson:</span><span>${sale.salesman_name}</span></div>
  <div class="row"><span>Payment:</span><span class="b">${paymentMethod}</span></div>
  <div class="div"></div>
  <div class="row b"><span>Item</span><span>Amount</span></div>
  <div class="div"></div>
  ${items.map(i => `
    <div class="row"><span>${i.product_name}</span><span>UGX ${Math.round(Number(i.subtotal)).toLocaleString('en-UG')}</span></div>
    <div class="sub">&nbsp;${i.qty} x UGX ${Math.round(Number(i.unit_price)).toLocaleString('en-UG')}</div>
  `).join('')}
  <div class="div"></div>
  ${discount > 0 ? `<div class="row"><span>Discount:</span><span>- UGX ${Math.round(Number(discount)).toLocaleString('en-UG')}</span></div>` : ''}
  <div class="row big"><span>TOTAL PAID</span><span>UGX ${Math.round(Number(sale.total_amount)).toLocaleString('en-UG')}</span></div>
  ${paymentMethod === 'Cash' && amountTendered > 0 ? `
    <div class="row"><span>Amount Tendered:</span><span>UGX ${Math.round(Number(amountTendered)).toLocaleString('en-UG')}</span></div>
  ` : ''}
  <div class="div"></div>
  <div class="footer">
    <div>Thank you for choosing IMMY ELECTRONICS!</div>
    <div style="margin-top:4px">Your One-Stop Tech Shop! &nbsp;&middot;&nbsp; Tel: +256-772-969-632</div>
  </div>
</body></html>`;
  },

  // ── Print receipt window (Prompts Printer Selection) ───────────────────
  printReceipt(sale, items, bizName = 'IMMY ELECTRONICS') {
    const html = this.buildReceiptHTML(sale, items, bizName) + `
      <script>
        window.onload = function() {
          window.focus();
          window.print();
        };
        window.onafterprint = function() {
          window.close();
        };
      <\/script>
    `;
    const w = window.open('', '_blank', 'width=450,height=700,toolbar=0,menubar=0,scrollbars=1');
    if (w) {
      w.document.write(html);
      w.document.close();
    }
  },

  // ── Download PDF receipt directly ────────────────────────────────────────
  async downloadReceiptPDF(sale, items, bizName = 'IMMY ELECTRONICS') {
    const html = this.buildReceiptHTML(sale, items, bizName);
    this.toast('Preparing PDF receipt download...', 'info');

    try {
      const res = await window.electronAPI.downloadPDF({
        receiptNumber: sale.receipt_number,
        html
      });

      if (res.success) {
        this.toast('Receipt saved to PDF successfully!', 'success');
      } else if (!res.cancelled) {
        this.toast(res.message || 'Failed to generate PDF', 'error');
      }
    } catch (err) {
      console.error('[PDF Export]', err);
      this.toast('Failed to export PDF receipt', 'error');
    }
  },

  // ── Custom Async Confirmation Modal (replaces browser-native window.confirm) ──
  confirm(opts) {
    return new Promise((resolve) => {
      let title = 'Confirm Action';
      let message = '';
      let confirmText = 'Confirm';
      let confirmClass = 'btn-danger';

      if (typeof opts === 'string') {
        message = opts;
      } else if (typeof opts === 'object' && opts !== null) {
        title        = opts.title        || title;
        message      = opts.message      || '';
        confirmText  = opts.confirmText  || confirmText;
        confirmClass = opts.confirmClass || confirmClass;
      }

      const bodyHTML = `<div style="font-size:14px;color:var(--text-1);line-height:1.6;padding:6px 0">${message}</div>`;
      const footerHTML = `
        <button class="btn btn-secondary" id="confirm-btn-cancel">Cancel</button>
        <button class="btn ${confirmClass}" id="confirm-btn-ok">${confirmText}</button>
      `;

      App.openModal(title, bodyHTML, footerHTML);

      const cancelBtn = document.getElementById('confirm-btn-cancel');
      const okBtn     = document.getElementById('confirm-btn-ok');

      cancelBtn.addEventListener('click', () => {
        App.closeModal();
        resolve(false);
      });

      okBtn.addEventListener('click', () => {
        App.closeModal();
        resolve(true);
      });
    });
  },

  pct(val) { return (val || 0).toFixed(1) + '%'; },

  // ── Standard Breadcrumbs navigation helper ──────────────────────────────
  breadcrumb(crumbs = []) {
    if (!crumbs || crumbs.length === 0) return '';
    const itemsHTML = crumbs.map((crumb, idx) => {
      const isLast = idx === crumbs.length - 1;
      if (isLast) {
        return `<span class="breadcrumb-item active">${crumb.text}</span>`;
      }
      const navTarget = crumb.target ? `App.navigate('${crumb.target}')` : 'void(0)';
      return `<span class="breadcrumb-item"><a href="#" onclick="${navTarget}; return false;">${crumb.text}</a></span><span class="breadcrumb-sep">/</span>`;
    }).join(' ');

    return `<nav class="breadcrumbs" aria-label="Breadcrumb">${itemsHTML}</nav>`;
  },

  // ── Price validation helper ──────────────────────────────────────────────
  validatePrice(costPrice, sellingPrice) {
    const cost = Number(costPrice) || 0;
    const sell = Number(sellingPrice) || 0;
    if (sell < cost) {
      return { valid: false, message: `Selling price (${this.currency(sell)}) cannot be lower than Cost price (${this.currency(cost)})` };
    }
    return { valid: true };
  }
};
