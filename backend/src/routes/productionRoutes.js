const express = require('express');
const db = require('../config/db');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

// Get entries (Admin sees all, Worker sees only their own)
router.get('/', authenticate, async (req, res) => {
  try {
    let query = `
      SELECT pe.*, u.first_name, u.last_name, u.employee_id
      FROM production_entries pe
      JOIN users u ON pe.worker_id = u.id
    `;
    const params = [];

    if (req.user.role === 'worker') {
      query += ' WHERE pe.worker_id = $1';
      params.push(req.user.id);
    }

    query += ' ORDER BY pe.created_at DESC';
    const result = await db.query(query, params);
    res.json({ entries: result.rows });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create a production entry
router.post('/', authenticate, async (req, res) => {
  try {
    const { worker_id, qty_total, qty_a = 0, qty_b = 0, qty_reject = 0, rate_per_1000 = 120, notes } = req.body;
    const entry_no = `ENT-${Date.now()}`;
    const amount = ((qty_total / 1000) * rate_per_1000).toFixed(2);

    const result = await db.query(
      `INSERT INTO production_entries (entry_no, worker_id, munshi_id, qty_total, qty_a, qty_b, qty_reject, rate_per_1000, amount, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [entry_no, worker_id, req.user.id, qty_total, qty_a, qty_b, qty_reject, rate_per_1000, amount, notes || null]
    );

    res.status(201).json({ entry: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
