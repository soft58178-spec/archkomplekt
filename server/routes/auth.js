// ============================================================
//  АРХКОМПЛЕКТ — Auth Route (server/routes/auth.js)
//  POST /api/auth/login   — вход в админку, выдаёт JWT токен
// ============================================================

const express = require('express');
const router  = express.Router();
const jwt     = require('jsonwebtoken');

const ADMIN_LOGIN    = process.env.ADMIN_LOGIN    || 'admin';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'arch2024';
const JWT_SECRET     = process.env.JWT_SECRET     || 'archkomplekt_secret_key';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

// ── POST /api/auth/login ─────────────────────────────────────
router.post('/login', (req, res) => {
  try {
    const { login, password } = req.body;

    if (!login || !password) {
      return res.status(400).json({ error: 'Введите логин и пароль' });
    }

    if (login !== ADMIN_LOGIN || password !== ADMIN_PASSWORD) {
      return res.status(401).json({ error: 'Неверный логин или пароль' });
    }

    // Выдаём JWT токен
    const token = jwt.sign(
      { login, role: 'admin' },
      JWT_SECRET,
      { expiresIn: JWT_EXPIRES_IN }
    );

    res.json({
      success: true,
      token,
      expiresIn: JWT_EXPIRES_IN,
    });

  } catch (err) {
    console.error('POST /api/auth/login error:', err);
    res.status(500).json({ error: 'Ошибка авторизации' });
  }
});

// ── POST /api/auth/verify ────────────────────────────────────
router.post('/verify', (req, res) => {
  try {
    const { token } = req.body;
    if (!token) return res.status(400).json({ error: 'Токен не передан' });

    jwt.verify(token, JWT_SECRET);
    res.json({ success: true, valid: true });

  } catch (err) {
    res.json({ success: false, valid: false });
  }
});

module.exports = router;
