const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../db');

const router = express.Router();

// Seed admin after tables are guaranteed to exist
const seedAdmin = async (retries = 5) => {
  for (let i = 0; i < retries; i++) {
    try {
      const username = process.env.ADMIN_USERNAME || 'admin@123';
      const password = process.env.ADMIN_PASSWORD || '824859';
      const existing = await pool.query('SELECT id FROM admins WHERE username=$1', [username]);
      if (existing.rows.length === 0) {
        const hash = await bcrypt.hash(password, 10);
        await pool.query('INSERT INTO admins (username, password_hash) VALUES ($1, $2)', [username, hash]);
        console.log('✅ Admin user seeded');
      }
      return;
    } catch (err) {
      if (i < retries - 1) {
        await new Promise((r) => setTimeout(r, 1000));
      } else {
        console.error('❌ Failed to seed admin after retries:', err.message);
      }
    }
  }
};
setTimeout(() => seedAdmin().catch(console.error), 2000);

// POST /api/auth/login
router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ error: 'Username and password required' });
  }
  try {
    const result = await pool.query('SELECT * FROM admins WHERE username=$1', [username]);
    if (result.rows.length === 0) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const admin = result.rows[0];
    const valid = await bcrypt.compare(password, admin.password_hash);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign(
      { id: admin.id, username: admin.username },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );
    res.json({ token, username: admin.username });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
