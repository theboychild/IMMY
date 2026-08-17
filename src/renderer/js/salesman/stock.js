// IMMY ELECTRONICS — Salesman Add Stock View (Real-Life Inventory Math & Modal Style)
'use strict';

const SalesmanStock = {
  async render(container) {
    const products = await window.electronAPI.getProducts();

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'pos' },
        { text: 'Add Stock' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Add Stock (More Items)</h2>
          <p>Add new items or add more pieces to items we already have</p>
        </div>
        <div class="page-header-actions">
          <button id="btn-salesman-add-product" class="btn btn-primary">${Icons.plus} Add New Item</button>
        </div>
      </div>

      <!-- Filters & Search Bar -->
      <div class="card mb-4">
        <div class="form-row">
          <div class="search-wrap">
            <span class="search-icon">${Icons.search}</span>
            <input type="text" id="salesman-stock-search" class="form-control" placeholder="Search item name or type...">
          </div>
          <div>
            <select id="salesman-cat-filter" class="form-control">
              <option value="">All Categories</option>
              ${this._getCategoryOptions(products)}
            </select>
          </div>
        </div>
      </div>

      <!-- Products Inventory Table -->
      <div class="card">
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Supplier</th>
                <th>Buy Price</th>
                <th>Sell Price</th>
                <th>Profit</th>
                <th>Pieces Left</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody id="salesman-stock-table-body">
              ${this._renderRows(products)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Search and Filter Events
    const searchInput = document.getElementById('salesman-stock-search');
    const catSelect   = document.getElementById('salesman-cat-filter');

    const filterHandler = async () => {
      const filtered = await window.electronAPI.getProducts({
        search: searchInput.value,
        category: catSelect.value
      });
      document.getElementById('salesman-stock-table-body').innerHTML = this._renderRows(filtered);
    };

    searchInput.addEventListener('input', filterHandler);
    catSelect.addEventListener('change', filterHandler);

    // Global Add Product Button
    document.getElementById('btn-salesman-add-product').addEventListener('click', () => {
      this.showProductModal();
    });

    // Action button clicks on table rows (Edit & Add Stock)
    container.addEventListener('click', async (e) => {
      const editBtn  = e.target.closest('.btn-edit-item');
      const stockBtn = e.target.closest('.btn-stock-item');

      if (editBtn || stockBtn) {
        const id   = (editBtn || stockBtn).dataset.id;
        const prod = await window.electronAPI.getProduct(id);
        if (prod) this.showProductModal(prod);
      }
    });
  },

  _getCategoryOptions(products) {
    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
    return categories.map(c => `<option value="${c}">${c}</option>`).join('');
  },

  _renderRows(products) {
    if (!products || products.length === 0) {
      return Utils.emptyRow(7, 'No products found in inventory');
    }

    return products.map(p => {
      const profitPerUnit = p.selling_price - p.cost_price;
      const marginPct = p.selling_price > 0 ? (profitPerUnit / p.selling_price) * 100 : 0;

      let marginBadgeClass = 'badge-neutral';
      if (marginPct >= 30) marginBadgeClass = 'badge-green';
      else if (marginPct >= 15) marginBadgeClass = 'badge-neutral';
      else if (marginPct > 0) marginBadgeClass = 'badge-yellow';
      else marginBadgeClass = 'badge-red';

      return `
        <tr>
          <td>
            <div style="font-weight:700">${p.name}</div>
            <div class="fs-11 text-dim">${p.category}${p.description ? ' • ' + p.description : ''}</div>
          </td>
          <td><span class="fs-12 text-muted">${p.supplier || 'N/A'}</span></td>
          <td>${Utils.currency(p.cost_price)}</td>
          <td><strong style="color:var(--text-1)">${Utils.currency(p.selling_price)}</strong></td>
          <td>
            <span class="${profitPerUnit >= 0 ? 'text-green' : 'text-red'}" style="font-weight:700">${Utils.currency(profitPerUnit)}</span>
            <span class="badge ${marginBadgeClass} fs-11" style="margin-left:4px">${Utils.pct(marginPct)}</span>
          </td>
          <td>${Utils.stockBadge(p.stock_qty, p.low_stock_threshold || 5)} ${p.unit}</td>
          <td>
            <div style="display:flex;gap:4px">
              <button class="btn btn-secondary btn-sm btn-edit-item" data-id="${p.id}">
                ${Icons.edit} Edit
              </button>
              <button class="btn btn-primary btn-sm btn-stock-item" data-id="${p.id}">
                ${Icons.plus} Add Stock
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  // Modal Form with Real-Life Stock Math (Current Stock + New Stock = Total Stock)
  showProductModal(prod = null) {
    const isEdit = !!prod;
    const currentStock = isEdit ? (prod.stock_qty || 0) : 0;
    const title  = isEdit ? `Add Stock &amp; Edit Product: ${prod.name}` : 'Add New Electronics Item';

    const body = `
      <form id="salesman-product-modal-form">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Product Name *</label>
            <input type="text" id="spm-name" class="form-control" value="${prod ? prod.name : ''}" required placeholder="e.g. Samsung 55 Inch Smart TV" autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Supplier (Where We Get It From)</label>
            <input type="text" id="spm-supplier" class="form-control" value="${prod ? (prod.supplier || '') : ''}" placeholder="e.g. Kampala Importers">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Category</label>
            <input type="text" id="spm-cat" class="form-control" value="${prod ? prod.category : 'General Electronics'}" placeholder="e.g. TVs, Audio, Accessories">
          </div>
          <div class="form-group">
            <label class="form-label">Unit of Measure</label>
            <input type="text" id="spm-unit" class="form-control" value="${prod ? prod.unit : 'pcs'}" placeholder="e.g. pcs, set, pair">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Cost Price (UGX) *</label>
            <input type="number" step="1" id="spm-cost" class="form-control" value="${prod ? prod.cost_price : ''}" required placeholder="0">
          </div>
          <div class="form-group">
            <label class="form-label">Selling Price (UGX) *</label>
            <input type="number" step="1" id="spm-sell" class="form-control" value="${prod ? prod.selling_price : ''}" required placeholder="0">
          </div>
        </div>

        <!-- Real-life Inventory Stock Math Panel -->
        <div class="stock-info-strip mt-2 mb-3">
          <div class="stock-info-row">
            <div class="stock-info-item">
              <span class="stock-info-label">Current Stock</span>
              <span class="stock-info-val">${currentStock} ${prod ? prod.unit : 'pcs'}</span>
            </div>
            <div class="stock-info-item">
              <span class="stock-info-label">Added Stock (+)</span>
              <span class="stock-info-val" style="color:var(--green)" id="spm-preview-added">+0</span>
            </div>
            <div class="stock-info-item">
              <span class="stock-info-label">New Total Stock</span>
              <span class="stock-info-val" id="spm-preview-total" style="color:var(--text-1);font-weight:800">${currentStock}</span>
            </div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${isEdit ? 'Total Stock Quantity (Direct Set)' : 'Initial Stock Quantity'}</label>
            <input type="number" step="1" id="spm-stock-total" class="form-control" value="${currentStock}" min="0" required placeholder="e.g. 50">
            <div class="form-hint">Set exact total stock count directly</div>
          </div>
          <div class="form-group">
            <label class="form-label">Add Delivered Stock (+)</label>
            <input type="number" step="1" id="spm-qty" class="form-control" value="" min="0" placeholder="e.g. 10">
            <div class="form-hint">Optional quantity to add to current stock</div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Low Stock Threshold Alert</label>
            <input type="number" id="spm-threshold" class="form-control" value="${prod ? prod.low_stock_threshold : 5}">
          </div>
          <div class="form-group">
            <label class="form-label">Description / Specs</label>
            <textarea id="spm-desc" class="form-control" rows="1" placeholder="Specifications, model numbers...">${prod ? prod.description : ''}</textarea>
          </div>
        </div>
      </form>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-save-salesman-prod">${isEdit ? 'Save Stock &amp; Changes' : 'Create Product'}</button>
    `;

    App.openModal(title, body, footer);

    const totalStockInput = document.getElementById('spm-stock-total');
    const qtyIn           = document.getElementById('spm-qty');
    const addedPrev       = document.getElementById('spm-preview-added');
    const totalPrev       = document.getElementById('spm-preview-total');

    const updatePreview = () => {
      const directTotal = parseFloat(totalStockInput.value) || 0;
      const added       = parseFloat(qtyIn.value) || 0;
      const finalTotal  = directTotal + added;

      addedPrev.textContent = added > 0 ? `+${added}` : `+0`;
      totalPrev.textContent = `${finalTotal} ${prod ? prod.unit : 'pcs'}`;
    };

    totalStockInput.addEventListener('input', updatePreview);
    qtyIn.addEventListener('input', updatePreview);

    document.getElementById('btn-save-salesman-prod').addEventListener('click', async () => {
      const name          = document.getElementById('spm-name').value.trim();
      const supplier      = document.getElementById('spm-supplier').value.trim();
      const cost_price    = parseFloat(document.getElementById('spm-cost').value);
      const selling_price = parseFloat(document.getElementById('spm-sell').value);
      const directTotal   = parseFloat(totalStockInput.value) || 0;
      const addedQty      = parseFloat(qtyIn.value) || 0;
      const finalTotal    = Math.max(0, directTotal + addedQty);

      if (!name || isNaN(cost_price) || isNaN(selling_price) || cost_price < 0 || selling_price < 0) {
        Utils.toast('Please fill in valid positive values for Name, Cost Price, and Selling Price', 'error');
        return;
      }

      const priceCheck = Utils.validatePrice(cost_price, selling_price);
      if (!priceCheck.valid) {
        Utils.toast(priceCheck.message, 'error');
        return;
      }

      if (finalTotal < 0) {
        Utils.toast('Stock quantity cannot be negative', 'error');
        return;
      }

      const user = App.session;

      if (isEdit) {
        // Update product metadata, pricing, and stock_qty directly in DB
        await window.electronAPI.updateProduct(prod.id, {
          name,
          supplier,
          category: document.getElementById('spm-cat').value.trim() || 'General Electronics',
          unit: document.getElementById('spm-unit').value.trim() || 'pcs',
          cost_price,
          selling_price,
          stock_qty: finalTotal,
          low_stock_threshold: parseInt(document.getElementById('spm-threshold').value) || 5,
          description: document.getElementById('spm-desc').value.trim()
        });

        // Log audit addition if stock was increased
        const totalAdded = finalTotal - currentStock;
        if (totalAdded > 0) {
          await window.electronAPI.addStock({
            product_id: prod.id,
            qty_added: totalAdded,
            cost_price,
            selling_price,
            added_by: user.id,
            added_by_name: user.full_name
          });
        }
        Utils.toast(`Stock updated successfully! New Stock: ${finalTotal}`, 'success');
      } else {
        // Create new product
        await window.electronAPI.addProduct({
          name,
          supplier,
          category: document.getElementById('spm-cat').value.trim() || 'General Electronics',
          unit: document.getElementById('spm-unit').value.trim() || 'pcs',
          cost_price,
          selling_price,
          stock_qty: finalTotal,
          low_stock_threshold: parseInt(document.getElementById('spm-threshold').value) || 5,
          description: document.getElementById('spm-desc').value.trim()
        });
        Utils.toast('Product created successfully!', 'success');
      }

      App.closeModal();
      App.navigate('add-stock');
    });
  }
};

