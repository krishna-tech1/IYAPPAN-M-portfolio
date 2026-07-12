const express = require('express');
const { pool } = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /api/content/all — get all sections + profile
router.get('/all', async (req, res) => {
  try {
    const sectionsResult = await pool.query('SELECT * FROM sections ORDER BY id ASC');
    const profileResult = await pool.query('SELECT * FROM profile WHERE id=1');
    res.json({
      sections: sectionsResult.rows,
      profile: profileResult.rows[0] || {},
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/content/:section — get single section
router.get('/:section', async (req, res) => {
  try {
    const { section } = req.params;
    const result = await pool.query('SELECT * FROM sections WHERE section_key=$1', [section]);
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Section not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/content/:section — update section (auth required)
router.put('/:section', authMiddleware, async (req, res) => {
  try {
    const { section } = req.params;
    const { title, content } = req.body;
    const result = await pool.query(
      `INSERT INTO sections (section_key, title, content, updated_at)
       VALUES ($1, $2, $3, NOW())
       ON CONFLICT (section_key) DO UPDATE
       SET title=EXCLUDED.title, content=EXCLUDED.content, updated_at=NOW()
       RETURNING *`,
      [section, title, JSON.stringify(content)]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

// GET /api/content/profile/get — get profile
router.get('/profile/get', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM profile WHERE id=1');
    res.json(result.rows[0] || {});
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// PUT /api/content/profile/update — update profile (auth required)
router.put('/profile/update', authMiddleware, async (req, res) => {
  try {
    const { name, tagline, photo_url } = req.body;
    const result = await pool.query(
      `INSERT INTO profile (id, name, tagline, photo_url, updated_at)
       VALUES (1, $1, $2, $3, NOW())
       ON CONFLICT (id) DO UPDATE
       SET name=EXCLUDED.name, tagline=EXCLUDED.tagline,
           photo_url=COALESCE(EXCLUDED.photo_url, profile.photo_url),
           updated_at=NOW()
       RETURNING *`,
      [name, tagline, photo_url || null]
    );
    res.json(result.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;
