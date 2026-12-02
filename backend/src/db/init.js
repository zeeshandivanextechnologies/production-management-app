const { Client } = require('pg');
const bcrypt = require('bcryptjs');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function initDb() {
  const baseClient = new Client('postgresql://postgres:admin@localhost:5432/postgres');
  await baseClient.connect();
  const res = await baseClient.query("SELECT 1 FROM pg_database WHERE datname = 'production_db'");
  if (res.rowCount === 0) {
    await baseClient.query('CREATE DATABASE production_db');
    console.log('Created database: production_db');
  } else {
    console.log('Database already exists: production_db');
  }
  await baseClient.end();

  const dbClient = new Client(process.env.DATABASE_URL);
  await dbClient.connect();
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
  await dbClient.query(schema);
  console.log('Schema applied successfully!');

  const adminHash = await bcrypt.hash('admin123', 10);
  await dbClient.query(
    `INSERT INTO users (employee_id, first_name, last_name, mobile, role, password_hash)
     VALUES ('ADMIN-001', 'Boss', 'Admin', '9876543210', 'admin', $1)
     ON CONFLICT (mobile) DO NOTHING`,
    [adminHash]
  );
  console.log('Default Admin ready: 9876543210 / admin123');

  await dbClient.query("CREATE OR REPLACE VIEW admins_view AS SELECT * FROM users WHERE role = 'admin';");
  await dbClient.query("CREATE OR REPLACE VIEW workers_view AS SELECT * FROM users WHERE role = 'worker';");
  console.log('Views created: admins_view, workers_view');

  await dbClient.end();
}

initDb().catch((err) => {
  console.error('DB Init Error:', err.message);
  process.exit(1);
});
