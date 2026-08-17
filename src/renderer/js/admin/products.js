// IMMY ELECTRONICS — Admin Products & Inventory View
'use strict';

const AdminProducts = {
  async render(container) {
    const products = await window.electronAPI.getProducts();

    // Calculate Stock Valuation Metrics
    let totalCostVal = 0;
    let totalRetailVal = 0;
    let lowStockCount = 0;
    const lowStockItems = [];

    products.forEach(p => {
      totalCostVal   += (p.cost_price || 0) * (p.stock_qty || 0);
      totalRetailVal += (p.selling_price || 0) * (p.stock_qty || 0);
      if (p.stock_qty <= p.low_stock_threshold) {
        lowStockCount++;
        lowStockItems.push(p);
      }
    });

    const totalPotentialProfit = totalRetailVal - totalCostVal;

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'dashboard' },
        { text: 'Stock (Items)' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Stock (All Items We Sell)</h2>
          <p>See all items, how many are left, the buy price, the sell price, and which ones are almost finished</p>
        </div>
        <div class="page-header-actions">
          <button id="btn-add-product" class="btn btn-primary">${Icons.plus} Add New Item</button>
        </div>
      </div>

      <!-- Low Stock Alert Banner (If items need reordering) -->
      ${lowStockCount > 0 ? `
        <div class="card mb-4" style="background:var(--yellow-dim);border:1px solid var(--yellow)">
          <div style="display:flex;align-items:center;justify-content:space-between">
            <div>
              <strong style="color:var(--yellow);font-size:14px">${Icons.warning} Items Almost Finished (${lowStockCount} items)</strong>
              <div class="fs-12 text-muted mt-1">These items are very low: ${lowStockItems.map(i => i.name + ' (' + i.stock_qty + ' ' + i.unit + ')').join(', ')}</div>
            </div>
            <button class="btn btn-warning btn-sm" id="btn-quick-reorder-scroll">View Low Items</button>
          </div>
        </div>
      ` : ''}

      <!-- Inventory Valuation Cards -->
      <div class="stat-grid mb-4">
        <div class="stat-card">
          <div class="stat-icon">${Icons.package}</div>
          <div class="stat-body">
            <div class="stat-label">Total Items in Catalog</div>
            <div class="stat-value">${products.length}</div>
            <div class="stat-sub">${lowStockCount} items running low</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.tag}</div>
          <div class="stat-body">
            <div class="stat-label">Money Spent on Stock</div>
            <div class="stat-value">${Utils.currency(totalCostVal)}</div>
            <div class="stat-sub">Total buy cost of all items</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.revenue}</div>
          <div class="stat-body">
            <div class="stat-label">If All Items Are Sold</div>
            <div class="stat-value" style="color:var(--green)">${Utils.currency(totalRetailVal)}</div>
            <div class="stat-sub">Total money if everything sells</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.trending}</div>
          <div class="stat-body">
            <div class="stat-label">Expected Profit from Stock</div>
            <div class="stat-value">${Utils.currency(totalPotentialProfit)}</div>
            <div class="stat-sub">Profit if all items are sold</div>
          </div>
        </div>
      </div>

      <!-- Filters & Search -->
      <div class="card mb-4">
        <div class="form-row">
          <div class="search-wrap">
            <span class="search-icon">${Icons.search}</span>
            <input type="text" id="prod-search" class="form-control" placeholder="Search item name, type, or supplier...">
          </div>
          <div>
            <select id="prod-cat-filter" class="form-control">
              <option value="">All Categories</option>
              ${this._getCategoryOptions(products)}
            </select>
          </div>
        </div>
      </div>      <!-- Products Table -->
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
            <tbody id="products-table-body">
              ${this._renderRows(products)}
            </tbody>
          </table>
        </div>
      </div>
    `;

    // Bind Search & Filters
    const searchInput = document.getElementById('prod-search');
    const catSelect   = document.getElementById('prod-cat-filter');

    const filterHandler = async () => {
      const filtered = await window.electronAPI.getProducts({
        search: searchInput.value,
        category: catSelect.value
      });
      document.getElementById('products-table-body').innerHTML = this._renderRows(filtered);
    };

    searchInput.addEventListener('input', filterHandler);
    catSelect.addEventListener('change', filterHandler);

    // Quick scroll for low stock
    const reorderBtn = document.getElementById('btn-quick-reorder-scroll');
    if (reorderBtn) {
      reorderBtn.addEventListener('click', () => {
        searchInput.value = '';
        catSelect.value = '';
        filterHandler();
        document.querySelector('.table-wrap').scrollIntoView({ behavior: 'smooth' });
      });
    }

    // Add Product Button
    document.getElementById('btn-add-product').addEventListener('click', () => {
      this.showProductModal();
    });

    // Table Click Delegation
    container.addEventListener('click', async (e) => {
      const editBtn  = e.target.closest('.btn-edit-prod');
      const delBtn   = e.target.closest('.btn-delete-prod');
      const stockBtn = e.target.closest('.btn-stock-prod');

      if (stockBtn) {
        const id   = stockBtn.dataset.id;
        const prod = await window.electronAPI.getProduct(id);
        if (prod) this.showProductModal(prod);
      }

      if (editBtn) {
        const id   = editBtn.dataset.id;
        const prod = await window.electronAPI.getProduct(id);
        if (prod) this.showProductModal(prod);
      }

      if (delBtn) {
        const id = delBtn.dataset.id;
        if (Utils.confirm('Are you sure you want to deactivate/delete this product?')) {
          await window.electronAPI.deleteProduct(id);
          Utils.toast('Product deactivated successfully', 'success');
          App.navigate('products');
        }
      }
    });
  },

  _getCategoryOptions(products) {
    const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
    return categories.map(c => `<option value="${c}">${c}</option>`).join('');
  },

  _renderRows(products) {
    if (!products || products.length === 0) {
      return Utils.emptyRow(7, 'No items found in stock');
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
          <td>${Utils.stockBadge(p.stock_qty, p.low_stock_threshold)} ${p.unit}</td>
          <td>
            <div style="display:flex;gap:4px">
              <button class="btn btn-primary btn-sm btn-stock-prod" data-id="${p.id}">${Icons.plus} Add Stock</button>
              <button class="btn btn-secondary btn-sm btn-edit-prod" data-id="${p.id}">${Icons.edit}</button>
              <button class="btn btn-danger btn-sm btn-delete-prod" data-id="${p.id}">${Icons.trash}</button>
            </div>
          </td>
        </tr>
      `;
    }).join('');
  },

  // Product Modal with Real-Life Stock Math & Supplier Tracking
  showProductModal(prod = null) {
    const isEdit = !!prod;
    const currentStock = isEdit ? (prod.stock_qty || 0) : 0;
    const title  = isEdit ? `Edit Item: ${prod.name}` : 'Add New Item to Stock';

    const body = `
      <form id="product-modal-form">
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Item Name *</label>
            <input type="text" id="pm-name" class="form-control" value="${prod ? prod.name : ''}" required placeholder="e.g. Samsung Charger" autofocus>
          </div>
          <div class="form-group">
            <label class="form-label">Supplier (Where We Get It From)</label>
            <input type="text" id="pm-supplier" class="form-control" value="${prod ? (prod.supplier || '') : ''}" placeholder="e.g. Kampala Importers">
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Type / Category</label>
            <input type="text" id="pm-cat" class="form-control" value="${prod ? prod.category : 'General Electronics'}" placeholder="e.g. Chargers, Phones, Accessories">
          </div>
          <div class="form-group">
            <label class="form-label">Unit of Measure</label>
            <input type="text" id="pm-unit" class="form-control" value="${prod ? prod.unit : 'pcs'}" placeholder="e.g. pcs, set, pair">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Buy Price (UGX) *</label>
            <input type="number" step="1" id="pm-cost" class="form-control" value="${prod ? prod.cost_price : ''}" required placeholder="Type how much we buy it for">
          </div>
          <div class="form-group">
            <label class="form-label">Sell Price (UGX) *</label>
            <input type="number" step="1" id="pm-sell" class="form-control" value="${prod ? prod.selling_price : ''}" required placeholder="Type how much we sell it for">
          </div>
        </div>

        <!-- Stock Count Panel -->
        <div class="stock-info-strip mt-2 mb-3">
          <div class="stock-info-row">
            <div class="stock-info-item">
              <span class="stock-info-label">Pieces We Have Now</span>
              <span class="stock-info-val">${currentStock} ${prod ? prod.unit : 'pcs'}</span>
            </div>
            <div class="stock-info-item">
              <span class="stock-info-label">Pieces Being Added</span>
              <span class="stock-info-val" style="color:var(--green)" id="pm-preview-added">+0</span>
            </div>
            <div class="stock-info-item">
              <span class="stock-info-label">New Total After Adding</span>
              <span class="stock-info-val" id="pm-preview-total" style="color:var(--text-1);font-weight:800">${currentStock}</span>
            </div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">${isEdit ? 'Set Total Pieces Directly' : 'Starting Pieces in Stock'}</label>
            <input type="number" step="1" id="pm-stock-total" class="form-control" value="${currentStock}" min="0" required placeholder="Type total pieces (e.g. 50)">
            <div class="form-hint">Type exact number of pieces we have</div>
          </div>
          <div class="form-group">
            <label class="form-label">Add More Pieces (+)</label>
            <input type="number" step="1" id="pm-qty" class="form-control" value="" min="0" placeholder="Type pieces to add (leave 0 if none)">
            <div class="form-hint">Extra pieces to add on top of what we have</div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Warn Us When Pieces Go Below</label>
            <input type="number" id="pm-threshold" class="form-control" value="${prod ? prod.low_stock_threshold : 5}">
          </div>
          <div class="form-group">
            <label class="form-label">Extra Info / Description</label>
            <textarea id="pm-desc" class="form-control" rows="1" placeholder="Any other details about this item...">${prod ? prod.description : ''}</textarea>
          </div>
        </div>
      </form>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-save-prod">${isEdit ? 'Save Changes' : 'Add Item to Stock'}</button>
    `;

    App.openModal(title, body, footer);

    const totalStockInput = document.getElementById('pm-stock-total');
    const qtyIn           = document.getElementById('pm-qty');
    const addedPrev       = document.getElementById('pm-preview-added');
    const totalPrev       = document.getElementById('pm-preview-total');

    const updatePreview = () => {
      const directTotal = parseFloat(totalStockInput.value) || 0;
      const added       = parseFloat(qtyIn.value) || 0;
      const finalTotal  = directTotal + added;

      addedPrev.textContent = added > 0 ? `+${added}` : `+0`;
      totalPrev.textContent = `${finalTotal} ${prod ? prod.unit : 'pcs'}`;
    };

    totalStockInput.addEventListener('input', updatePreview);
    qtyIn.addEventListener('input', updatePreview);

    document.getElementById('btn-save-prod').addEventListener('click', async () => {
      const name          = document.getElementById('pm-name').value.trim();
      const cost_price    = parseFloat(document.getElementById('pm-cost').value);
      const selling_price = parseFloat(document.getElementById('pm-sell').value);
      const supplier      = document.getElementById('pm-supplier').value.trim();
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
        // Update product details and stock_qty directly in DB
        await window.electronAPI.updateProduct(prod.id, {
          name,
          category: document.getElementById('pm-cat').value.trim() || 'General Electronics',
          unit: document.getElementById('pm-unit').value.trim() || 'pcs',
          supplier,
          cost_price,
          selling_price,
          stock_qty: finalTotal,
          low_stock_threshold: parseInt(document.getElementById('pm-threshold').value) || 5,
          description: document.getElementById('pm-desc').value.trim()
        });

        // Add stock audit entry only for newly delivered qty
        if (addedQty > 0) {
          await window.electronAPI.addStock({
            product_id: prod.id,
            qty_added: addedQty,
            cost_price,
            selling_price,
            added_by: user.id,
            added_by_name: user.full_name
          });
        }
        Utils.toast(`Product details & stock updated successfully! New Stock: ${finalTotal}`, 'success');
      } else {
        // Create product
        await window.electronAPI.addProduct({
          name,
          category: document.getElementById('pm-cat').value.trim() || 'General Electronics',
          unit: document.getElementById('pm-unit').value.trim() || 'pcs',
          supplier,
          cost_price,
          selling_price,
          stock_qty: finalTotal,
          low_stock_threshold: parseInt(document.getElementById('pm-threshold').value) || 5,
          description: document.getElementById('pm-desc').value.trim()
        });
        Utils.toast('Product created successfully!', 'success');
      }

      App.closeModal();
      App.navigate('products');
    });
  },

  // Focused Add Stock modal — no price editing, just stock delivery
  showAddStockModal(prod) {
    const currentStock = prod.stock_qty || 0;
    const body = `
      <form id="add-stock-form">
        <div style="background:var(--bg-card);border:1px solid var(--border);border-radius:var(--r-md);padding:14px 18px;margin-bottom:16px">
          <div class="fs-12 text-dim mb-1">Product</div>
          <div style="font-size:15px;font-weight:700">${prod.name}</div>
          <div class="fs-12 text-dim mt-1">Category: ${prod.category} &nbsp;·&nbsp; Unit: ${prod.unit}</div>
        </div>

        <div class="stock-info-strip mb-3">
          <div class="stock-info-row">
            <div class="stock-info-item">
              <span class="stock-info-label">Current Stock</span>
              <span class="stock-info-val">${currentStock} ${prod.unit}</span>
            </div>
            <div class="stock-info-item">
              <span class="stock-info-label">Qty to Add (+)</span>
              <span class="stock-info-val" style="color:var(--green)" id="asm-preview-add">+0</span>
            </div>
            <div class="stock-info-item">
              <span class="stock-info-label">New Total</span>
              <span class="stock-info-val" style="font-weight:800" id="asm-preview-total">${currentStock} ${prod.unit}</span>
            </div>
          </div>
        </div>

        <div class="form-group">
          <label class="form-label">Quantity Delivered / Received *</label>
          <input type="number" step="1" min="1" id="asm-qty" class="form-control" placeholder="e.g. 20" required autofocus>
          <div class="form-hint">Enter how many units were physically received from supplier</div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label class="form-label">Cost Price (UGX)</label>
            <input type="number" step="1" id="asm-cost" class="form-control" value="${prod.cost_price}">
          </div>
          <div class="form-group">
            <label class="form-label">Selling Price (UGX)</label>
            <input type="number" step="1" id="asm-sell" class="form-control" value="${prod.selling_price}">
          </div>
        </div>
      </form>
    `;

    const footer = `
      <button class="btn btn-secondary" onclick="App.closeModal()">Cancel</button>
      <button class="btn btn-primary" id="btn-save-stock">${Icons.plus} Confirm Stock Receipt</button>
    `;

    App.openModal(`Add Stock: ${prod.name}`, body, footer);

    const qtyInput = document.getElementById('asm-qty');
    qtyInput.addEventListener('input', () => {
      const added = parseInt(qtyInput.value) || 0;
      document.getElementById('asm-preview-add').textContent  = `+${added}`;
      document.getElementById('asm-preview-total').textContent = `${currentStock + added} ${prod.unit}`;
    });

    document.getElementById('btn-save-stock').addEventListener('click', async () => {
      const qtyAdded    = parseInt(qtyInput.value);
      const cost_price  = parseFloat(document.getElementById('asm-cost').value) || prod.cost_price;
      const sell_price  = parseFloat(document.getElementById('asm-sell').value) || prod.selling_price;

      if (!qtyAdded || qtyAdded < 1) {
        Utils.toast('Please enter a valid quantity (at least 1)', 'error');
        return;
      }

      const user = App.session;
      const newTotal = currentStock + qtyAdded;

      // Update product stock and prices
      await window.electronAPI.updateProduct(prod.id, {
        ...prod,
        cost_price,
        selling_price: sell_price,
        stock_qty: newTotal
      });

      // Log the stock addition
      await window.electronAPI.addStock({
        product_id: prod.id,
        qty_added: qtyAdded,
        cost_price,
        selling_price: sell_price,
        added_by: user.id,
        added_by_name: user.full_name
      });

      Utils.toast(`Stock updated! ${prod.name}: ${currentStock} → ${newTotal} ${prod.unit}`, 'success');
      App.closeModal();
      App.navigate('products');
    });
  }
};
