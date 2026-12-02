-- Production Management (Admin + User App) PostgreSQL Schema

CREATE TABLE IF NOT EXISTS branches (
  id SERIAL PRIMARY KEY,
  name VARCHAR(150) NOT NULL,
  city VARCHAR(100) NOT NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  employee_id VARCHAR(50) UNIQUE NOT NULL,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  mobile VARCHAR(15) UNIQUE NOT NULL,
  dob VARCHAR(20),
  gender VARCHAR(20),
  address TEXT,
  aadhaar VARCHAR(20),
  avatar_url TEXT,
  role VARCHAR(30) NOT NULL DEFAULT 'worker', -- 'admin', 'munshi', 'worker'
  password_hash TEXT NOT NULL,
  branch_id INT REFERENCES branches(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS production_entries (
  id SERIAL PRIMARY KEY,
  entry_no VARCHAR(50) UNIQUE NOT NULL,
  worker_id INT REFERENCES users(id) ON DELETE CASCADE,
  munshi_id INT REFERENCES users(id) ON DELETE SET NULL,
  branch_id INT REFERENCES branches(id) ON DELETE SET NULL,
  qty_total INT NOT NULL,
  qty_a INT DEFAULT 0,
  qty_b INT DEFAULT 0,
  qty_reject INT DEFAULT 0,
  rate_per_1000 NUMERIC(10, 2) NOT NULL DEFAULT 120.00,
  amount NUMERIC(10, 2) NOT NULL,
  status VARCHAR(30) DEFAULT 'confirmed', -- 'confirmed', 'cancelled', 'locked'
  notes TEXT,
  entry_date DATE DEFAULT CURRENT_DATE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS payments (
  id SERIAL PRIMARY KEY,
  receipt_no VARCHAR(50) UNIQUE NOT NULL,
  worker_id INT REFERENCES users(id) ON DELETE CASCADE,
  amount NUMERIC(10, 2) NOT NULL,
  mode VARCHAR(30) NOT NULL, -- 'Cash', 'UPI', 'Bank Transfer'
  notes TEXT,
  paid_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS approvals (
  id SERIAL PRIMARY KEY,
  request_type VARCHAR(50) NOT NULL, -- 'Entry Edit', 'Entry Cancel', 'Advance'
  requested_by INT REFERENCES users(id) ON DELETE SET NULL,
  target_id INT,
  old_value TEXT,
  new_value TEXT,
  reason TEXT,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  reviewed_by INT REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  user_id INT REFERENCES users(id) ON DELETE SET NULL,
  action VARCHAR(100) NOT NULL,
  detail TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
