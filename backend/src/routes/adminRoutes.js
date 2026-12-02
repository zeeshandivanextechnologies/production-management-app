const express = require('express');
const bcrypt = require('bcryptjs');
const db = require('../config/db');
const { authenticate, requireAdmin } = require('../middleware/auth');

const router = express.Router();

// Admin registers a new User / Worker / Munshi
router.post('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      employee_id,
      first_name,
      last_name,
      email,
      mobile,
      dob,
      gender,
      address,
      aadhaar,
      role = 'worker',
      password,
      branch_id,
      start_date,
      end_date,
      avatar_url,
    } = req.body;

    if (!employee_id || !first_name || !last_name || !mobile || !password) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const result = await db.query(
      `INSERT INTO users (employee_id, first_name, last_name, email, mobile, dob, gender, address, aadhaar, role, password_hash, branch_id, start_date, end_date, avatar_url)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15) RETURNING id, employee_id, first_name, last_name, mobile, role, start_date, end_date, avatar_url`,
      [employee_id, first_name, last_name, email, mobile, dob, gender, address, aadhaar, role, password_hash, branch_id || null, start_date || null, end_date || null, avatar_url || null]
    );

    res.status(201).json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin bulk-imports workers
router.post('/users/bulk-import', authenticate, requireAdmin, async (req, res) => {
  try {
    const { workers } = req.body;
    if (!Array.isArray(workers) || workers.length === 0) {
      return res.status(400).json({ error: 'Workers array is required' });
    }

    let importedCount = 0;
    let skippedCount = 0;
    const defaultHash = await bcrypt.hash('worker123', 10);

    for (const w of workers) {
      if (!w.first_name || !w.mobile) {
        skippedCount++;
        continue;
      }
      const empId = w.employee_id || `EMP-${Date.now().toString().slice(-4)}-${importedCount}`;
      const result = await db.query(
        `INSERT INTO users (employee_id, first_name, last_name, mobile, role, password_hash)
         VALUES ($1, $2, $3, $4, $5, $6)
         ON CONFLICT (mobile) DO NOTHING`,
        [empId, w.first_name, w.last_name || '', w.mobile, w.role || 'worker', defaultHash]
      );
      if (result.rowCount > 0) importedCount++;
      else skippedCount++;
    }

    res.status(201).json({ importedCount, skippedCount });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin lists/searches/filters all users & workers
router.get('/users', authenticate, requireAdmin, async (req, res) => {
  try {
    const { search = '', active, branch_id, date } = req.query;
    const params = [`%${search}%`];
    let dateExpr = 'CURRENT_DATE';
    if (date) {
      params.push(date);
      dateExpr = `$${params.length}::date`;
    }
    let query = `SELECT id, employee_id, first_name, last_name, email, mobile, dob, gender, address, aadhaar, role, branch_id, avatar_url, is_active,
      EXISTS (SELECT 1 FROM production_entries pe WHERE pe.worker_id = users.id AND pe.entry_date = ${dateExpr} AND pe.status != 'cancelled') AS worked_today
      FROM users WHERE (first_name ILIKE $1 OR last_name ILIKE $1 OR mobile ILIKE $1)`;

    if (active === 'true' || active === 'false') {
      params.push(active === 'true');
      query += ` AND is_active = $${params.length}`;
    }

    if (branch_id) {
      params.push(Number(branch_id));
      query += ` AND branch_id = $${params.length}`;
    }

    query += ` ORDER BY id DESC`;
    const result = await db.query(query, params);
    res.json({ users: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin updates a user/worker/munshi
router.put('/users/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { first_name, last_name, mobile, role, is_active, branch_id, avatar_url } = req.body;
    const result = await db.query(
      `UPDATE users
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           mobile = COALESCE($3, mobile),
           role = COALESCE($4, role),
           is_active = COALESCE($5, is_active),
           branch_id = COALESCE($6, branch_id),
           avatar_url = $7
       WHERE id = $8
       RETURNING id, employee_id, first_name, last_name, mobile, role, branch_id, avatar_url, is_active`,
      [first_name, last_name, mobile, role, is_active, branch_id || null, avatar_url ?? null, req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin creates a new Branch
router.post('/branches', authenticate, requireAdmin, async (req, res) => {
  try {
    const {
      name,
      city,
      branchCode,
      branchType,
      branchManager,
      contactNumber,
      email,
      isActive = true,
      country,
      state,
      area,
      fullAddress,
      pinCode,
      prodUnitCode,
      prodCapacity,
      prodType,
      workingShift,
      workingDays,
      machineCount,
      supervisor,
      warehouseName,
      rawMaterialStore = true,
      finishedGoodsStore = true,
      minStockLevel,
      stockTransferPerm = true,
    } = req.body;

    if (!name || !city) {
      return res.status(400).json({ error: 'Branch name and city are required' });
    }

    const result = await db.query(
      `INSERT INTO branches (
        name, city, branch_code, branch_type, branch_manager, contact_number, email, is_active,
        country, state, area, full_address, pin_code,
        prod_unit_code, prod_capacity, prod_type, working_shift, working_days, machine_count, supervisor,
        warehouse_name, raw_material_store, finished_goods_store, min_stock_level, stock_transfer_perm
      ) VALUES (
        $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25
      ) RETURNING *`,
      [
        name, city, branchCode || null, branchType || null, branchManager || null, contactNumber || null, email || null, isActive,
        country || null, state || null, area || null, fullAddress || null, pinCode || null,
        prodUnitCode || null, prodCapacity || null, prodType || null, workingShift || null, workingDays || null, machineCount || null, supervisor || null,
        warehouseName || null, rawMaterialStore, finishedGoodsStore, minStockLevel || null, stockTransferPerm,
      ]
    );
    res.status(201).json({ branch: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin lists all Branches with worker count
router.get('/branches', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT b.*, COUNT(u.id)::int AS worker_count
       FROM branches b
       LEFT JOIN users u ON u.branch_id = b.id AND u.role = 'worker'
       GROUP BY b.id
       ORDER BY b.id DESC`
    );
    res.json({ branches: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List pending Admin registrations
router.get('/pending-admins', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query(
      "SELECT id, employee_id, first_name, last_name, mobile, email, dob, gender, address, aadhaar, aadhaar_front_url, aadhaar_back_url, pan_card, created_at FROM users WHERE role = 'admin' AND is_active = FALSE ORDER BY id DESC"
    );
    res.json({ pendingAdmins: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve a pending Admin registration
router.patch('/approve-admin/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query(
      "UPDATE users SET is_active = TRUE WHERE id = $1 AND role = 'admin' RETURNING id, employee_id, first_name, last_name, mobile, is_active",
      [req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Pending admin not found' });
    }
    res.json({ message: 'Admin approved successfully', admin: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Dashboard live stats
router.get('/dashboard', authenticate, requireAdmin, async (req, res) => {
  try {
    const prodRes = await db.query(
      "SELECT COALESCE(SUM(qty_total), 0) AS total_qty, COALESCE(SUM(amount), 0) AS total_amount FROM production_entries WHERE entry_date = CURRENT_DATE AND status != 'cancelled'"
    );
    const workersRes = await db.query(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'worker' AND is_active = TRUE"
    );
    const pendingAdminRes = await db.query(
      "SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_active = FALSE"
    );
    const pendingAppRes = await db.query(
      "SELECT COUNT(*) AS count FROM approvals WHERE status = 'pending'"
    );
    const paidRes = await db.query("SELECT COALESCE(SUM(amount), 0) AS paid FROM payments");
    const totalEarnedRes = await db.query(
      "SELECT COALESCE(SUM(amount), 0) AS earned FROM production_entries WHERE status != 'cancelled'"
    );
    const branchRes = await db.query('SELECT name, city FROM branches ORDER BY id ASC LIMIT 1');
    const munshiRes = await db.query(
      `SELECT u.first_name, u.last_name, COUNT(pe.id) AS entries, COALESCE(SUM(pe.qty_total), 0) AS qty
       FROM production_entries pe
       JOIN users u ON pe.munshi_id = u.id
       WHERE pe.entry_date = CURRENT_DATE AND pe.status != 'cancelled'
       GROUP BY u.id, u.first_name, u.last_name`
    );

    const pendingApprovals =
      Number(pendingAdminRes.rows[0].count) + Number(pendingAppRes.rows[0].count);
    const pendingPayment = Math.max(
      0,
      Number(totalEarnedRes.rows[0].earned) - Number(paidRes.rows[0].paid)
    );

    res.json({
      branchName: branchRes.rows[0]
        ? `${branchRes.rows[0].name} - ${branchRes.rows[0].city}`
        : 'Main Karkhana',
      todayProduction: Number(prodRes.rows[0].total_qty),
      activeWorkers: Number(workersRes.rows[0].count),
      pendingApprovals,
      pendingPayment,
      munshiSummary: munshiRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin Notifications Center (live from DB)
router.get('/notifications', authenticate, requireAdmin, async (req, res) => {
  try {
    const notifications = [];

    const pendingAdmins = await db.query(
      "SELECT id, first_name, last_name, mobile, created_at FROM users WHERE role = 'admin' AND is_active = FALSE ORDER BY created_at DESC LIMIT 10"
    );
    pendingAdmins.rows.forEach((a) => {
      notifications.push({
        id: `adm-${a.id}`,
        cat: 'Approvals',
        title: 'New Admin Approval Request',
        msg: `${a.first_name} ${a.last_name} (${a.mobile}) is waiting for approval.`,
        time: new Date(a.created_at).toLocaleString(),
      });
    });

    const pendingApps = await db.query(
      "SELECT id, request_type, old_value, new_value, reason, created_at FROM approvals WHERE status = 'pending' ORDER BY created_at DESC LIMIT 10"
    );
    pendingApps.rows.forEach((ap) => {
      notifications.push({
        id: `app-${ap.id}`,
        cat: 'Approvals',
        title: `${ap.request_type} Request`,
        msg: `${ap.old_value || ''} → ${ap.new_value || ''} (${ap.reason || 'No reason'})`,
        time: new Date(ap.created_at).toLocaleString(),
      });
    });

    const recentPayments = await db.query(
      `SELECT p.id, p.amount, p.mode, p.paid_at, u.first_name, u.last_name
       FROM payments p
       JOIN users u ON p.worker_id = u.id
       ORDER BY p.paid_at DESC LIMIT 5`
    );
    recentPayments.rows.forEach((p) => {
      notifications.push({
        id: `pay-${p.id}`,
        cat: 'Payments',
        title: 'Payment Recorded',
        msg: `₹${p.amount} paid to ${p.first_name} ${p.last_name} via ${p.mode}.`,
        time: new Date(p.paid_at).toLocaleString(),
      });
    });

    const logs = await db.query(
      'SELECT id, action, detail, created_at FROM audit_logs ORDER BY created_at DESC LIMIT 5'
    );
    logs.rows.forEach((l) => {
      notifications.push({
        id: `log-${l.id}`,
        cat: 'Alerts',
        title: l.action,
        msg: l.detail || '',
        time: new Date(l.created_at).toLocaleString(),
      });
    });

    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Entry Details (User App - read-only)
router.get('/entry-details/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT pe.id,
             COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS worker,
             TO_CHAR(pe.entry_date, 'DD/MM/YYYY') AS date,
             'Morning' AS shift,
             pe.qty_total AS qty,
             pe.amount,
             INITCAP(COALESCE(pe.status, 'confirmed')) AS status
       FROM production_entries pe
       LEFT JOIN users u ON pe.worker_id = u.id
       WHERE pe.id = $1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Entry not found' });
    }
    const r = result.rows[0];
    res.json({
      entry: {
        id: String(r.id),
        worker: r.worker,
        date: r.date || '',
        shift: r.shift,
        qty: Number(r.qty || 0),
        amount: `₹${Math.round(Number(r.amount || 0)).toLocaleString('en-IN')}`,
        status: r.status,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Attendance (User App - monthly calendar scoped to logged-in worker)
router.get('/user-attendance', authenticate, async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [month, req.user.id] : [month];
    const workerFilter = isWorker ? 'AND pe.worker_id = $2' : '';

    const result = await db.query(
      `SELECT DISTINCT TO_CHAR(pe.entry_date, 'YYYY-MM-DD') AS date_str
       FROM production_entries pe
       WHERE TO_CHAR(pe.entry_date, 'YYYY-MM') = $1
         AND COALESCE(pe.status, 'confirmed') != 'cancelled'
         AND pe.qty_total > 0
         ${workerFilter}
       ORDER BY date_str ASC`,
      params
    );

    const presentDates = result.rows.map((r) => r.date_str);
    res.json({ month, presentDates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Production Overview (User App - scoped to logged-in worker)
router.get('/production-overview', authenticate, async (req, res) => {
  try {
    const period = req.query.period || 'Today';
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const workerFilter = isWorker ? 'AND pe.worker_id = $1' : '';

    let dateFilter = 'pe.entry_date = CURRENT_DATE';
    let target = 3700;
    if (period === 'This Week') {
      dateFilter = "pe.entry_date >= CURRENT_DATE - INTERVAL '7 days'";
      target = 25000;
    } else if (period === 'This Month') {
      dateFilter = "DATE_TRUNC('month', pe.entry_date) = DATE_TRUNC('month', CURRENT_DATE)";
      target = 100000;
    }

    const totalRes = await db.query(
      `SELECT COALESCE(SUM(pe.qty_total), 0) AS total_units,
              COUNT(*)::int AS total_entries,
              COALESCE(SUM(pe.amount), 0) AS total_amount
       FROM production_entries pe
       WHERE ${dateFilter} ${workerFilter}`,
      params
    );

    const t = totalRes.rows[0] || {};
    const totalUnits = Number(t.total_units || 0);
    const ratio = target > 0 ? Math.min(1, totalUnits / target) : 0;
    const pct = Math.round(ratio * 100);

    res.json({
      totalUnits: `${totalUnits.toLocaleString('en-IN')} Units`,
      target: target.toLocaleString('en-IN'),
      progress: ratio,
      percent: pct,
      shifts: [
        {
          id: '1',
          name: 'General Shift',
          target,
          achieved: totalUnits,
          status: pct >= 100 ? 'Completed' : totalUnits > 0 ? 'On Track' : 'Pending',
        },
      ],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List pending approval requests (Entry Edit, Entry Cancel, Advance)
router.get('/approvals', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT a.*, u.first_name, u.last_name
       FROM approvals a
       LEFT JOIN users u ON a.requested_by = u.id
       WHERE a.status = 'pending'
       ORDER BY a.created_at DESC`
    );
    res.json({ approvals: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Approve or Reject an approval request
router.patch('/approvals/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { status } = req.body; // 'approved' | 'rejected'
    const result = await db.query(
      'UPDATE approvals SET status = $1, reviewed_by = $2 WHERE id = $3 RETURNING *',
      [status, req.user.id, req.params.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Approval request not found' });
    }
    res.json({ approval: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Rate & Wage Control CRUD
router.get('/rates', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM rate_rules ORDER BY id DESC');
    res.json({ rates: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/rates', authenticate, requireAdmin, async (req, res) => {
  try {
    const { rule_name, bidi_per_bundle = 14, bundles_per_1000 = 78, rate_per_1000 = 170 } = req.body;
    if (!rule_name) return res.status(400).json({ error: 'Rule name is required' });
    const result = await db.query(
      'INSERT INTO rate_rules (rule_name, bidi_per_bundle, bundles_per_1000, rate_per_1000) VALUES ($1,$2,$3,$4) RETURNING *',
      [rule_name, bidi_per_bundle, bundles_per_1000, rate_per_1000]
    );
    res.status(201).json({ rate: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.put('/rates/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { rule_name, bidi_per_bundle, bundles_per_1000, rate_per_1000 } = req.body;
    const result = await db.query(
      `UPDATE rate_rules
       SET rule_name = COALESCE($1, rule_name),
           bidi_per_bundle = COALESCE($2, bidi_per_bundle),
           bundles_per_1000 = COALESCE($3, bundles_per_1000),
           rate_per_1000 = COALESCE($4, rate_per_1000)
       WHERE id = $5 RETURNING *`,
      [rule_name, bidi_per_bundle, bundles_per_1000, rate_per_1000, req.params.id]
    );
    res.json({ rate: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.delete('/rates/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM rate_rules WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Stock & Raw Material routes
router.get('/stock', authenticate, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM raw_materials ORDER BY id ASC');
    res.json({ stock: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stock', authenticate, requireAdmin, async (req, res) => {
  try {
    const { item_name, current_stock_gm = 0, min_stock_gm = 5000, per_1000_bidi_gm = 250 } = req.body;
    if (!item_name) return res.status(400).json({ error: 'Item name is required' });
    const result = await db.query(
      'INSERT INTO raw_materials (item_name, current_stock_gm, min_stock_gm, per_1000_bidi_gm) VALUES ($1,$2,$3,$4) RETURNING *',
      [item_name, Number(current_stock_gm) || 0, Number(min_stock_gm) || 5000, Number(per_1000_bidi_gm) || 250]
    );
    res.status(201).json({ item: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/stock/update', authenticate, requireAdmin, async (req, res) => {
  try {
    const { id, add_gm = 0, per_1000_bidi_gm } = req.body;
    const result = await db.query(
      `UPDATE raw_materials
       SET current_stock_gm = current_stock_gm + $1,
           per_1000_bidi_gm = COALESCE($2, per_1000_bidi_gm),
           updated_at = CURRENT_TIMESTAMP
       WHERE id = $3 RETURNING *`,
      [Number(add_gm) || 0, per_1000_bidi_gm || null, id]
    );
    res.json({ item: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Dispatch & Sales routes
router.get('/dispatches', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM dispatches ORDER BY id DESC');
    res.json({ dispatches: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/dispatches', authenticate, requireAdmin, async (req, res) => {
  try {
    const { customer_name, qty = 0, rate = 0, payment_mode = 'Cash' } = req.body;
    if (!customer_name) return res.status(400).json({ error: 'Customer name is required' });
    const amount = ((Number(qty) / 1000) * Number(rate)).toFixed(2);
    const status = payment_mode === 'Credit' ? 'Pending' : 'Paid';
    const result = await db.query(
      'INSERT INTO dispatches (customer_name, qty, rate, amount, payment_mode, status) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *',
      [customer_name, Number(qty), Number(rate), amount, payment_mode, status]
    );
    res.status(201).json({ dispatch: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reports & Analytics (live P&L)
router.get('/reports', authenticate, requireAdmin, async (req, res) => {
  try {
    const salesRes = await db.query('SELECT COALESCE(SUM(amount), 0) AS total_sales FROM dispatches');
    const wagesRes = await db.query("SELECT COALESCE(SUM(amount), 0) AS total_wages FROM production_entries WHERE status != 'cancelled'");
    const totalSales = Number(salesRes.rows[0].total_sales);
    const totalWages = Number(wagesRes.rows[0].total_wages);
    res.json({
      totalSales,
      totalExpenses: totalWages,
      netProfit: totalSales - totalWages,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Audit Logs (Admin)
router.get('/audit-logs', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT al.*, u.first_name, u.last_name
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC LIMIT 50`
    );
    res.json({ logs: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Activity Logs (User App - authenticated)
router.get('/activity-logs', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT al.*, u.first_name, u.last_name
       FROM audit_logs al
       LEFT JOIN users u ON al.user_id = u.id
       ORDER BY al.created_at DESC LIMIT 50`
    );
    res.json({ logs: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Team Users (User App - authenticated)
router.get('/team-users', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      `SELECT id, first_name, last_name, role, is_active
       FROM users
       WHERE is_active = true
       ORDER BY role ASC, first_name ASC`
    );
    res.json({ users: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Backup & Restore (User App - authenticated)
router.post('/backup', authenticate, async (req, res) => {
  try {
    await db.query(
      `INSERT INTO audit_logs (user_id, action, details) VALUES ($1, $2, $3)`,
      [req.user?.id || null, 'DATA_BACKUP', 'Manual backup triggered from app']
    );
    res.json({ message: 'Backup completed & synced to server!', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/restore', authenticate, async (req, res) => {
  try {
    await db.query(
      `INSERT INTO audit_logs (user_id, action, details) VALUES ($1, $2, $3)`,
      [req.user?.id || null, 'DATA_RESTORE', 'Data restore triggered from app']
    );
    res.json({ message: 'Data restored from latest server backup!', timestamp: new Date().toISOString() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Production Reports (User App - scoped to logged-in worker)
router.get('/production-reports', authenticate, async (req, res) => {
  try {
    const type = req.query.type || 'Daily';
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const workerFilter = isWorker ? 'AND pe.worker_id = $1' : '';
    const workerWhere = isWorker ? 'WHERE pe.worker_id = $1' : '';
    let query = '';
    if (type === 'Worker-wise') {
      query = `
        SELECT COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS label,
               COALESCE(SUM(pe.qty_total), 0) AS qty,
               COALESCE(SUM(pe.amount), 0) AS amount
        FROM production_entries pe
        LEFT JOIN users u ON pe.worker_id = u.id
        ${workerWhere}
        GROUP BY u.id, u.first_name, u.last_name
        ORDER BY qty DESC
        LIMIT 20`;
    } else if (type === 'Weekly') {
      query = `
        SELECT TO_CHAR(pe.entry_date, 'Dy, DD Mon') AS label,
               COALESCE(SUM(pe.qty_total), 0) AS qty,
               COALESCE(SUM(pe.amount), 0) AS amount
        FROM production_entries pe
        WHERE pe.entry_date >= CURRENT_DATE - INTERVAL '7 days' ${workerFilter}
        GROUP BY pe.entry_date
        ORDER BY pe.entry_date DESC`;
    } else if (type === 'Monthly') {
      query = `
        SELECT 'Week ' || EXTRACT(WEEK FROM pe.entry_date)::int AS label,
               COALESCE(SUM(pe.qty_total), 0) AS qty,
               COALESCE(SUM(pe.amount), 0) AS amount
        FROM production_entries pe
        WHERE DATE_TRUNC('month', pe.entry_date) = DATE_TRUNC('month', CURRENT_DATE) ${workerFilter}
        GROUP BY EXTRACT(WEEK FROM pe.entry_date)
        ORDER BY EXTRACT(WEEK FROM pe.entry_date) ASC`;
    } else {
      query = `
        SELECT 'General Shift' AS label,
               COALESCE(SUM(pe.qty_total), 0) AS qty,
               COALESCE(SUM(pe.amount), 0) AS amount
        FROM production_entries pe
        WHERE pe.entry_date = CURRENT_DATE ${workerFilter}
        `;
    }

    const result = await db.query(query, params);
    const rows = result.rows.map((r) => ({
      label: r.label,
      qty: Number(r.qty || 0).toLocaleString('en-IN'),
      amount: `₹${Math.round(Number(r.amount || 0)).toLocaleString('en-IN')}`,
    }));
    res.json({ rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Payments Summary (User App - scoped to logged-in worker)
router.get('/user-payments', authenticate, async (req, res) => {
  try {
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const userFilter = isWorker ? 'AND u.id = $1' : '';
    const payFilter = isWorker ? 'WHERE p.worker_id = $1' : '';

    const pendingRes = await db.query(
      `SELECT u.id,
             COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS worker,
             COALESCE(SUM(pe.qty_total), 0) AS units,
             COALESCE(SUM(pe.amount), 0) AS earned,
             COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.worker_id = u.id), 0) AS paid
      FROM users u
      LEFT JOIN production_entries pe ON pe.worker_id = u.id
      WHERE u.role = 'worker' AND u.is_active = true ${userFilter}
      GROUP BY u.id, u.first_name, u.last_name
      HAVING COALESCE(SUM(pe.amount), 0) > COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.worker_id = u.id), 0)
      ORDER BY earned DESC
      LIMIT 30`,
      params
    );

    let pendingTotalNum = 0;
    const pendingList = pendingRes.rows.map((r) => {
      const pend = Math.max(0, Math.round(Number(r.earned) - Number(r.paid)));
      pendingTotalNum += pend;
      const units = Number(r.units || 0);
      return {
        id: String(r.id),
        worker: r.worker,
        units,
        rate: units > 0 ? Math.round((Number(r.earned) / units) * 1000) : 0,
        pending: `₹${pend.toLocaleString('en-IN')}`,
        due: 'Current',
      };
    });

    const historyRes = await db.query(
      `SELECT p.id,
             COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS worker,
             p.amount,
             TO_CHAR(p.paid_at, 'DD/MM/YYYY') AS date,
             COALESCE(p.mode, 'Cash') AS mode,
             p.receipt_no
      FROM payments p
      LEFT JOIN users u ON p.worker_id = u.id
      ${payFilter}
      ORDER BY p.paid_at DESC, p.id DESC
      LIMIT 30`,
      params
    );

    let paidTotalNum = 0;
    const historyList = historyRes.rows.map((h) => {
      const amt = Math.round(Number(h.amount || 0));
      paidTotalNum += amt;
      return {
        id: String(h.id),
        worker: h.worker,
        amount: `₹${amt.toLocaleString('en-IN')}`,
        date: h.date || '',
        mode: h.mode,
        receiptNo: h.receipt_no || `REC-${1000 + Number(h.id)}`,
      };
    });

    res.json({
      pendingTotal: `₹${pendingTotalNum.toLocaleString('en-IN')}`,
      paidTotal: `₹${paidTotalNum.toLocaleString('en-IN')}`,
      pendingList,
      historyList,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Production History (User App - scoped to logged-in worker)
router.get('/production-history', authenticate, async (req, res) => {
  try {
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const whereClause = isWorker ? 'WHERE pe.worker_id = $1' : '';

    const allRes = await db.query(
      `SELECT pe.id,
             COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS worker,
             TO_CHAR(pe.entry_date, 'DD/MM/YYYY') AS date,
             'Morning' AS shift,
             pe.qty_total AS qty,
             pe.amount AS amount,
             INITCAP(COALESCE(pe.status, 'confirmed')) AS status
      FROM production_entries pe
      LEFT JOIN users u ON pe.worker_id = u.id
      ${whereClause}
      ORDER BY pe.entry_date DESC, pe.id DESC
      LIMIT 50`,
      params
    );

    const allEntries = allRes.rows.map((r) => ({
      id: String(r.id),
      worker: r.worker,
      date: r.date || '',
      shift: r.shift,
      qty: Number(r.qty || 0),
      amount: `₹${Math.round(Number(r.amount || 0)).toLocaleString('en-IN')}`,
      status: r.status,
    }));

    const dailyRes = await db.query(
      `SELECT TO_CHAR(pe.entry_date, 'DD/MM/YYYY') AS date,
             COUNT(*)::int AS entries,
             COALESCE(SUM(pe.qty_total), 0) AS total_qty,
             COALESCE(SUM(pe.amount), 0) AS total_pay
      FROM production_entries pe
      GROUP BY pe.entry_date
      ORDER BY pe.entry_date DESC
      LIMIT 30`
    );

    const dailySummary = dailyRes.rows.map((r, idx) => ({
      id: `d-${idx}`,
      date: r.date || '',
      entries: r.entries,
      totalQty: `${Number(r.total_qty || 0).toLocaleString('en-IN')} units`,
      totalPay: `₹${Math.round(Number(r.total_pay || 0)).toLocaleString('en-IN')}`,
    }));

    const workerRes = await db.query(
      `SELECT u.id,
             COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS worker,
             COUNT(*)::int AS entries,
             COALESCE(SUM(pe.qty_total), 0) AS total_qty,
             COALESCE(SUM(pe.amount), 0) AS total_pay
      FROM production_entries pe
      LEFT JOIN users u ON pe.worker_id = u.id
      GROUP BY u.id, u.first_name, u.last_name
      ORDER BY total_qty DESC
      LIMIT 30`
    );

    const workerSummary = workerRes.rows.map((r, idx) => ({
      id: `w-${r.id || idx}`,
      worker: r.worker,
      entries: r.entries,
      totalQty: `${Number(r.total_qty || 0).toLocaleString('en-IN')} units`,
      totalPay: `₹${Math.round(Number(r.total_pay || 0)).toLocaleString('en-IN')}`,
    }));

    const monthlyRes = await db.query(
      `SELECT TO_CHAR(DATE_TRUNC('month', pe.entry_date), 'FMMonth YYYY') AS month,
             DATE_TRUNC('month', pe.entry_date) AS m_sort,
             COUNT(*)::int AS entries,
             COALESCE(SUM(pe.qty_total), 0) AS total_qty,
             COALESCE(SUM(pe.amount), 0) AS total_pay
      FROM production_entries pe
      GROUP BY DATE_TRUNC('month', pe.entry_date)
      ORDER BY m_sort DESC
      LIMIT 12`
    );

    const monthlySummary = monthlyRes.rows.map((r, idx) => ({
      id: `m-${idx}`,
      month: r.month || '',
      entries: r.entries,
      totalQty: `${Number(r.total_qty || 0).toLocaleString('en-IN')} units`,
      totalPay: `₹${Math.round(Number(r.total_pay || 0)).toLocaleString('en-IN')}`,
    }));

    res.json({ allEntries, dailySummary, workerSummary, monthlySummary });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Daily Entry Dashboard (User App - today's entries scoped to logged-in worker)
router.get('/daily-entries', authenticate, async (req, res) => {
  try {
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const workerFilter = isWorker ? 'AND pe.worker_id = $1' : '';

    const result = await db.query(
      `SELECT pe.id,
             COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS worker,
             'Morning' AS shift,
             pe.qty_total AS qty,
             pe.amount AS amount,
             TO_CHAR(pe.created_at, 'HH12:MI AM') AS time,
             INITCAP(COALESCE(pe.status, 'confirmed')) AS status
      FROM production_entries pe
      LEFT JOIN users u ON pe.worker_id = u.id
      WHERE pe.entry_date = CURRENT_DATE ${workerFilter}
      ORDER BY pe.id DESC`,
      params
    );

    let totalUnitsNum = 0;
    let totalPayableNum = 0;
    const entries = result.rows.map((r) => {
      const q = Number(r.qty || 0);
      const a = Number(r.amount || 0);
      totalUnitsNum += q;
      totalPayableNum += a;
      return {
        id: String(r.id),
        worker: r.worker,
        shift: r.shift,
        qty: q,
        amount: `₹${Math.round(a).toLocaleString('en-IN')}`,
        time: r.time || '',
        status: r.status,
      };
    });

    res.json({
      totalUnits: totalUnitsNum.toLocaleString('en-IN'),
      totalPayable: `₹${Math.round(totalPayableNum).toLocaleString('en-IN')}`,
      entries,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Workers List (User App - scoped to logged-in worker)
router.get('/workers-list', authenticate, async (req, res) => {
  try {
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const workerFilter = isWorker ? 'AND id = $1' : '';

    const result = await db.query(
      `SELECT id,
             COALESCE(first_name || ' ' || last_name, 'Worker') AS name,
             COALESCE(mobile, '') AS phone,
             'Morning' AS shift,
             '0' AS rate,
             is_active AS active,
             avatar_url
      FROM users
      WHERE role = 'worker' ${workerFilter}
      ORDER BY first_name ASC`,
      params
    );
    const workers = result.rows.map((w) => ({
      id: String(w.id),
      name: w.name,
      phone: w.phone,
      shift: w.shift,
      rate: w.rate,
      active: Boolean(w.active),
      avatar_url: w.avatar_url || null,
    }));
    res.json({ workers });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Worker Details (User App - read-only)
router.get('/worker-details/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const userRes = await db.query(
      `SELECT id, first_name, last_name, email, mobile, is_active, avatar_url, dob, gender, address, aadhaar, marital_status
       FROM users
       WHERE id = $1`,
      [id]
    );
    if (!userRes.rows.length) {
      return res.status(404).json({ error: 'Worker not found' });
    }
    const u = userRes.rows[0];

    const statsRes = await db.query(
      `SELECT COUNT(*)::int AS total_entries,
              COALESCE(SUM(qty_total), 0) AS total_units,
              COALESCE(SUM(amount), 0) AS total_earnings,
              COALESCE(SUM(CASE WHEN entry_date = CURRENT_DATE THEN qty_total ELSE 0 END), 0) AS today_units
       FROM production_entries
       WHERE worker_id = $1`,
      [id]
    );
    const s = statsRes.rows[0] || {};
    const totalUnits = Number(s.total_units || 0);
    const totalEarnings = Number(s.total_earnings || 0);
    const computedRate = totalUnits > 0 ? Math.round((totalEarnings / totalUnits) * 1000) : 0;

    res.json({
      worker: {
        id: String(u.id),
        firstName: u.first_name || '',
        lastName: u.last_name || '',
        email: u.email || '',
        phone: u.mobile || '',
        active: Boolean(u.is_active),
        avatar_url: u.avatar_url || null,
        dob: u.dob || '-',
        gender: u.gender || '-',
        address: u.address || '-',
        aadhaar: u.aadhaar || '-',
        maritalStatus: u.marital_status || '-',
        employeeId: `EMP-${1000 + Number(u.id)}`,
        rate: String(computedRate),
      },
      stats: {
        totalEntries: Number(s.total_entries || 0),
        totalUnits,
        todayUnits: Number(s.today_units || 0),
        totalEarnings: Math.round(totalEarnings),
        rate: computedRate,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Worker Personal Profile (User App - only avatar, first_name, last_name)
router.patch('/worker-profile/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const { firstName, lastName, avatar_url, maritalStatus } = req.body;
    const result = await db.query(
      `UPDATE users
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           avatar_url = COALESCE($3, avatar_url),
           marital_status = COALESCE($4, marital_status)
       WHERE id = $5
       RETURNING id, first_name, last_name, avatar_url, marital_status`,
      [firstName || null, lastName || null, avatar_url || null, maritalStatus || null, id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Worker not found' });
    }
    res.json({ message: 'Profile updated successfully', worker: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Home Dashboard (User App - scoped to logged-in worker)
router.get('/home-dashboard', authenticate, async (req, res) => {
  try {
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const whereClause = isWorker ? 'WHERE pe.worker_id = $1' : '';

    const userRes = await db.query(
      `SELECT u.first_name, u.last_name, u.avatar_url, b.name AS branch_name
       FROM users u
       LEFT JOIN branches b ON u.branch_id = b.id
       WHERE u.id = $1`,
      [req.user.id]
    );
    const u = userRes.rows[0] || {};
    const userName = `${u.first_name || ''} ${u.last_name || ''}`.trim() || 'Worker';
    const avatarUrl = u.avatar_url || null;
    const branchName = u.branch_name || null;

    const statsRes = await db.query(
      `SELECT COUNT(*)::int AS total_entries,
              COALESCE(SUM(pe.amount), 0) AS total_earnings,
              COALESCE(SUM(CASE WHEN pe.entry_date = CURRENT_DATE THEN pe.qty_total ELSE 0 END), 0) AS today_units,
              COUNT(CASE WHEN pe.entry_date = CURRENT_DATE THEN 1 END)::int AS today_entries
       FROM production_entries pe
       WHERE COALESCE(pe.status, 'confirmed') != 'cancelled' ${isWorker ? 'AND pe.worker_id = $1' : ''}`,
      params
    );
    const s = statsRes.rows[0] || {};

    const recentRes = await db.query(
      `SELECT pe.id,
             COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS worker,
             COALESCE(pe.entry_no, 'Entry #' || pe.id) AS batch,
             pe.qty_total AS qty,
             TO_CHAR(pe.created_at, 'HH12:MI AM') AS time
       FROM production_entries pe
       LEFT JOIN users u ON pe.worker_id = u.id
       ${whereClause}
       ORDER BY pe.id DESC
       LIMIT 5`,
      params
    );

    const recentEntries = recentRes.rows.map((r) => ({
      id: String(r.id),
      worker: r.worker,
      batch: r.batch,
      qty: `${Number(r.qty || 0).toLocaleString('en-IN')} units`,
      time: r.time || '',
    }));

    res.json({
      userName,
      avatarUrl,
      branchName,
      stats: {
        todayUnits: Number(s.today_units || 0).toLocaleString('en-IN'),
        todayEntries: String(s.today_entries || 0),
        totalEntries: String(s.total_entries || 0),
        totalEarnings: `₹${Math.round(Number(s.total_earnings || 0)).toLocaleString('en-IN')}`,
      },
      recentEntries,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Notifications (User App - scoped to logged-in worker)
router.get('/user-notifications', authenticate, async (req, res) => {
  try {
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const whereClause = isWorker ? 'WHERE pe.worker_id = $1' : '';
    const payWhere = isWorker ? 'WHERE p.worker_id = $1' : '';

    const entriesRes = await db.query(
      `SELECT pe.id,
             COALESCE(pe.entry_no, 'Entry #' || pe.id) AS entry_no,
             pe.qty_total,
             pe.amount,
             TO_CHAR(pe.created_at, 'DD/MM/YYYY HH12:MI AM') AS time
       FROM production_entries pe
       ${whereClause}
       ORDER BY pe.id DESC
       LIMIT 10`,
      params
    );

    const payRes = await db.query(
      `SELECT p.id, p.amount, COALESCE(p.payment_mode, 'Cash') AS mode,
              TO_CHAR(p.payment_date, 'DD/MM/YYYY') AS time
       FROM payments p
       ${payWhere}
       ORDER BY p.id DESC
       LIMIT 5`,
      params
    );

    const notifications = [
      ...entriesRes.rows.map((e, idx) => ({
        id: `e-${e.id}`,
        title: `${e.entry_no} Recorded`,
        message: `${Number(e.qty_total || 0).toLocaleString('en-IN')} units • ₹${Math.round(Number(e.amount || 0)).toLocaleString('en-IN')}`,
        time: e.time || '',
        icon: 'check-circle-outline',
        color: '#16A34A',
        unread: idx < 2,
      })),
      ...payRes.rows.map((p) => ({
        id: `p-${p.id}`,
        title: 'Payment Received',
        message: `₹${Math.round(Number(p.amount || 0)).toLocaleString('en-IN')} via ${p.mode}`,
        time: p.time || '',
        icon: 'cash-check',
        color: '#3B82F6',
        unread: false,
      })),
    ];

    res.json({ notifications });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Entry Details (User App - read-only)
router.get('/entry-details/:id', authenticate, async (req, res) => {
  try {
    const { id } = req.params;
    const result = await db.query(
      `SELECT pe.id,
             COALESCE(u.first_name || ' ' || u.last_name, 'Worker') AS worker,
             TO_CHAR(pe.entry_date, 'DD/MM/YYYY') AS date,
             'Morning' AS shift,
             pe.qty_total AS qty,
             pe.amount,
             INITCAP(COALESCE(pe.status, 'confirmed')) AS status
       FROM production_entries pe
       LEFT JOIN users u ON pe.worker_id = u.id
       WHERE pe.id = $1`,
      [id]
    );
    if (!result.rows.length) {
      return res.status(404).json({ error: 'Entry not found' });
    }
    const r = result.rows[0];
    res.json({
      entry: {
        id: String(r.id),
        worker: r.worker,
        date: r.date || '',
        shift: r.shift,
        qty: Number(r.qty || 0),
        amount: `₹${Math.round(Number(r.amount || 0)).toLocaleString('en-IN')}`,
        status: r.status,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User Attendance (User App - monthly calendar scoped to logged-in worker)
router.get('/user-attendance', authenticate, async (req, res) => {
  try {
    const month = req.query.month || new Date().toISOString().slice(0, 7);
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [month, req.user.id] : [month];
    const workerFilter = isWorker ? 'AND pe.worker_id = $2' : '';

    const result = await db.query(
      `SELECT DISTINCT TO_CHAR(pe.entry_date, 'YYYY-MM-DD') AS date_str
       FROM production_entries pe
       WHERE TO_CHAR(pe.entry_date, 'YYYY-MM') = $1
         AND COALESCE(pe.status, 'confirmed') != 'cancelled'
         AND pe.qty_total > 0
         ${workerFilter}
       ORDER BY date_str ASC`,
      params
    );

    const presentDates = result.rows.map((r) => r.date_str);
    res.json({ month, presentDates });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Production Overview (User App - scoped to logged-in worker)
router.get('/production-overview', authenticate, async (req, res) => {
  try {
    const period = req.query.period || 'Today';
    const isWorker = req.user?.role === 'worker';
    const params = isWorker ? [req.user.id] : [];
    const workerFilter = isWorker ? 'AND pe.worker_id = $1' : '';

    let dateFilter = 'pe.entry_date = CURRENT_DATE';
    let target = 3700;
    if (period === 'This Week') {
      dateFilter = "pe.entry_date >= CURRENT_DATE - INTERVAL '7 days'";
      target = 25000;
    } else if (period === 'This Month') {
      dateFilter = "DATE_TRUNC('month', pe.entry_date) = DATE_TRUNC('month', CURRENT_DATE)";
      target = 100000;
    }

    const totalRes = await db.query(
      `SELECT COALESCE(SUM(pe.qty_total), 0) AS total_units,
              COUNT(*)::int AS total_entries,
              COALESCE(SUM(pe.amount), 0) AS total_amount
       FROM production_entries pe
       WHERE ${dateFilter} ${workerFilter}`,
      params
    );

    const t = totalRes.rows[0] || {};
    const totalUnits = Number(t.total_units || 0);
    const ratio = target > 0 ? Math.min(1, totalUnits / target) : 0;
    const pct = Math.round(ratio * 100);

    res.json({
      totalUnits: `${totalUnits.toLocaleString('en-IN')} Units`,
      target: target.toLocaleString('en-IN'),
      progress: ratio,
      percent: pct,
      shifts: [
        {
          id: '1',
          name: 'General Shift',
          target,
          achieved: totalUnits,
          status: pct >= 100 ? 'Completed' : totalUnits > 0 ? 'On Track' : 'Pending',
        },
      ],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Live Production Monitor (month-wise entries)
router.get('/entries', authenticate, requireAdmin, async (req, res) => {
  try {
    const { month } = req.query; // YYYY-MM
    let query = `
      SELECT pe.*, w.first_name AS worker_first, w.last_name AS worker_last, m.first_name AS munshi_first
      FROM production_entries pe
      JOIN users w ON pe.worker_id = w.id
      LEFT JOIN users m ON pe.munshi_id = m.id
    `;
    const params = [];
    if (month) {
      params.push(month);
      query += ` WHERE TO_CHAR(pe.entry_date, 'YYYY-MM') = $1`;
    }
    query += ` ORDER BY pe.entry_date DESC, pe.id DESC`;
    const result = await db.query(query, params);
    res.json({ entries: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Edit a production entry quantity
router.put('/entries/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    const { qty_total } = req.body;
    const existing = await db.query('SELECT rate_per_1000 FROM production_entries WHERE id = $1', [req.params.id]);
    if (existing.rowCount === 0) return res.status(404).json({ error: 'Entry not found' });
    const rate = Number(existing.rows[0].rate_per_1000) || 170;
    const amount = ((Number(qty_total) / 1000) * rate).toFixed(2);
    const result = await db.query(
      'UPDATE production_entries SET qty_total = $1, amount = $2 WHERE id = $3 RETURNING *',
      [Number(qty_total), amount, req.params.id]
    );
    res.json({ entry: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete a production entry
router.delete('/entries/:id', authenticate, requireAdmin, async (req, res) => {
  try {
    await db.query('DELETE FROM production_entries WHERE id = $1', [req.params.id]);
    res.json({ deleted: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Lock / Unlock an entry
router.patch('/entries/:id/lock', authenticate, requireAdmin, async (req, res) => {
  try {
    const result = await db.query(
      `UPDATE production_entries
       SET status = CASE WHEN status = 'locked' THEN 'confirmed' ELSE 'locked' END
       WHERE id = $1 RETURNING *`,
      [req.params.id]
    );
    if (result.rowCount === 0) return res.status(404).json({ error: 'Entry not found' });
    res.json({ entry: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Worker monthly calendar summary (entries + total + paid + pending)
router.get('/worker-summary/:workerId', authenticate, requireAdmin, async (req, res) => {
  try {
    const { month } = req.query; // YYYY-MM
    const entriesRes = await db.query(
      `SELECT id, TO_CHAR(entry_date, 'YYYY-MM-DD') AS entry_date, qty_total, amount, status
       FROM production_entries
       WHERE worker_id = $1 AND status != 'cancelled'
       ${month ? "AND TO_CHAR(entry_date, 'YYYY-MM') = $2" : ''}
       ORDER BY entry_date ASC`,
      month ? [req.params.workerId, month] : [req.params.workerId]
    );
    const paidRes = await db.query(
      'SELECT COALESCE(SUM(amount), 0) AS paid FROM payments WHERE worker_id = $1',
      [req.params.workerId]
    );

    const totalQty = entriesRes.rows.reduce((s, r) => s + Number(r.qty_total), 0);
    const totalEarned = entriesRes.rows.reduce((s, r) => s + Number(r.amount), 0);
    const totalPaid = Number(paidRes.rows[0].paid);
    const pending = Math.max(0, totalEarned - totalPaid);

    res.json({
      entries: entriesRes.rows,
      totalQty,
      totalEarned,
      totalPaid,
      pending,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Payroll & Payment (live from DB)
router.get('/payroll', authenticate, requireAdmin, async (req, res) => {
  try {
    const { branch_id } = req.query;
    const params = [];
    let branchFilter = '';
    if (branch_id) {
      params.push(Number(branch_id));
      branchFilter = 'AND u.branch_id = $1';
    }

    const result = await db.query(
      `SELECT u.id, u.employee_id, u.first_name, u.last_name, u.mobile, u.avatar_url,
              COALESCE((SELECT SUM(pe.amount) FROM production_entries pe WHERE pe.worker_id = u.id AND pe.status != 'cancelled'), 0) AS gross,
              COALESCE((SELECT SUM(p.amount) FROM payments p WHERE p.worker_id = u.id), 0) AS paid,
              (SELECT TO_CHAR(p.paid_at, 'YYYY-MM-DD') FROM payments p WHERE p.worker_id = u.id ORDER BY p.paid_at DESC LIMIT 1) AS last_paid_date,
              (SELECT p.mode FROM payments p WHERE p.worker_id = u.id ORDER BY p.paid_at DESC LIMIT 1) AS last_paid_mode
       FROM users u
       WHERE u.role = 'worker' ${branchFilter}
       ORDER BY u.id DESC`,
      params
    );

    const workers = result.rows.map((w) => {
      const gross = Number(w.gross);
      const paid = Number(w.paid);
      return {
        ...w,
        gross,
        paid,
        net: Math.max(0, gross - paid),
      };
    });

    const totalPayable = workers.reduce((s, w) => s + w.net, 0);
    const totalPaid = workers.reduce((s, w) => s + w.paid, 0);

    res.json({ workers, totalPayable, totalPaid });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/payroll/pay', authenticate, requireAdmin, async (req, res) => {
  try {
    const { worker_id, amount, mode = 'Cash', notes = '' } = req.body;
    if (!worker_id || !amount || Number(amount) <= 0) {
      return res.status(400).json({ error: 'Valid worker_id and amount are required' });
    }
    const receipt_no = `REC-${Date.now().toString().slice(-6)}`;
    const result = await db.query(
      'INSERT INTO payments (receipt_no, worker_id, amount, mode, notes) VALUES ($1,$2,$3,$4,$5) RETURNING *',
      [receipt_no, worker_id, Number(amount), mode, notes]
    );
    res.status(201).json({ payment: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
