// IMMY ELECTRONICS — Upscaled Admin Reports View
'use strict';

const AdminReports = {
  async render(container) {
    const today = Utils.today();
    const defaultStart = new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString().slice(0, 10);
    const data = await window.electronAPI.getReportRange(defaultStart, today);

    container.innerHTML = `
      ${Utils.breadcrumb([
        { text: 'Home', target: 'dashboard' },
        { text: 'Money Reports' }
      ])}

      <div class="page-header">
        <div class="page-title">
          <h2>Money Reports</h2>
          <p>See how much money was made, how much was spent on buying items, and how much profit we got over any date range</p>
        </div>
      </div>

      <!-- Filter Controls -->
      <div class="card mb-4">
        <div class="form-row-3 items-end">
          <div class="form-group mb-0">
            <label class="form-label">From (Start Date)</label>
            <input type="date" id="rep-start" class="form-control" value="${defaultStart}">
          </div>
          <div class="form-group mb-0">
            <label class="form-label">To (End Date)</label>
            <input type="date" id="rep-end" class="form-control" value="${today}">
          </div>
          <div class="form-group mb-0" style="display:flex;gap:8px">
            <button id="btn-run-report" class="btn btn-secondary btn-block">${Icons.reports} View Report</button>
            <button id="btn-export-pdf" class="btn btn-primary btn-block">${Icons.download} Export PDF</button>
          </div>
        </div>
      </div>

      <div id="report-output">
        ${this._renderReportContent(data)}
      </div>
    `;

    // ── View Report button ──────────────────────────────────────────────────
    document.getElementById('btn-run-report').addEventListener('click', async () => {
      const start = document.getElementById('rep-start').value;
      const end   = document.getElementById('rep-end').value;
      if (!start || !end) { Utils.toast('Please pick a start and end date', 'error'); return; }
      if (start > end)    { Utils.toast('Start date cannot be later than end date', 'error'); return; }

      const btn = document.getElementById('btn-run-report');
      btn.disabled  = true;
      btn.innerHTML = 'Loading...';
      try {
        const res = await window.electronAPI.getReportRange(start, end);
        document.getElementById('report-output').innerHTML = AdminReports._renderReportContent(res);
        Utils.toast('Report updated!', 'success');
      } catch (err) {
        Utils.toast('Failed to load report: ' + (err.message || ''), 'error');
      } finally {
        btn.disabled  = false;
        btn.innerHTML = `${Icons.reports} View Report`;
      }
    });

    // ── Export PDF button ───────────────────────────────────────────────────
    document.getElementById('btn-export-pdf').addEventListener('click', async () => {
      const start = document.getElementById('rep-start').value;
      const end   = document.getElementById('rep-end').value;
      if (!start || !end) { Utils.toast('Please pick a start and end date', 'error'); return; }
      if (start > end)    { Utils.toast('Start date cannot be later than end date', 'error'); return; }

      const btn = document.getElementById('btn-export-pdf');
      btn.disabled  = true;
      btn.innerHTML = 'Generating PDF...';
      try {
        const res  = await window.electronAPI.getReportRange(start, end);
        const html = AdminReports._buildReportPDFHtml(res, start, end);
        const result = await window.electronAPI.downloadPDF({
          receiptNumber: `Financial_Report_${start}_to_${end}`,
          html
        });
        if (result.success)         Utils.toast('Financial report saved as PDF!', 'success');
        else if (!result.cancelled) Utils.toast(result.message || 'PDF export failed', 'error');
      } catch (err) {
        Utils.toast('PDF export failed: ' + (err.message || ''), 'error');
      } finally {
        btn.disabled  = false;
        btn.innerHTML = `${Icons.download} Export PDF`;
      }
    });
  },


  _renderReportContent(data) {
    const dailyTotals    = data.dailyTotals    || [];
    const topProducts    = data.topProducts    || [];
    const sales          = data.sales          || [];
    const debtorsSummary = data.debtorsSummary || {};
    const debtorItems    = data.debtorItems    || [];
    const activeDebtors  = data.activeDebtors  || [];

    let totRev = 0, totCost = 0, totProf = 0, totCount = 0;
    const salesmanSummary = {};

    sales.forEach(s => {
      totRev   += s.total_amount;
      totCost  += s.total_cost;
      totProf  += s.profit;
      totCount += 1;

      if (!salesmanSummary[s.salesman_name]) {
        salesmanSummary[s.salesman_name] = { count: 0, revenue: 0, profit: 0 };
      }
      salesmanSummary[s.salesman_name].count   += 1;
      salesmanSummary[s.salesman_name].revenue += s.total_amount;
      salesmanSummary[s.salesman_name].profit  += s.profit;
    });

    const salesmenList = Object.entries(salesmanSummary).map(([name, stat]) => ({ name, ...stat }));

    return `
      <!-- Aggregate Summary Cards -->
      <div class="stat-grid mb-4">
        <div class="stat-card">
          <div class="stat-icon">${Icons.revenue}</div>
          <div class="stat-body">
            <div class="stat-label">Total Money Made</div>
            <div class="stat-value" style="color:var(--green)">${Utils.currency(totRev)}</div>
            <div class="stat-sub">${totCount} total sales done</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.tag}</div>
          <div class="stat-body">
            <div class="stat-label">Money Spent on Buying</div>
            <div class="stat-value text-sky">${Utils.currency(totCost)}</div>
            <div class="stat-sub">Total cost of all items sold</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.profit}</div>
          <div class="stat-body">
            <div class="stat-label">Profit</div>
            <div class="stat-value text-green">${Utils.currency(totProf)}</div>
            <div class="stat-sub">Margin: ${totRev > 0 ? Utils.pct((totProf / totRev) * 100) : '0%'}</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">${Icons.users}</div>
          <div class="stat-body">
            <div class="stat-label">Debtors Outstanding</div>
            <div class="stat-value text-red">${Utils.currency(debtorsSummary.total_outstanding || 0)}</div>
            <div class="stat-sub">${debtorsSummary.unpaid_count + debtorsSummary.partial_count || 0} active debtors</div>
          </div>
        </div>
      </div>

      <!-- Debtors Data Section -->
      <div class="card mb-4" style="border:1px solid var(--border)">
        <div class="card-title">${Icons.users} Debtors Report (Credit Sales)</div>
        <div class="stat-grid-4 mb-3">
          <div style="background:var(--bg-inset);padding:12px;border-radius:var(--r-md);text-align:center">
            <div class="fs-11 text-dim">Total Debtors</div>
            <div class="fs-18 fw-900">${debtorsSummary.total_debtors || 0}</div>
          </div>
          <div style="background:var(--bg-inset);padding:12px;border-radius:var(--r-md);text-align:center">
            <div class="fs-11 text-dim">Total Credit Value</div>
            <div class="fs-18 fw-900 text-yellow">${Utils.currency(debtorsSummary.total_credit_value || 0)}</div>
          </div>
          <div style="background:var(--bg-inset);padding:12px;border-radius:var(--r-md);text-align:center">
            <div class="fs-11 text-dim">Money Collected</div>
            <div class="fs-18 fw-900 text-green">${Utils.currency(debtorsSummary.total_collected || 0)}</div>
          </div>
          <div style="background:var(--bg-inset);padding:12px;border-radius:var(--r-md);text-align:center">
            <div class="fs-11 text-dim">Balance Owed</div>
            <div class="fs-18 fw-900 text-red">${Utils.currency(debtorsSummary.total_outstanding || 0)}</div>
          </div>
        </div>

        <div class="grid-2">
          <!-- Top Items Taken by Debtors -->
          <div>
            <div style="font-size:12px;font-weight:700;margin-bottom:8px">Top Items Taken on Credit</div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Item Name</th>
                    <th>Qty Taken</th>
                    <th>Total Value</th>
                  </tr>
                </thead>
                <tbody>
                  ${debtorItems.length === 0 ? Utils.emptyRow(3, 'No credit items recorded') : debtorItems.map(di => `
                    <tr>
                      <td><strong>${di.product_name}</strong></td>
                      <td><span class="badge badge-sky">${di.total_qty} units</span></td>
                      <td><strong class="text-yellow">${Utils.currency(di.total_value)}</strong></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>

          <!-- Active Debtors in Range -->
          <div>
            <div style="font-size:12px;font-weight:700;margin-bottom:8px">Debtors List</div>
            <div class="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Debtor</th>
                    <th>Items</th>
                    <th>Owed</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  ${activeDebtors.length === 0 ? Utils.emptyRow(4, 'No debtors in period') : activeDebtors.map(ad => `
                    <tr>
                      <td><strong>${ad.customer_name}</strong></td>
                      <td><span class="fs-11 text-dim">${ad.items_taken}</span></td>
                      <td><strong class="text-red">${Utils.currency(ad.balance_owed)}</strong></td>
                      <td><span class="badge ${ad.status === 'cleared' ? 'badge-cleared' : ad.status === 'partial' ? 'badge-partial' : ad.status === 'waived' ? 'badge-waived' : 'badge-unpaid'}">${ad.status}</span></td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>

      <div class="grid-2 mb-4">
        <!-- Daily Breakdown -->
        <div class="card">
          <div class="card-title">${Icons.calendar} Money Per Day</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Day</th>
                  <th>Sales Done</th>
                  <th>Money Made</th>
                  <th>Bought For</th>
                  <th>Profit</th>
                </tr>
              </thead>
              <tbody>
                ${dailyTotals.length === 0 ? Utils.emptyRow(5, 'No sales in this date range') : dailyTotals.map(d => `
                  <tr>
                    <td><strong>${Utils.fmtDate(d.sale_date)}</strong></td>
                    <td><span class="badge badge-sky">${d.total_sales}</span></td>
                    <td>${Utils.currency(d.total_revenue)}</td>
                    <td>${Utils.currency(d.total_cost)}</td>
                    <td><strong class="text-green">${Utils.currency(d.total_profit)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <!-- Salesman Revenue Contribution -->
        <div class="card">
          <div class="card-title">${Icons.users} How Each User Did</div>
          <div class="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>User</th>
                  <th>Sales Done</th>
                  <th>Money Made</th>
                  <th>PROFIT</th>
                </tr>
              </thead>
              <tbody>
                ${salesmenList.length === 0 ? Utils.emptyRow(4, 'No sales data') : salesmenList.map(sm => `
                  <tr>
                    <td><strong>${sm.name}</strong></td>
                    <td><span class="badge badge-blue">${sm.count} sales</span></td>
                    <td>${Utils.currency(sm.revenue)}</td>
                    <td><strong class="text-green">${Utils.currency(sm.profit)}</strong></td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <!-- Top Selling Products in Range -->
      <div class="card mb-4">
        <div class="card-title">${Icons.award} Best Selling Items</div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Item Name</th>
                <th>Pieces Sold</th>
                <th>Money Made</th>
                <th>Profit</th>
              </tr>
            </thead>
            <tbody>
              ${topProducts.length === 0 ? Utils.emptyRow(4, 'No product data') : topProducts.map(p => `
                <tr>
                  <td><strong>${p.product_name}</strong></td>
                  <td><span class="badge badge-sky">${p.total_qty} units</span></td>
                  <td>${Utils.currency(p.total_revenue)}</td>
                  <td><strong class="text-green">${Utils.currency(p.total_profit)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>

      <!-- Detailed Sales Log -->
      <div class="card">
        <div class="card-title">${Icons.clipboard} All Sales List</div>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Receipt No.</th>
                <th>Date</th>
                <th>Sold By</th>
                <th>Money Made</th>
                <th>Bought For</th>
                <th>Profit</th>
              </tr>
            </thead>
            <tbody>
              ${sales.length === 0 ? Utils.emptyRow(6, 'No sales records found') : sales.map(s => `
                <tr>
                  <td><code class="text-blue">${s.receipt_number}</code></td>
                  <td>${Utils.fmtDate(s.sale_date)}</td>
                  <td>${s.salesman_name}</td>
                  <td>${Utils.currency(s.total_amount)}</td>
                  <td>${Utils.currency(s.total_cost)}</td>
                  <td><strong class="text-green">${Utils.currency(s.profit)}</strong></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  },

  // ── PDF Report Builder ────────────────────────────────────────────────────
  _buildReportPDFHtml(data, start, end) {
    const sales          = data.sales          || [];
    const dailyTotals    = data.dailyTotals    || [];
    const topProducts    = data.topProducts    || [];
    const debtorsSummary = data.debtorsSummary || {};
    const debtorItems    = data.debtorItems    || [];

    let totRev = 0, totCost = 0, totProf = 0;
    const smMap = {};
    sales.forEach(s => {
      totRev  += s.total_amount;
      totCost += s.total_cost;
      totProf += s.profit;
      if (!smMap[s.salesman_name]) smMap[s.salesman_name] = { count: 0, rev: 0, prof: 0 };
      smMap[s.salesman_name].count += 1;
      smMap[s.salesman_name].rev   += s.total_amount;
      smMap[s.salesman_name].prof  += s.profit;
    });
    const margin = totRev > 0 ? ((totProf / totRev) * 100).toFixed(1) : '0.0';
    const fmt = n => 'UGX ' + Math.round(n || 0).toLocaleString('en-UG');
    const fmtD = str => str ? new Date(str).toLocaleDateString('en-GB', { day:'numeric', month:'short', year:'numeric' }) : '-';

    return `<!DOCTYPE html>
<html><head><meta charset="UTF-8">
<title>IMMY ELECTRONICS — Financial Report</title>
<style>
  * { margin:0; padding:0; box-sizing:border-box; }
  body { font-family: Arial, sans-serif; font-size: 11px; color: #111; background: #fff; padding: 28px 32px; }
  .header { text-align:center; border-bottom: 2px solid #111; padding-bottom:14px; margin-bottom:18px; }
  .header h1 { font-size:22px; font-weight:900; letter-spacing:0.04em; }
  .header p  { font-size:11px; color:#555; margin-top:3px; }
  .section-title { font-size:13px; font-weight:700; border-bottom:1px solid #ccc; padding-bottom:5px; margin: 18px 0 10px; text-transform:uppercase; letter-spacing:0.05em; }
  .kpi-grid { display:grid; grid-template-columns:repeat(4,1fr); gap:10px; margin-bottom:4px; }
  .kpi { border:1px solid #ddd; border-radius:6px; padding:10px 12px; text-align:center; }
  .kpi-label { font-size:9px; color:#666; text-transform:uppercase; letter-spacing:0.05em; }
  .kpi-val { font-size:16px; font-weight:900; margin:4px 0 2px; }
  .kpi-sub { font-size:9px; color:#555; }
  table { width:100%; border-collapse:collapse; font-size:10px; }
  th { background:#111; color:#fff; padding:6px 8px; text-align:left; font-size:9px; text-transform:uppercase; letter-spacing:0.04em; }
  td { padding:5px 8px; border-bottom:1px solid #eee; }
  tr:nth-child(even) td { background:#f9f9f9; }
  .green { color:#16a34a; font-weight:700; }
  .red { color:#dc2626; font-weight:700; }
  .footer { margin-top:28px; text-align:center; font-size:9px; color:#888; border-top:1px solid #ddd; padding-top:10px; }
</style></head><body>
  <div class="header">
    <h1>IMMY ELECTRONICS</h1>
    <p style="font-weight:bold;font-size:12px">Your One-Stop Tech Shop! &nbsp;&middot;&nbsp; Tel: +256-772-969-632</p>
    <p>Financial Performance & Debtors Report &nbsp;&middot;&nbsp; ${fmtD(start)} &mdash; ${fmtD(end)}</p>
    <p style="margin-top:4px;font-size:10px">Generated: ${new Date().toLocaleString()}</p>
  </div>

  <div class="section-title">Summary KPIs</div>
  <div class="kpi-grid">
    <div class="kpi"><div class="kpi-label">Total Revenue</div><div class="kpi-val">${fmt(totRev)}</div><div class="kpi-sub">${sales.length} transactions</div></div>
    <div class="kpi"><div class="kpi-label">Cost of Goods</div><div class="kpi-val">${fmt(totCost)}</div><div class="kpi-sub">Wholesale cost</div></div>
    <div class="kpi"><div class="kpi-label">Net Profit</div><div class="kpi-val" style="color:#16a34a">${fmt(totProf)}</div><div class="kpi-sub">Margin: ${margin}%</div></div>
    <div class="kpi"><div class="kpi-label">Debtors Outstanding</div><div class="kpi-val" style="color:#dc2626">${fmt(debtorsSummary.total_outstanding || 0)}</div><div class="kpi-sub">${debtorsSummary.total_debtors || 0} debtors</div></div>
  </div>

  <div class="section-title">Debtors Overview (Credit Sales)</div>
  <div class="kpi-grid" style="margin-bottom:12px">
    <div class="kpi"><div class="kpi-label">Credit Value</div><div class="kpi-val">${fmt(debtorsSummary.total_credit_value || 0)}</div></div>
    <div class="kpi"><div class="kpi-label">Money Collected</div><div class="kpi-val green">${fmt(debtorsSummary.total_collected || 0)}</div></div>
    <div class="kpi"><div class="kpi-label">Balance Owed</div><div class="kpi-val red">${fmt(debtorsSummary.total_outstanding || 0)}</div></div>
    <div class="kpi"><div class="kpi-label">Active Debtors</div><div class="kpi-val">${(debtorsSummary.unpaid_count || 0) + (debtorsSummary.partial_count || 0)}</div></div>
  </div>

  ${debtorItems.length > 0 ? `
  <div class="section-title">Top Items Taken on Credit</div>
  <table><thead><tr><th>#</th><th>Item Name</th><th>Qty Taken</th><th>Total Value</th></tr></thead>
  <tbody>
    ${debtorItems.map((di, i) => `<tr><td>${i+1}</td><td><strong>${di.product_name}</strong></td><td>${di.total_qty} units</td><td>${fmt(di.total_value)}</td></tr>`).join('')}
  </tbody></table>
  ` : ''}

  <div class="section-title">Salesperson Performance</div>
  <table><thead><tr><th>#</th><th>Salesperson</th><th>Sales</th><th>Revenue</th><th>Profit</th><th>Margin</th></tr></thead>
  <tbody>
    ${Object.entries(smMap).sort((a,b) => b[1].rev - a[1].rev).map(([name, s], i) => {
      const m = s.rev > 0 ? ((s.prof / s.rev) * 100).toFixed(1) : '0.0';
      return `<tr><td>${i+1}</td><td><strong>${name}</strong></td><td>${s.count}</td><td>${fmt(s.rev)}</td><td class="green">${fmt(s.prof)}</td><td>${m}%</td></tr>`;
    }).join('') || '<tr><td colspan="6" style="text-align:center;color:#999">No sales data</td></tr>'}
  </tbody></table>

  <div class="section-title">Top Revenue Products</div>
  <table><thead><tr><th>#</th><th>Product</th><th>Qty Sold</th><th>Revenue</th><th>Profit</th></tr></thead>
  <tbody>
    ${topProducts.map((p, i) => `<tr><td>${i+1}</td><td><strong>${p.product_name}</strong></td><td>${p.total_qty} units</td><td>${fmt(p.total_revenue)}</td><td class="green">${fmt(p.total_profit)}</td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:#999">No product data</td></tr>'}
  </tbody></table>

  <div class="section-title">Daily Breakdown</div>
  <table><thead><tr><th>Date</th><th>Transactions</th><th>Revenue</th><th>Cost</th><th>Profit</th></tr></thead>
  <tbody>
    ${dailyTotals.map(d => `<tr><td>${fmtD(d.sale_date)}</td><td>${d.total_sales}</td><td>${fmt(d.total_revenue)}</td><td>${fmt(d.total_cost)}</td><td class="green">${fmt(d.total_profit)}</td></tr>`).join('') || '<tr><td colspan="5" style="text-align:center;color:#999">No daily data</td></tr>'}
  </tbody></table>

  <div class="footer">IMMY ELECTRONICS &middot; Your One-Stop Tech Shop! &middot; Tel: +256-772-969-632 &middot; Confidential Financial Report</div>
</body></html>`;
  }
};

