// ============================================================
//  АРХКОМПЛЕКТ — Contacts Route (server/routes/contacts.js)
//  GET /api/contacts       — получить контакты
//  PUT /api/contacts       — обновить контакты (админ)
// ============================================================

const express        = require('express');
const router         = express.Router();
const { db }         = require('../db');
const authMiddleware = require('../middleware/auth');

// ── GET /api/contacts ────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const contacts = db.prepare('SELECT * FROM contacts WHERE id = 1').get();
    res.json(contacts || {});
  } catch (err) {
    console.error('GET /api/contacts error:', err);
    res.status(500).json({ error: 'Ошибка получения контактов' });
  }
});

// ── PUT /api/contacts (защищено) ─────────────────────────────
router.put('/', authMiddleware, (req, res) => {
  try {
    const { phone, email, address } = req.body;

    if (!phone && !email && !address) {
      return res.status(400).json({ error: 'Нет данных для обновления' });
    }

    db.prepare(`
      UPDATE contacts
      SET
        phone   = COALESCE(@phone,   phone),
        email   = COALESCE(@email,   email),
        address = COALESCE(@address, address)
      WHERE id = 1
    `).run({ phone, email, address });

    const updated = db.prepare('SELECT * FROM contacts WHERE id = 1').get();
    res.json({ success: true, data: updated });

  } catch (err) {
    console.error('PUT /api/contacts error:', err);
    res.status(500).json({ error: 'Ошибка обновления контактов' });
  }
});

module.exports = router;
