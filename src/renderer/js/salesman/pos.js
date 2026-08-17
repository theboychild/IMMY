// IMMY ELECTRONICS — Supermarket Style POS & Sales System
'use strict';

const SalesmanPOS = {
  cart: [],
  products: [],
  discountPercent: 0,
  paymentMethod: 'Cash',
  amountTendered: 0,

  async render(container) {
    this.cart = [];
    this.discountPercent = 0;
    this.paymentMethod = 'Cash';
    this.amountTendered = 0;

    this.products = await window.electronAPI.getProducts();

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'pos' },
        { text: 'Sell Items' }
      ])}
      
      <div class="pos-layout">
        
        <!-- Left Column: Search & Product Tiles -->
        <div class="pos-left">
          <!-- Search & Category Filters -->
          <div class="card p-3 mb-0">
            <div class="form-row">
              <div class="search-wrap">
                <span class="search-icon">${Icons.search}</span>
                <input type="text" id="pos-search" class="form-control" placeholder="Search item by name or type..." autofocus>
              </div>
              <select id="pos-cat" class="form-control">
                <option value="">All Types</option>
                ${this._getCategoryOptions(this.products)}
              </select>
            </div>
          </div>

          <!-- Product Tiles Grid -->
          <div id="pos-tiles" class="products-grid">
            ${this._renderTiles(this.products)}
          </div>
        </div>

        <!-- Right Column: Supermarket Cart & Checkout -->
        <div class="cart-panel">
          <div class="cart-head">
            <span style="display:flex;align-items:center;gap:8px">${Icons.pos} Items to Sell</span>
            <button id="btn-clear-cart" class="btn btn-danger btn-sm">Clear All</button>
          </div>

          <div id="cart-items-body" class="cart-body">
            ${this._renderCartItems()}
          </div>

          <div class="cart-foot">
            <!-- Payment Method & Discount Controls -->
            <div class="form-row mb-2">
              <div>
                <label class="form-label fs-11">How Customer Paid *</label>
                <select id="pos-pay-method" class="form-control fs-12 p-1">
                  <option value="Cash">Cash</option>
                  <option value="MTN Mobile Money">MTN Mobile Money</option>
                  <option value="Airtel Money">Airtel Money</option>
                  <option value="VISA / Card">VISA / Card</option>
                </select>
              </div>
              <div>
                <label class="form-label fs-11">Discount Offered (%)</label>
                <input type="number" id="pos-discount" class="form-control fs-12 p-1" min="0" max="100" value="0" placeholder="0%">
              </div>
            </div>

            <!-- Amount Tendered (No Change Returned section) -->
            <div id="cash-tendered-wrap" class="form-group mb-2">
              <label class="form-label fs-11">Amount Tendered / Cash Given (UGX)</label>
              <input type="number" id="pos-tendered" class="form-control fs-12 p-1" placeholder="0">
            </div>

            <!-- Cart Summary Totals -->
            <div class="cart-tot-row">
              <span>Subtotal:</span>
              <span id="cart-subtotal-val">${Utils.currency(0)}</span>
            </div>
            <div class="cart-tot-row text-red" id="discount-row" style="display:none">
              <span>Discount Reduced:</span>
              <span id="cart-discount-val">- UGX 0</span>
            </div>
            <div class="cart-grand">
              <span>Total Money to Pay:</span>
              <span id="cart-total-val">${Utils.currency(0)}</span>
            </div>

            <button id="btn-checkout" class="btn btn-primary btn-block btn-xl mt-3" disabled>
              ${Icons.check} Complete Sale &amp; Print Receipt
            </button>
          </div>
        </div>

      </div>
    `;

    this._bindEvents();
  },

  _getCategoryOptions(products) {
    const cats = [...new Set(products.map(p => p.category).filter(Boolean))];
    return cats.map(c => `<option value="${c}">${c}</option>`).join('');
  },

  _renderTiles(products) {
    if (!products || products.length === 0) {
      return `<div class="empty-state" style="grid-column: 1 / -1"><div class="empty-state-ico">${Icons.search}</div><div>No matching electronics found</div></div>`;
    }

    return products.map(p => {
      const isOOS = p.stock_qty <= 0;
      return `
        <div class="product-tile ${isOOS ? 'oos' : ''}" data-id="${p.id}">
          <div class="pt-cat">${p.category}</div>
          <div class="pt-name">${p.name}</div>
          <div class="pt-price">${Utils.currency(p.selling_price)}</div>
          <div class="pt-stock mb-1">${isOOS ? '<span class="text-red fw-800">OUT OF STOCK</span>' : `Stock: ${p.stock_qty} ${p.unit}`}</div>
          ${!isOOS ? `<button class="btn btn-primary btn-sm btn-block btn-add-tile" data-id="${p.id}" style="margin-top:auto">${Icons.plus} Add to Cart</button>` : ''}
        </div>
      `;
    }).join('');
  },

  _renderCartItems() {
    if (this.cart.length === 0) {
      return `
        <div class="empty-state">
          <div class="empty-state-ico">${Icons.pos}</div>
          <div class="empty-state-txt">Cart is empty</div>
          <div class="fs-11 text-dim mt-1">Click product tiles or search to add items</div>
        </div>
      `;
    }

    return this.cart.map(item => `
      <div class="cart-item" data-id="${item.product_id}">
        <div class="cart-item-info">
          <div class="cart-item-name">${item.product_name}</div>
          <div class="cart-item-price" style="display:flex;align-items:center;gap:4px;margin-top:3px">
            <span class="fs-11 text-muted">Price:</span>
            <input type="number" class="price-input-direct" data-id="${item.product_id}" value="${item.unit_price}" min="0" step="500" style="width:88px;background:var(--bg-card);color:var(--green);border:1px solid var(--border);border-radius:4px;font-weight:800;font-size:12px;padding:2px 4px">
          </div>
        </div>
        <div class="qty-ctrl">
          <button class="qty-btn btn-qty-minus" data-id="${item.product_id}">-</button>
          <input type="number" class="qty-input-direct" data-id="${item.product_id}" value="${item.qty}" min="1" max="${item.max_stock}" style="width:42px;text-align:center;background:var(--bg-card);color:var(--text-1);border:1px solid var(--border);border-radius:4px;font-weight:700;font-size:12px;padding:2px 0">
          <button class="qty-btn btn-qty-plus" data-id="${item.product_id}">+</button>
        </div>
        <div class="cart-item-total">${Utils.currency(item.qty * item.unit_price)}</div>
        <button class="cart-rm" data-id="${item.product_id}">${Icons.x}</button>
      </div>
    `).join('');
  },

  _bindEvents() {
    const searchInput = document.getElementById('pos-search');
    const catSelect   = document.getElementById('pos-cat');
    const tilesGrid   = document.getElementById('pos-tiles');

    // Filter tiles function
    const filterTiles = () => {
      const q   = searchInput.value.toLowerCase().trim();
      const cat = catSelect.value;
      const filtered = this.products.filter(p => {
        const matchQ   = !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q);
        const matchCat = !cat || p.category === cat;
        return matchQ && matchCat;
      });
      tilesGrid.innerHTML = this._renderTiles(filtered);
    };

    searchInput.addEventListener('input', filterTiles);
    catSelect.addEventListener('change', filterTiles);

    // Enter key auto-adds top matched item
    searchInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        const q = searchInput.value.toLowerCase().trim();
        if (!q) return;
        const matched = this.products.find(p => p.stock_qty > 0 && (p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q)));
        if (matched) {
          this.addToCart(matched);
          searchInput.value = '';
          filterTiles();
        } else {
          Utils.toast('Item out of stock or not found', 'error');
        }
      }
    });

    // Add item by clicking tile
    tilesGrid.addEventListener('click', (e) => {
      const tile = e.target.closest('.product-tile');
      if (!tile || tile.classList.contains('oos')) return;
      const id = parseInt(tile.dataset.id);
      const product = this.products.find(p => p.id === id);
      if (product) this.addToCart(product);
    });

    // Cart event delegation (plus, minus, delete, direct change)
    const cartBody = document.getElementById('cart-items-body');
    cartBody.addEventListener('click', (e) => {
      const plusBtn  = e.target.closest('.btn-qty-plus');
      const minusBtn = e.target.closest('.btn-qty-minus');
      const rmBtn    = e.target.closest('.cart-rm');

      if (plusBtn)  this.updateQty(parseInt(plusBtn.dataset.id), 1);
      if (minusBtn) this.updateQty(parseInt(minusBtn.dataset.id), -1);
      if (rmBtn)    this.removeFromCart(parseInt(rmBtn.dataset.id));
    });

    cartBody.addEventListener('change', (e) => {
      const qtyInput   = e.target.closest('.qty-input-direct');
      const priceInput = e.target.closest('.price-input-direct');

      if (priceInput) {
        const id  = parseInt(priceInput.dataset.id);
        const val = parseFloat(priceInput.value);
        const item = this.cart.find(c => c.product_id === id);
        if (item) {
          item.unit_price = isNaN(val) || val < 0 ? 0 : val;
          this.updateTotals();
        }
      }
      if (qtyInput) {
        const id = parseInt(qtyInput.dataset.id);
        const val = parseInt(qtyInput.value) || 1;
        const item = this.cart.find(c => c.product_id === id);
        if (item) {
          if (val <= 0) {
            this.removeFromCart(id);
          } else if (val > item.max_stock) {
            Utils.toast(`Stock limit reached! Max available: ${item.max_stock}`, 'warning');
            item.qty = item.max_stock;
            this.updateTotals();
          } else {
            item.qty = val;
            this.updateTotals();
          }
        }
      }
    });

    cartBody.addEventListener('input', (e) => {
      const priceInput = e.target.closest('.price-input-direct');
      if (priceInput) {
        const id  = parseInt(priceInput.dataset.id);
        const val = parseFloat(priceInput.value);
        const item = this.cart.find(c => c.product_id === id);
        if (item) {
          item.unit_price = isNaN(val) || val < 0 ? 0 : val;
          this.updateTotals();
        }
      }
    });

    // Clear cart
    document.getElementById('btn-clear-cart').addEventListener('click', () => {
      if (this.cart.length === 0) return;
      if (Utils.confirm('Clear all items from checkout cart?')) {
        this.cart = [];
        this.updateTotals();
      }
    });

    // Payment controls
    const paySelect  = document.getElementById('pos-pay-method');
    const discInput  = document.getElementById('pos-discount');
    const tendInput  = document.getElementById('pos-tendered');
    const cashWrap   = document.getElementById('cash-tendered-wrap');

    paySelect.addEventListener('change', () => {
      this.paymentMethod = paySelect.value;
      cashWrap.style.display = this.paymentMethod === 'Cash' ? 'block' : 'none';
    });

    discInput.addEventListener('input', () => {
      let d = parseFloat(discInput.value) || 0;
      if (d < 0) d = 0; if (d > 100) d = 100;
      this.discountPercent = d;
      this.updateTotals();
    });

    tendInput.addEventListener('input', () => {
      this.amountTendered = parseFloat(tendInput.value) || 0;
      this.updateTotals();
    });

    // Complete Sale Checkout
    document.getElementById('btn-checkout').addEventListener('click', () => this.processCheckout());
  },

  addToCart(product) {
    const existing = this.cart.find(c => c.product_id === product.id);
    if (existing) {
      if (existing.qty + 1 > product.stock_qty) {
        Utils.toast(`Stock limit reached! Only ${product.stock_qty} ${product.unit} left in stock.`, 'warning');
        return;
      }
      existing.qty += 1;
    } else {
      if (product.stock_qty < 1) {
        Utils.toast(`Product "${product.name}" is out of stock.`, 'error');
        return;
      }
      this.cart.push({
        product_id:   product.id,
        product_name: product.name,
        unit_price:   product.selling_price,
        unit_cost:    product.cost_price,
        qty:          1,
        max_stock:    product.stock_qty
      });
    }
    this.updateTotals();
  },

  updateQty(productId, delta) {
    const item = this.cart.find(c => c.product_id === productId);
    if (!item) return;

    const newQty = item.qty + delta;
    if (newQty <= 0) {
      this.removeFromCart(productId);
      return;
    }
    if (newQty > item.max_stock) {
      Utils.toast(`Stock limit reached! Max available: ${item.max_stock}`, 'warning');
      return;
    }
    item.qty = newQty;
    this.updateTotals();
  },

  removeFromCart(productId) {
    this.cart = this.cart.filter(c => c.product_id !== productId);
    this.updateTotals();
  },

  updateTotals() {
    document.getElementById('cart-items-body').innerHTML = this._renderCartItems();

    let subtotal = 0;
    this.cart.forEach(i => { subtotal += i.qty * i.unit_price; });

    const discountAmount = subtotal * (this.discountPercent / 100);
    const grandTotal     = subtotal - discountAmount;
    const changeDue      = Math.max(0, this.amountTendered - grandTotal);

    document.getElementById('cart-subtotal-val').textContent = Utils.currency(subtotal);
    
    const discRow = document.getElementById('discount-row');
    if (this.discountPercent > 0) {
      discRow.style.display = 'flex';
      document.getElementById('cart-discount-val').textContent = `- ${Utils.currency(discountAmount)}`;
    } else {
      discRow.style.display = 'none';
    }

    document.getElementById('cart-total-val').textContent = Utils.currency(grandTotal);

    const checkoutBtn = document.getElementById('btn-checkout');
    checkoutBtn.disabled = this.cart.length === 0;
  },

  async processCheckout() {
    if (this.cart.length === 0) return;

    let subtotal = 0;
    this.cart.forEach(i => { subtotal += i.qty * i.unit_price; });

    const discountAmount = subtotal * (this.discountPercent / 100);
    const grandTotal     = subtotal - discountAmount;

    if (this.paymentMethod === 'Cash' && this.amountTendered > 0 && this.amountTendered < grandTotal) {
      Utils.toast(`Amount tendered (${Utils.currency(this.amountTendered)}) is less than total payable (${Utils.currency(grandTotal)})`, 'warning');
      return;
    }

    const btn = document.getElementById('btn-checkout');
    btn.disabled = true;
    btn.textContent = 'Processing Sale...';

    const user = App.session;

    const payload = {
      salesman_id: user.id,
      salesman_name: user.full_name,
      items: this.cart,
      payment_method: this.paymentMethod,
      discount_amount: discountAmount,
      amount_tendered: this.amountTendered,
      change_due: Math.max(0, this.amountTendered - grandTotal)
    };

    const res = await window.electronAPI.createSale(payload);

    if (res.success) {
      Utils.toast(`Sale completed! Receipt ${res.receipt_number}`, 'success');

      const saleRecord = {
        receipt_number:  res.receipt_number,
        salesman_name:   user.full_name,
        created_at:      new Date().toISOString(),
        total_amount:    grandTotal,
        payment_method:  this.paymentMethod,
        amount_tendered: this.amountTendered,
        change_due:      Math.max(0, this.amountTendered - grandTotal),
        discount_amount: discountAmount
      };

      const soldItems = [...this.cart];
      this.cart = [];

      this.showReceiptModal(saleRecord, soldItems);
      this.render(document.getElementById('page-view'));
    } else {
      Utils.toast(res.message || 'Failed to complete transaction', 'error');
      btn.disabled = false;
      btn.innerHTML = `${Icons.check} Complete Sale &amp; Issue Receipt`;
    }
  },

  showReceiptModal(sale, items) {
    const itemsHTML = items.map(i => `
      <tr>
        <td><strong>${i.product_name}</strong></td>
        <td>${i.qty}</td>
        <td>${Utils.currency(i.unit_price)}</td>
        <td><strong>${Utils.currency(i.qty * i.unit_price)}</strong></td>
      </tr>
    `).join('');

    const body = `
      <div class="info-banner mb-4">
        <strong>Receipt #:</strong> ${sale.receipt_number} &nbsp;·&nbsp;
        <strong>Salesperson:</strong> ${sale.salesman_name} &nbsp;·&nbsp;
        <strong>Payment:</strong> ${sale.payment_method}
      </div>

      <div class="table-wrap mb-4">
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Unit Price</th>
              <th>Subtotal</th>
            </tr>
          </thead>
          <tbody>${itemsHTML}</tbody>
        </table>
      </div>

      ${sale.discount_amount > 0 ? `<div class="cart-tot-row text-red"><span>Discount Applied:</span><span>- ${Utils.currency(sale.discount_amount)}</span></div>` : ''}
      <div class="cart-tot-row"><span>Total Paid:</span><strong class="fs-15">${Utils.currency(sale.total_amount)}</strong></div>
      ${sale.payment_method === 'Cash' && sale.amount_tendered > 0 ? `
        <div class="cart-tot-row"><span>Amount Tendered:</span><span>${Utils.currency(sale.amount_tendered)}</span></div>
      ` : ''}
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Close</button>
      <button class="btn btn-secondary" id="btn-print-pos-receipt">
        ${Icons.printer} Print Receipt
      </button>
      <button class="btn btn-primary" id="btn-download-pdf-receipt">
        ${Icons.download} Download PDF Receipt
      </button>
    `;

    App.openModal(`Sales Receipt — ${sale.receipt_number}`, body, footer);

    document.getElementById('btn-print-pos-receipt')?.addEventListener('click', () => {
      Utils.printReceipt(sale, items, 'IMMY ELECTRONICS');
    });

    document.getElementById('btn-download-pdf-receipt')?.addEventListener('click', () => {
      Utils.downloadReceiptPDF(sale, items, 'IMMY ELECTRONICS');
    });
  }
};
