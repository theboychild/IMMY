// IMMY ELECTRONICS — User Manual PDF Generator
'use strict';

const { app, BrowserWindow } = require('electron');
const fs   = require('fs');
const path = require('path');

const manualHtml = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>IMMY ELECTRONICS — System Manual</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&display=swap');
    * { margin:0; padding:0; box-sizing:border-box; }
    body {
      font-family: 'Inter', system-ui, -apple-system, sans-serif;
      font-size: 11px;
      line-height: 1.6;
      color: #1e293b;
      background: #ffffff;
      padding: 36px 42px;
    }
    
    /* Cover Header */
    .cover-header {
      text-align: center;
      border-bottom: 3px solid #0f172a;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }
    .cover-header h1 {
      font-size: 26px;
      font-weight: 900;
      letter-spacing: 0.05em;
      color: #0f172a;
      text-transform: uppercase;
    }
    .cover-header .slogan {
      font-size: 13px;
      font-weight: 700;
      color: #2563eb;
      margin-top: 4px;
    }
    .cover-header .meta {
      font-size: 10px;
      color: #64748b;
      margin-top: 6px;
    }

    /* Section Headings */
    .section-title {
      font-size: 14px;
      font-weight: 800;
      color: #0f172a;
      border-bottom: 2px solid #e2e8f0;
      padding-bottom: 6px;
      margin: 22px 0 12px 0;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }
    .subsection-title {
      font-size: 12px;
      font-weight: 700;
      color: #1e293b;
      margin: 12px 0 6px 0;
    }

    p { margin-bottom: 8px; color: #334155; }
    ul, ol { margin-left: 18px; margin-bottom: 10px; color: #334155; }
    li { margin-bottom: 4px; }

    /* Highlights & Boxes */
    .info-card {
      background: #f8fafc;
      border: 1px solid #cbd5e1;
      border-left: 4px solid #0f172a;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 14px;
    }
    .cred-box {
      background: #eff6ff;
      border: 1px solid #bfdbfe;
      border-left: 4px solid #2563eb;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 14px;
    }
    .warning-box {
      background: #fef2f2;
      border: 1px solid #fecaca;
      border-left: 4px solid #ef4444;
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 14px;
    }

    /* Table */
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 16px;
      font-size: 10px;
    }
    th {
      background: #0f172a;
      color: #ffffff;
      font-weight: 700;
      text-transform: uppercase;
      padding: 8px 10px;
      text-align: left;
      font-size: 9px;
      letter-spacing: 0.05em;
    }
    td {
      padding: 7px 10px;
      border-bottom: 1px solid #e2e8f0;
      color: #334155;
    }
    tr:nth-child(even) td { background: #f8fafc; }
    .badge {
      display: inline-block;
      padding: 2px 7px;
      border-radius: 99px;
      font-size: 9px;
      font-weight: 700;
    }
    .badge-admin { background: #0f172a; color: #fff; }
    .badge-user  { background: #e2e8f0; color: #0f172a; }

    code {
      font-family: monospace;
      background: #e2e8f0;
      padding: 2px 5px;
      border-radius: 4px;
      font-weight: bold;
      color: #0f172a;
    }

    .footer {
      margin-top: 30px;
      padding-top: 10px;
      border-top: 1px solid #e2e8f0;
      text-align: center;
      font-size: 9px;
      color: #94a3b8;
    }

    /* Page Breaks */
    .page-break { page-break-after: always; }
  </style>
</head>
<body>

  <!-- COVER / HEADER -->
  <div class="cover-header">
    <h1>IMMY ELECTRONICS</h1>
    <div class="slogan">Your One-Stop Tech Shop! &nbsp;&middot;&nbsp; Contact: +256-772-969-632</div>
    <div class="meta">Point of Sale (POS) &amp; Inventory Management System &nbsp;&middot;&nbsp; Official User Manual &amp; Operations Guide</div>
  </div>

  <!-- SECTION 1: SYSTEM OVERVIEW & DEFAULT LOGIN -->
  <div class="section-title">1. System Overview &amp; Default Account Login</div>
  
  <p>The <strong>IMMY ELECTRONICS POS &amp; Inventory System</strong> is built for high-speed, easy daily sales, inventory tracking, customer credit management (debtors), and financial reporting.</p>

  <div class="cred-box">
    <div style="font-size:12px;font-weight:800;color:#1e3a8a;margin-bottom:6px">Default Administrator Account Credentials</div>
    <table style="margin-bottom:0;background:transparent">
      <tr><td><strong>Default Username:</strong></td><td><code>admin</code></td></tr>
      <tr><td><strong>Default Password:</strong></td><td><code>admin123</code></td></tr>
      <tr><td><strong>Default Role:</strong></td><td><span class="badge badge-admin">ADMINISTRATOR (Full Rights)</span></td></tr>
      <tr><td><strong>Shop Phone:</strong></td><td><code>+256-772-969-632</code></td></tr>
    </table>
  </div>

  <div class="info-card">
    <strong>How to Log In:</strong>
    <ol>
      <li>Launch <code>IMMY ELECTRONICS.exe</code> on Windows.</li>
      <li>Type <code>admin</code> in the username box and <code>admin123</code> in the password box.</li>
      <li>Click <strong>Sign In to System</strong>.</li>
      <li>You can toggle between Dark Mode and Light Mode using the Sun/Moon icon in the top right window titlebar.</li>
    </ol>
  </div>

  <!-- SECTION 2: USER SIDES & PERMISSIONS -->
  <div class="section-title">2. System Sides &amp; User Access Rights</div>
  
  <p>The system operates with <strong>2 Main User Roles</strong> designed for clear administrative control and simple salesman operation:</p>

  <table>
    <thead>
      <tr>
        <th>Feature / Function</th>
        <th>Admin Role (Administrator)</th>
        <th>User Role (Salesman)</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td><strong>Point of Sale (POS)</strong></td>
        <td>Full Access (Sell, Discount, Receipts)</td>
        <td>Full Access (Sell, Discount, Receipts)</td>
      </tr>
      <tr>
        <td><strong>Daily Sales Log</strong></td>
        <td>Full Access (View, Filter, Receipt Details, Print)</td>
        <td>Full Access (View, Filter, Receipt Details, Print)</td>
      </tr>
      <tr>
        <td><strong>Daily Expenses Tracker</strong></td>
        <td>Full Access (View, Register, Category Filter, Delete)</td>
        <td>Full Access (View, Register, Category Filter, Delete)</td>
      </tr>
      <tr>
        <td><strong>Stock / Inventory View</strong></td>
        <td>Full View &amp; Pricing Management</td>
        <td>View Stock &amp; Add Delivered Items</td>
      </tr>
      <tr>
        <td><strong>Add &amp; Edit Products</strong></td>
        <td>Yes (Full Control)</td>
        <td>Yes (Can add new items &amp; stock)</td>
      </tr>
      <tr>
        <td><strong>Debtors (Credit Sales)</strong></td>
        <td>Add, Collect Payment, Edit, Waive &amp; Delete</td>
        <td>Add Debtor (Auto-Stock Deduct) &amp; Collect Payment</td>
      </tr>
      <tr>
        <td><strong>Waive / Forgive Debt</strong></td>
        <td><span class="badge badge-admin">ALLOWED</span></td>
        <td><span style="color:#ef4444;font-weight:700">RESTRICTED (Admin Only)</span></td>
      </tr>
      <tr>
        <td><strong>User Account Management</strong></td>
        <td>Create, Reset Password, Deactivate, Delete</td>
        <td><span style="color:#ef4444;font-weight:700">RESTRICTED (Admin Only)</span></td>
      </tr>
      <tr>
        <td><strong>Financial Reports &amp; PDF Export</strong></td>
        <td>Full Financial &amp; Debtors Reports</td>
        <td><span style="color:#ef4444;font-weight:700">RESTRICTED (Admin Only)</span></td>
      </tr>
      <tr>
        <td><strong>Audit Logs</strong></td>
        <td>Full View of System Actions</td>
        <td><span style="color:#ef4444;font-weight:700">RESTRICTED (Admin Only)</span></td>
      </tr>
    </tbody>
  </table>

  <!-- SECTION 3: STEP-BY-STEP OPERATIONAL GUIDE -->
  <div class="section-title">3. Detailed Page-by-Page Operational Guide</div>

  <div class="subsection-title">A. Selling Items (POS / Point of Sale)</div>
  <ul>
    <li>Search items by typing name, category, or supplier in the search bar.</li>
    <li>Click <strong>+ Add</strong> on any item to place it in the customer's cart.</li>
    <li>Adjust item quantity or unit selling price directly inside the cart table to agreed prices.</li>
    <li>Choose payment method: <strong>Cash</strong>, <strong>MTN Mobile Money</strong>, <strong>Airtel Money</strong>, or <strong>Card</strong>.</li>
    <li>Type cash amount handed over by customer in <code>Amount Tendered / Cash Given (UGX)</code> if paying cash.</li>
    <li>Click <strong>Complete Sale &amp; Print Receipt</strong>.</li>
    <li>Receipt format is generated as <code>Rpt-{count}-{month}/{yy}</code> (e.g. <code>Rpt-5-8/26</code> for 5th sale in August). Click <strong>Print Receipt</strong> (prompts printer selection) or <strong>Download PDF Receipt</strong> to save.</li>
  </ul>

  <div class="subsection-title">B. Daily Sales Log (Daily Sales)</div>
  <ul>
    <li>Select any date using the date picker (defaults to today).</li>
    <li>Review top summary stat cards: <strong>Total Revenue (How Much)</strong>, <strong>Total Profit (What Profit)</strong>, <strong>Total Sales Count</strong>, and <strong>Total Quantity Sold</strong>.</li>
    <li>Search sales logs by receipt number (<code>rpt</code>), product name, or salesperson name.</li>
    <li>Columns display: <code>Receipt # (RPT)</code>, <code>Time</code>, <code>Item(s) Sold</code>, <code>How Much</code>, <code>What Profit</code>, <code>Who Sold</code>, and <code>Actions</code>.</li>
    <li>Click <strong>Details</strong> to open itemized line-item modal breakdown, or click the printer icon to print/download PDF receipt.</li>
  </ul>

  <div class="subsection-title">C. Daily Expenses Tracker (Expenses)</div>
  <ul>
    <li>Select any date using the date picker (defaults to today).</li>
    <li>Click <strong>+ Register Expense</strong> to log shop/operational expenses (e.g., Food, Bills, Transport, Utilities, Rent, Salaries, Airtime/Data, Maintenance, Supplies, Other).</li>
    <li>Enter Amount in UGX and type a clear Description (e.g., "Staff lunch for 3 people", "UMEME electricity token purchase", "Boda delivery fee").</li>
    <li>Review KPI metrics: <strong>Total Expenses Today</strong>, <strong>Highest Expense Category</strong>, <strong>Sales Revenue Today</strong>, and <strong>Net Daily Cash Flow</strong> (Revenue minus Expenses).</li>
    <li>Click <strong>Delete</strong> on any expense row to remove an expense record if needed.</li>
  </ul>

  <div class="subsection-title">D. Stock &amp; Inventory Management (Stock)</div>
  <ul>
    <li>View total items, money invested in stock, total expected sales revenue, and expected profit.</li>
    <li>Columns display: <code>Item Name</code>, <code>Supplier</code>, <code>Buy Price</code>, <code>Sell Price</code>, <code>Profit (UGX &amp; %)</code>, <code>Pieces Left</code>, and <code>Actions</code>.</li>
    <li>Click <strong>+ Add New Item</strong> to add a new electronic item. Enter Product Name, Supplier (where bought), Category, Buy Price, Sell Price, and Starting Quantity.</li>
    <li>Click <strong>+ Add Stock</strong> on existing items to add newly delivered shipment quantities.</li>
    <li>Items falling below the low stock threshold (e.g., 5 pcs) trigger yellow warning badges.</li>
  </ul>

  <div class="subsection-title">C. People Owing Money (Debtors / Credit Sales)</div>
  <ul>
    <li>Click <strong>+ Add Debtor</strong> to register a customer taking items on credit.</li>
    <li>Type customer name and phone number.</li>
    <li>Use the <strong>Product Picker Cart</strong> to choose items taken from stock — item quantities are <strong>automatically deducted from stock inventory</strong>.</li>
    <li>The total credit price is automatically calculated from item prices. Enter any deposit paid now (or 0).</li>
    <li>To collect money later: Click <strong>Pay</strong> next to the debtor, enter amount collected, and save. Status automatically updates from <code>Unpaid</code> to <code>Partial</code> or <code>Cleared</code>.</li>
    <li><strong>Admin Rights:</strong> Admins can click <strong>Waive</strong> to forgive a debt with a written reason, or edit/delete debtor entries.</li>
  </ul>

  <div class="subsection-title">D. Money Reports &amp; Financial Statements (Reports)</div>
  <ul>
    <li>Select a date range (From Date &rarr; To Date) and click <strong>View Report</strong>.</li>
    <li>Displays aggregate <strong>Total Money Made</strong>, <strong>Money Spent on Buying</strong>, <strong>Net Profit</strong>, and <strong>Debtors Outstanding</strong>.</li>
    <li>Includes a dedicated <strong>Debtors Report</strong> section showing Total Credit Value, Money Collected, Balance Owed, Top Items Taken on Credit, and Active Debtors List.</li>
    <li>Click <strong>Export PDF</strong> to save a complete, formal Financial &amp; Debtors Statement to disk.</li>
  </ul>

  <div class="subsection-title">E. User Accounts Management (Users)</div>
  <ul>
    <li>Admins can click <strong>+ Add New User Account</strong> to create accounts for shop salespeople.</li>
    <li>Options to reset salesman passwords, deactivate accounts, or delete users.</li>
  </ul>

  <!-- SECTION 4: TROUBLESHOOTING & MAINTENANCE -->
  <div class="section-title">4. Maintenance &amp; Best Practices</div>
  <div class="warning-box">
    <strong>Best Practices for Shop Operations:</strong>
    <ul>
      <li><strong>Always use the Debtors Product Picker:</strong> Adding items under Debtors keeps stock quantities 100% accurate.</li>
      <li><strong>Change Default Password:</strong> Change the default <code>admin123</code> password after first setup under Users tab.</li>
      <li><strong>Database Safety:</strong> The application automatically saves database data to <code>AppData/Roaming/immy-electronics/immy_electronics.db</code>.</li>
    </ul>
  </div>

  <div class="footer">
    IMMY ELECTRONICS &nbsp;&middot;&nbsp; Your One-Stop Tech Shop! &nbsp;&middot;&nbsp; Tel: +256-772-969-632 &nbsp;&middot;&nbsp; Official System Operations Manual
  </div>

</body>
</html>`;

async function generatePDF() {
  await app.whenReady();

  const win = new BrowserWindow({
    show: false,
    webPreferences: {
      nodeIntegration: true
    }
  });

  const tempHtmlPath = path.join(__dirname, 'manual_temp.html');
  fs.writeFileSync(tempHtmlPath, manualHtml, 'utf8');

  await win.loadFile(tempHtmlPath);

  const pdfData = await win.webContents.printToPDF({
    margins: {
      top: 0.4,
      bottom: 0.4,
      left: 0.4,
      right: 0.4
    },
    pageSize: 'A4',
    printBackground: true
  });

  const targetPdfPath = path.join(__dirname, '..', 'IMMY-Manual.pdf');
  fs.writeFileSync(targetPdfPath, pdfData);
  console.log('[SUCCESS] Generated manual at:', targetPdfPath);

  // Clean up temp file
  try { fs.unlinkSync(tempHtmlPath); } catch (_) {}

  app.quit();
}

generatePDF().catch(err => {
  console.error('[ERROR] Failed to generate PDF manual:', err);
  app.quit();
});
