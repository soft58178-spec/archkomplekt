// ============================================================
//  АРХКОМПЛЕКТ — Stats Route (server/routes/stats.js)
//  GET /api/stats       — получить статистику
//  PUT /api/stats       — обновить статистику (админ)
// ============================================================

const express        = require('express');
const router         = express.Router();
const { db }         = require('../db');
const authMiddleware = require('../middleware/auth');

// ── GET /api/stats ───────────────────────────────────────────
router.get('/', (req, res) => {
  try {
    const stats = db.prepare('SELECT * FROM stats WHERE id = 1').get();
    res.json(stats || {});
  } catch (err) {
    console.error('GET /api/stats error:', err);
    res.status(500).json({ error: 'Ошибка получения статистики' });
  }
});

// ── PUT /api/stats (защищено) ────────────────────────────────
router.put('/', authMiddleware, (req, res) => {
  try {
    const { objects, years, satisfied } = req.body;

    if (!objects && !years && !satisfied) {
      return res.status(400).json({ error: 'Нет данных для обновления' });
    }

    db.prepare(`
      UPDATE stats
      SET
        objects   = COALESCE(@objects,   objects),
        years     = COALESCE(@years,     years),
        satisfied = COALESCE(@satisfied, satisfied)
      WHERE id = 1
    `).run({ objects, years, satisfied });

    const updated = db.prepare('SELECT * FROM stats WHERE id = 1').get();
    res.json({ success: true, data: updated });

  } catch (err) {
    console.error('PUT /api/stats error:', err);
    res.status(500).json({ error: 'Ошибка обновления статистики' });
  }
});

module.exports = router;