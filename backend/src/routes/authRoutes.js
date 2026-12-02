const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../config/db');
const { authenticate } = require('../middleware/auth');
const { sendOtpEmail } = require('../services/mailService');

const router = express.Router();
const otpStore = new Map();

// Send 6-digit OTP via Nodemailer
router.post('/send-otp', async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    const key = email.trim().toLowerCase();
    const otp = String(Math.floor(100000 + Math.random() * 900000));
    otpStore.set(key, { otp, expiresAt: Date.now() + 5 * 60 * 1000 });
    console.log(`[OTP] ${key} => ${otp}`);
    sendOtpEmail(key, otp).catch((err) => console.error('OTP email error:', err.message));
    res.json({ message: 'OTP sent successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Verify 6-digit OTP
router.post('/verify-otp', (req, res) => {
  const { email, otp } = req.body;
  const key = (email || '').trim().toLowerCase();
  const record = otpStore.get(key);
  if (!record || record.otp !== String(otp).trim() || Date.now() > record.expiresAt) {
    return res.status(400).json({ error: 'Invalid or expired OTP' });
  }
  otpStore.delete(key);
  res.json({ verified: true });
});

// Admin self-registration
router.post('/register-admin', async (req, res) => {
  try {
    const {
      first_name,
      last_name,
      dob,
      gender,
      email,
      mobile,
      aadhaar,
      aadhaar_front_url,
      aadhaar_back_url,
      address,
      pan_card,
      password,
    } = req.body;

    if (!first_name || !last_name || !mobile || !password) {
      return res.status(400).json({ error: 'All required fields must be filled' });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const employee_id = `ADMIN-${Date.now().toString().slice(-4)}`;

    const result = await db.query(
      `INSERT INTO users (employee_id, first_name, last_name, dob, gender, email, mobile, aadhaar, aadhaar_front_url, aadhaar_back_url, address, pan_card, role, password_hash, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 'admin', $13, FALSE)
       RETURNING id, employee_id, first_name, last_name, mobile, role, is_active`,
      [
        employee_id,
        first_name,
        last_name,
        dob || null,
        gender || null,
        email || null,
        mobile,
        aadhaar || null,
        aadhaar_front_url || null,
        aadhaar_back_url || null,
        address || null,
        pan_card || null,
        password_hash,
      ]
    );

    res.status(201).json({
      message: 'Admin registration submitted. Waiting for existing Admin approval.',
      admin: result.rows[0],
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Login for Admin & User App
router.post('/login', async (req, res) => {
  try {
    const { mobile, password } = req.body;
    if (!mobile || !password) {
      return res.status(400).json({ error: 'Mobile and password are required' });
    }

    const cleanInput = String(mobile).trim().replace(/\s+/g, '');
    const result = await db.query(
      "SELECT * FROM users WHERE REPLACE(mobile, ' ', '') = $1 OR LOWER(email) = LOWER($1)",
      [cleanInput]
    );
    const user = result.rows[0];

    if (!user || !user.is_active) {
      return res.status(401).json({ error: 'Invalid credentials or inactive account' });
    }

    const match = await bcrypt.compare(password, user.password_hash);
    if (!match) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role, employee_id: user.employee_id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    if (user.email) {
      const key = user.email.trim().toLowerCase();
      const otp = String(Math.floor(100000 + Math.random() * 900000));
      otpStore.set(key, { otp, expiresAt: Date.now() + 5 * 60 * 1000 });
    console.log(`[OTP] ${key} => ${otp}`);
      sendOtpEmail(key, otp).catch((err) => console.error('Login OTP error:', err.message));
    }

    res.json({
      token,
      user: {
        id: user.id,
        employee_id: user.employee_id,
        first_name: user.first_name,
        last_name: user.last_name,
        email: user.email,
        mobile: user.mobile,
        role: user.role,
        avatar_url: user.avatar_url,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get logged-in user profile
router.get('/me', authenticate, async (req, res) => {
  try {
    const result = await db.query(
      'SELECT id, employee_id, first_name, last_name, email, mobile, dob, gender, address, aadhaar, pan_card, marital_status, role, avatar_url, is_active FROM users WHERE id = $1',
      [req.user.id]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update logged-in user profile
router.put('/me', authenticate, async (req, res) => {
  try {
    const { first_name, last_name, email, dob, gender, address, aadhaar, pan_card } = req.body;
    const result = await db.query(
      `UPDATE users
       SET first_name = COALESCE($1, first_name),
           last_name = COALESCE($2, last_name),
           email = COALESCE($3, email),
           dob = COALESCE($4, dob),
           gender = COALESCE($5, gender),
           address = COALESCE($6, address),
           aadhaar = COALESCE($7, aadhaar),
           pan_card = COALESCE($8, pan_card)
       WHERE id = $9
       RETURNING id, employee_id, first_name, last_name, email, mobile, dob, gender, address, aadhaar, pan_card, role, avatar_url, is_active`,
      [first_name, last_name, email, dob, gender, address, aadhaar, pan_card, req.user.id]
    );
    res.json({ user: result.rows[0] });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// User updates their own avatar
router.patch('/avatar', authenticate, async (req, res) => {
  try {
    const { avatar_url } = req.body;
    await db.query('UPDATE users SET avatar_url = $1 WHERE id = $2', [avatar_url, req.user.id]);
    res.json({ message: 'Avatar updated', avatar_url });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Reset Password
router.post('/reset-password', async (req, res) => {
  try {
    const { identifier, newPassword } = req.body;
    if (!identifier || !newPassword || newPassword.length < 4) {
      return res.status(400).json({ error: 'Valid identifier and new password required' });
    }
    const cleanInput = String(identifier).trim().replace(/\s+/g, '');
    const password_hash = await bcrypt.hash(newPassword, 10);
    const result = await db.query(
      "UPDATE users SET password_hash = $1 WHERE REPLACE(mobile, ' ', '') = $2 OR LOWER(email) = LOWER($2) RETURNING id",
      [password_hash, cleanInput]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json({ message: 'Password reset successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
