// ============================================================
//  АРХКОМПЛЕКТ — Auth (server/middleware/auth.js)
//  JWT проверка токена для защищённых роутов
// ============================================================

const jwt = require('jsonwebtoken');

const SECRET = process.env.JWT_SECRET || 'archkomplekt_secret_key';

// ── Middleware: проверка токена ───────────────────────────────
function authMiddleware(req, res, next) {
  const authHeader = req.headers['authorization'];

  if (!authHeader) {
    return res.status(401).json({ error: 'Токен не передан' });
  }

  // Формат: "Bearer <token>"
  const token = authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Неверный формат токена' });
  }

  try {
    const decoded = jwt.verify(token, SECRET);
    req.admin = decoded;
    next();
  } catch (err) {
    return res.status(403).json({ error: 'Токен недействителен или истёк' });
  }
}

module.exports = authMiddleware;
